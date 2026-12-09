<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\User;
use App\Services\TotpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AuthController extends Controller
{
    /** Hash dummy untuk menyamakan waktu respons bila email tidak ditemukan. */
    private const DUMMY_HASH = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

    public function showLogin()
    {
        return Inertia::render('Auth/Login', [
            // Tamu yang dialihkan dari halaman terlindungi diberi tahu, lalu dikembalikan ke sana setelah masuk.
            'dialihkan' => session()->has('url.intended'),
        ]);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ]);

        $email = Str::lower(trim($credentials['email']));
        $ipKey = $email.'|'.$request->ip();
        $accountKey = 'account:'.$email;

        $maxIpAttempts = (int) config('security.login_max_attempts_ip_email', 5);
        $ipDecay = (int) config('security.login_lockout_seconds', 60);
        $maxAccountAttempts = (int) config('security.login_account_max_attempts', 10);
        $accountDecay = (int) config('security.login_account_lockout_seconds', 900);

        if (RateLimiter::tooManyAttempts($ipKey, $maxIpAttempts)) {
            ActivityLog::catat('login_diblokir', "Percobaan login berlebih untuk {$email}");
            throw ValidationException::withMessages([
                'email' => 'Terlalu banyak percobaan. Coba lagi dalam '.RateLimiter::availableIn($ipKey).' detik.',
            ]);
        }

        if (RateLimiter::tooManyAttempts($accountKey, $maxAccountAttempts)) {
            ActivityLog::catat('login_diblokir', "Akun {$email} dikunci sementara akibat percobaan berulang");
            throw ValidationException::withMessages([
                'email' => 'Akun dikunci sementara demi keamanan. Coba lagi dalam '.RateLimiter::availableIn($accountKey).' detik.',
            ]);
        }

        $user = User::where('email', $email)->first();
        $passwordValid = $user !== null
            ? Hash::check($credentials['password'], $user->getAuthPassword())
            : (Hash::check($credentials['password'], self::DUMMY_HASH) && false);

        if (! $passwordValid || $user === null) {
            RateLimiter::hit($ipKey, $ipDecay);
            RateLimiter::hit($accountKey, $accountDecay);
            ActivityLog::catat('login_gagal', "Login gagal untuk {$email}", $user?->id);
            throw ValidationException::withMessages(['email' => 'Email atau password salah.']);
        }

        if (! $user->is_active) {
            ActivityLog::catat('login_akun_nonaktif', "Percobaan login pada akun nonaktif {$email}", $user->id);
            throw ValidationException::withMessages([
                'email' => 'Akun Anda sedang dinonaktifkan. Hubungi admin layanan TI.',
            ]);
        }

        RateLimiter::clear($ipKey);
        RateLimiter::clear($accountKey);

        // Jika MFA aktif, tunda autentikasi penuh sampai verifikasi kode TOTP/pemulihan berhasil.
        if ($user->hasMfaEnabled()) {
            $request->session()->regenerate();
            $request->session()->put('mfa_pending', [
                'user_id' => $user->id,
                'expires_at' => now()->addSeconds((int) config('security.mfa_challenge_ttl_seconds', 300))->timestamp,
            ]);
            ActivityLog::catat('mfa_diminta', "Tantangan MFA dikirim untuk {$user->email}", $user->id);

            return redirect()->route('mfa.challenge');
        }

        return $this->completeLogin($request, $user, 'login', 'Login berhasil');
    }

    public function showMfaChallenge(Request $request)
    {
        $pending = $this->pendingMfaUser($request);
        if ($pending === null) {
            return redirect()->route('login')->with('status', 'Sesi verifikasi MFA berakhir. Silakan masuk ulang.');
        }

        return Inertia::render('Auth/MfaChallenge', [
            'email' => $pending->email,
            'sisaDetik' => max(0, (int) ($request->session()->get('mfa_pending.expires_at', 0) - now()->timestamp)),
        ]);
    }

    public function verifyMfaChallenge(Request $request, TotpService $totp)
    {
        $user = $this->pendingMfaUser($request);
        if ($user === null) {
            return redirect()->route('login')->withErrors([
                'email' => 'Sesi verifikasi MFA kedaluwarsa. Silakan masuk ulang.',
            ]);
        }

        $data = $request->validate([
            'code' => ['required', 'string', 'max:32'],
        ]);

        $key = 'mfa:'.$user->id.'|'.$request->ip();
        $maxAttempts = (int) config('security.mfa_max_attempts', 5);
        $decay = (int) config('security.mfa_lockout_seconds', 60);

        if (RateLimiter::tooManyAttempts($key, $maxAttempts)) {
            ActivityLog::catat('mfa_gagal', "Terlalu banyak percobaan MFA untuk {$user->email}", $user->id);
            throw ValidationException::withMessages([
                'code' => 'Terlalu banyak percobaan MFA. Coba lagi dalam '.RateLimiter::availableIn($key).' detik.',
            ]);
        }

        $matchedStep = $totp->verifyCode((string) $user->mfa_secret, $data['code'], $user->mfa_last_used_step);
        if ($matchedStep !== null) {
            RateLimiter::clear($key);
            $user->forceFill(['mfa_last_used_step' => $matchedStep])->saveQuietly();
            $request->session()->forget('mfa_pending');

            return $this->completeLogin($request, $user, 'login_mfa', 'Login dengan verifikasi MFA berhasil');
        }

        $remainingRecovery = $totp->consumeRecoveryCode($user->mfa_recovery_codes ?? [], $data['code']);
        if ($remainingRecovery !== null) {
            RateLimiter::clear($key);
            $user->forceFill(['mfa_recovery_codes' => $remainingRecovery])->saveQuietly();
            $request->session()->forget('mfa_pending');

            return $this->completeLogin($request, $user, 'mfa_recovery_digunakan', 'Login menggunakan kode pemulihan MFA');
        }

        RateLimiter::hit($key, $decay);
        ActivityLog::catat('mfa_gagal', "Kode MFA tidak valid untuk {$user->email}", $user->id);

        throw ValidationException::withMessages([
            'code' => 'Kode autentikator atau kode pemulihan tidak valid.',
        ]);
    }

    public function cancelMfaChallenge(Request $request)
    {
        $request->session()->forget('mfa_pending');
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    public function logout(Request $request)
    {
        ActivityLog::catat('logout', 'Logout');
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

    private function pendingMfaUser(Request $request): ?User
    {
        $pending = $request->session()->get('mfa_pending');
        if (! is_array($pending) || empty($pending['user_id']) || ($pending['expires_at'] ?? 0) < now()->timestamp) {
            $request->session()->forget('mfa_pending');

            return null;
        }

        $user = User::find($pending['user_id']);
        if ($user === null || ! $user->is_active || ! $user->hasMfaEnabled()) {
            $request->session()->forget('mfa_pending');

            return null;
        }

        return $user;
    }

    private function completeLogin(Request $request, User $user, string $aksi, string $keterangan)
    {
        Auth::login($user);
        $user->forceFill([
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
        ])->saveQuietly();

        $request->session()->regenerate();
        $request->session()->put('auth_last_activity_at', now()->timestamp);
        ActivityLog::catat($aksi, $keterangan, $user->id);

        return redirect()->intended(route('tickets.index'));
    }
}

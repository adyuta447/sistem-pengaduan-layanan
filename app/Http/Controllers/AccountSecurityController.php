<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Services\TotpService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AccountSecurityController extends Controller
{
    private const SETUP_SECRET_KEY = 'mfa_setup_secret';

    public function show(Request $request, TotpService $totp)
    {
        $user = $request->user();
        $pendingSecret = $request->session()->get(self::SETUP_SECRET_KEY);

        return Inertia::render('Account/Security', [
            'mfa' => [
                'enabled' => $user->hasMfaEnabled(),
                'enabledAt' => $user->mfa_enabled_at?->translatedFormat('d M Y, H:i'),
                'recoveryRemaining' => count($user->mfa_recovery_codes ?? []),
                'setupSecret' => (! $user->hasMfaEnabled() && is_string($pendingSecret)) ? $pendingSecret : null,
                'setupUri' => (! $user->hasMfaEnabled() && is_string($pendingSecret))
                    ? $totp->getProvisioningUri($user, $pendingSecret)
                    : null,
                'freshRecoveryCodes' => $request->session()->get('fresh_recovery_codes'),
            ],
            'akun' => [
                'email' => $user->email,
                'passwordChangedAt' => $user->password_changed_at?->translatedFormat('d M Y, H:i'),
                'lastLoginAt' => $user->last_login_at?->translatedFormat('d M Y, H:i'),
                'lastLoginIp' => $user->last_login_ip,
            ],
            'sessions' => $this->activeSessions($request),
        ]);
    }

    public function updatePassword(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
            'logout_others' => ['nullable', 'boolean'],
        ]);

        $user = $request->user();
        $user->forceFill([
            'password' => $data['password'],
            'password_changed_at' => now(),
        ])->save();

        if ($request->boolean('logout_others')) {
            Auth::logoutOtherDevices($data['current_password']);
        }

        $request->session()->regenerate();
        ActivityLog::catat('password_diubah', 'Pengguna memperbarui password akun');

        return back()->with('status', 'Password berhasil diperbarui.');
    }

    public function startMfaSetup(Request $request, TotpService $totp)
    {
        $user = $request->user();
        if ($user->hasMfaEnabled()) {
            return back()->withErrors(['mfa' => 'MFA sudah aktif pada akun Anda.']);
        }

        $request->session()->put(self::SETUP_SECRET_KEY, $totp->generateSecret());

        return back()->with('status', 'Kunci rahasia MFA dibuat. Pindai kode QR lalu masukkan kode 6 digit untuk mengaktifkan.');
    }

    public function cancelMfaSetup(Request $request)
    {
        $request->session()->forget(self::SETUP_SECRET_KEY);

        return back();
    }

    public function confirmMfaSetup(Request $request, TotpService $totp)
    {
        $user = $request->user();
        $secret = $request->session()->get(self::SETUP_SECRET_KEY);

        if (! is_string($secret) || $secret === '') {
            throw ValidationException::withMessages(['code' => 'Mulai aktivasi MFA terlebih dahulu.']);
        }

        $data = $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
            'code' => ['required', 'string', 'max:12'],
        ]);

        $matchedStep = $totp->verifyCode($secret, $data['code']);
        if ($matchedStep === null) {
            throw ValidationException::withMessages(['code' => 'Kode verifikasi 6 digit tidak cocok. Pastikan jam perangkat akurat.']);
        }

        $plainCodes = $totp->generateRecoveryCodes();

        $user->forceFill([
            'mfa_secret' => $secret,
            'mfa_enabled_at' => now(),
            'mfa_last_used_step' => $matchedStep,
            'mfa_recovery_codes' => $totp->hashRecoveryCodes($plainCodes),
        ])->save();

        $request->session()->forget(self::SETUP_SECRET_KEY);
        $request->session()->regenerate();
        ActivityLog::catat('mfa_diaktifkan', 'Pengguna mengaktifkan autentikasi dua faktor (TOTP)');

        return back()
            ->with('status', 'MFA berhasil diaktifkan. Simpan kode pemulihan di tempat aman.')
            ->with('fresh_recovery_codes', $plainCodes);
    }

    public function regenerateRecoveryCodes(Request $request, TotpService $totp)
    {
        $user = $request->user();
        if (! $user->hasMfaEnabled()) {
            return back()->withErrors(['mfa' => 'MFA belum diaktifkan.']);
        }

        $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
        ]);

        $plainCodes = $totp->generateRecoveryCodes();
        $user->forceFill([
            'mfa_recovery_codes' => $totp->hashRecoveryCodes($plainCodes),
        ])->save();

        ActivityLog::catat('mfa_recovery_diperbarui', 'Pengguna membuat ulang kode pemulihan MFA');

        return back()
            ->with('status', 'Kode pemulihan baru dibuat. Kode lama tidak lagi berlaku.')
            ->with('fresh_recovery_codes', $plainCodes);
    }

    public function disableMfa(Request $request, TotpService $totp)
    {
        $user = $request->user();
        if (! $user->hasMfaEnabled()) {
            return back()->withErrors(['mfa' => 'MFA memang belum aktif.']);
        }

        $data = $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
            'code' => ['required', 'string', 'max:32'],
        ]);

        $validTotp = $totp->verifyCode((string) $user->mfa_secret, $data['code']) !== null;
        $validRecovery = $totp->consumeRecoveryCode($user->mfa_recovery_codes ?? [], $data['code']) !== null;

        if (! $validTotp && ! $validRecovery) {
            throw ValidationException::withMessages(['code' => 'Kode autentikator atau kode pemulihan tidak valid.']);
        }

        $user->forceFill([
            'mfa_secret' => null,
            'mfa_enabled_at' => null,
            'mfa_recovery_codes' => null,
            'mfa_last_used_step' => null,
        ])->save();

        ActivityLog::catat('mfa_dinonaktifkan', 'Pengguna menonaktifkan MFA');

        return back()->with('status', 'MFA berhasil dinonaktifkan.');
    }

    public function logoutOtherSessions(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
        ]);

        Auth::logoutOtherDevices($data['current_password']);

        if (config('session.driver') === 'database') {
            DB::table(config('session.table', 'sessions'))
                ->where('user_id', $request->user()->id)
                ->where('id', '!=', $request->session()->getId())
                ->delete();
        }

        ActivityLog::catat('sesi_lain_dihentikan', 'Pengguna mengakhiri semua sesi perangkat lain');

        return back()->with('status', 'Semua sesi di perangkat lain telah dihentikan.');
    }

    /** @return list<array{id: string, ip: string|null, perangkat: string, current: bool, terakhir_aktif: string}> */
    private function activeSessions(Request $request): array
    {
        $currentId = $request->session()->getId();

        if (config('session.driver') !== 'database') {
            return [[
                'id' => substr(hash('sha256', $currentId), 0, 12),
                'ip' => $request->ip(),
                'perangkat' => $this->describeAgent((string) $request->userAgent()),
                'current' => true,
                'terakhir_aktif' => now()->translatedFormat('d M Y, H:i'),
            ]];
        }

        return DB::table(config('session.table', 'sessions'))
            ->where('user_id', $request->user()->id)
            ->orderByDesc('last_activity')
            ->get()
            ->map(fn ($row) => [
                'id' => substr(hash('sha256', (string) $row->id), 0, 12),
                'ip' => $row->ip_address,
                'perangkat' => $this->describeAgent((string) ($row->user_agent ?? '')),
                'current' => $row->id === $currentId,
                'terakhir_aktif' => Carbon::createFromTimestamp($row->last_activity)->translatedFormat('d M Y, H:i'),
            ])
            ->all();
    }

    private function describeAgent(string $ua): string
    {
        if ($ua === '') {
            return 'Perangkat tidak dikenal';
        }

        $browser = match (true) {
            str_contains($ua, 'Edg/') => 'Microsoft Edge',
            str_contains($ua, 'Chrome/') => 'Google Chrome',
            str_contains($ua, 'Firefox/') => 'Mozilla Firefox',
            str_contains($ua, 'Safari/') => 'Safari',
            default => 'Browser Lainnya',
        };

        $os = match (true) {
            str_contains($ua, 'Windows') => 'Windows',
            str_contains($ua, 'Mac OS') => 'macOS',
            str_contains($ua, 'Android') => 'Android',
            str_contains($ua, 'iPhone'), str_contains($ua, 'iPad') => 'iOS',
            str_contains($ua, 'Linux') => 'Linux',
            default => 'OS Tidak Dikenal',
        };

        return "{$browser} di {$os}";
    }
}

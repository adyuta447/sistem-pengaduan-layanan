<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AuthController extends Controller
{
    /** Batas percobaan login per email dan IP per menit (N01). */
    private const MAX_ATTEMPTS = 5;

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

        $key = Str::lower($credentials['email']).'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($key, self::MAX_ATTEMPTS)) {
            ActivityLog::catat('login_diblokir', "Percobaan login berlebih untuk {$credentials['email']}");
            throw ValidationException::withMessages([
                'email' => 'Terlalu banyak percobaan. Coba lagi dalam '.RateLimiter::availableIn($key).' detik.',
            ]);
        }

        if (! Auth::attempt($credentials)) {
            RateLimiter::hit($key, 60);
            ActivityLog::catat('login_gagal', "Login gagal untuk {$credentials['email']}",
                User::where('email', $credentials['email'])->value('id'));
            throw ValidationException::withMessages(['email' => 'Email atau password salah.']);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();
        ActivityLog::catat('login', 'Login berhasil');

        return redirect()->intended(route('tickets.index'));
    }

    public function logout(Request $request)
    {
        ActivityLog::catat('logout', 'Logout');
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}

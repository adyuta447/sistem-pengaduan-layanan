<?php

namespace App\Http\Middleware;

use App\Models\ActivityLog;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Mengakhiri sesi secara otomatis bila pengguna tidak aktif melebihi batas waktu diam.
 */
class EnforceIdleTimeout
{
    private const SESSION_KEY = 'auth_last_activity_at';

        public function handle(Request $request, Closure $next): Response
        {
            $user = $request->user();

            if ($user === null || ! $request->hasSession()) {
                return $next($request);
            }

            $timeoutSeconds = max(1, (int) config('security.idle_timeout_minutes', 60)) * 60;
            $lastActivity = $request->session()->get(self::SESSION_KEY);
            $now = now()->timestamp;

            if (is_int($lastActivity) && ($now - $lastActivity) > $timeoutSeconds) {
                ActivityLog::catat('sesi_kedaluwarsa', "Sesi {$user->email} berakhir karena tidak aktif", $user->id);
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()->route('login')->with('status', 'Sesi Anda berakhir karena terlalu lama tidak aktif. Silakan masuk kembali.');
            }

            $request->session()->put(self::SESSION_KEY, $now);

            return $next($request);
        }
}

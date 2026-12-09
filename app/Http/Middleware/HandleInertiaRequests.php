<?php

namespace App\Http\Middleware;

use App\Models\SecurityAlert;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /** Hanya data yang aman dilihat pemiliknya; password, token, dan secret MFA tidak pernah dikirim. */
    public function share(Request $request): array
    {
        $user = $request->user();
        $isAdmin = $user?->hasRole('admin') ?? false;

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    ...$user->only('id', 'nama', 'role'),
                    'mfa_enabled' => $user->hasMfaEnabled(),
                ] : null,
            ],
            // Notifikasi aktivitas mencurigakan hanya dibagikan ke admin.
            'securityAlerts' => $isAdmin ? [
                'unreadCount' => SecurityAlert::where('status', 'baru')->count(),
                'latest' => SecurityAlert::where('status', 'baru')
                    ->whereIn('tingkat', ['tinggi', 'kritis'])
                    ->latest('id')
                    ->first(['id', 'kode', 'tingkat', 'judul', 'deskripsi', 'ip_address', 'created_at']),
            ] : null,
            // Halaman 404 untuk rute yang tidak ada dirender tanpa sesi, jadi sesi dicek dulu.
            'flash' => ['status' => fn () => $request->hasSession() ? $request->session()->get('status') : null],
        ];
    }
}

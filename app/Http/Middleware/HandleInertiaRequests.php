<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /** Hanya data yang aman dilihat pemiliknya; password dan token tidak pernah dikirim. */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => ['user' => $user ? $user->only('id', 'nama', 'role') : null],
            // Halaman 404 untuk rute yang tidak ada dirender tanpa sesi, jadi sesi dicek dulu.
            'flash' => ['status' => fn () => $request->hasSession() ? $request->session()->get('status') : null],
        ];
    }
}

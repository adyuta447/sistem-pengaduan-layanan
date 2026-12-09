<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Inertia\ExceptionResponse;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Halaman error dirender sebagai halaman React (Pages/Error.tsx).
        Inertia::handleExceptionsUsing(function (ExceptionResponse $r) {
            $status = $r->response->getStatusCode();
            $tampilkan = in_array($status, [403, 404, 419, 429], true)
                || (in_array($status, [500, 503], true) && ! config('app.debug'));

            return $tampilkan
                ? $r->render('Error', ['status' => $status, 'path' => \Illuminate\Support\Str::limit('/'.ltrim($r->request->path(), '/'), 48)])->withSharedData()
                : null;
        });
    }
}

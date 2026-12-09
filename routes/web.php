<?php

use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TicketController;
use App\Models\Category;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn() => Inertia::render('Home', [
    'categories' => Category::orderBy('id')->get(['id', 'nama']),
    'contohNomor' => 'TI' . now()->format('ymd') . 'K7Q2A', // format sama dengan Ticket::booted()
]))->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:20,1');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::get('/tiket', [TicketController::class, 'index'])->name('tickets.index');
    Route::get('/tiket/baru', [TicketController::class, 'create'])->name('tickets.create');
    Route::post('/tiket', [TicketController::class, 'store'])->name('tickets.store');
    Route::get('/tiket/{ticket}', [TicketController::class, 'show'])->name('tickets.show');
    Route::post('/tiket/{ticket}/komentar', [TicketController::class, 'comment'])->name('tickets.comment');
    Route::post('/tiket/{ticket}/ambil', [TicketController::class, 'take'])->name('tickets.take');
    Route::patch('/tiket/{ticket}/status', [TicketController::class, 'updateStatus'])->name('tickets.status');
    Route::patch('/tiket/{ticket}/tugaskan', [TicketController::class, 'assign'])->name('tickets.assign');

    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::resource('pengguna', UserController::class)->except('show')
            ->parameters(['pengguna' => 'user'])->names('users');
        Route::resource('kategori', CategoryController::class)->only(['index', 'store', 'update', 'destroy'])
            ->parameters(['kategori' => 'category'])->names('categories');
        Route::get('log', [ActivityLogController::class, 'index'])->name('logs.index');
    });
});

// Robots dan sitemap memakai APP_URL agar alamatnya absolut di lingkungan mana pun.
Route::get('/robots.txt', fn() => response("User-agent: *\nDisallow: /tiket\nDisallow: /admin\nSitemap: " . url('/sitemap.xml') . "\n")
    ->header('Content-Type', 'text/plain'));
Route::get('/sitemap.xml', fn() => response('<?xml version="1.0" encoding="UTF-8"?>' . "\n"
    . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' . url('/') . '</loc></url><url><loc>' . url('/login') . '</loc></url></urlset>')
    ->header('Content-Type', 'application/xml'));

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', ActivityLog::class);
        $aksi = $request->validate(['aksi' => ['nullable', 'string', 'max:50']])['aksi'] ?? null;

        return Inertia::render('Admin/Logs/Index', [
            'logs' => ActivityLog::with('user')->when($aksi, fn ($q) => $q->where('aksi', $aksi))
                ->latest('id')->paginate(25)->withQueryString()
                ->through(fn (ActivityLog $l) => [
                    'id' => $l->id,
                    'aksi' => $l->aksi,
                    'keterangan' => $l->keterangan,
                    'pengguna' => $l->user->nama ?? 'Tamu',
                    'ip' => $l->ip_address,
                    'waktu' => $l->created_at->translatedFormat('d M Y, H:i:s'),
                ]),
            'daftarAksi' => ActivityLog::distinct()->orderBy('aksi')->pluck('aksi'),
            'aksi' => $aksi ?? '',
        ]);
    }
}

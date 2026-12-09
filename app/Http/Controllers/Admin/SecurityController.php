<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\SecurityAlert;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class SecurityController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', SecurityAlert::class);

        $filters = $request->validate([
            'tingkat' => ['nullable', Rule::in(SecurityAlert::LEVELS)],
            'status' => ['nullable', Rule::in(SecurityAlert::STATUSES)],
        ]);

        $since24h = now()->subHours(24);
        $totalUsers = User::count();
        $mfaUsers = User::whereNotNull('mfa_enabled_at')->count();
        $activeUsers = User::where('is_active', true)->count();

        $alerts = SecurityAlert::with(['user:id,nama,email', 'reviewer:id,nama'])
            ->when($filters['tingkat'] ?? null, fn ($q, $t) => $q->where('tingkat', $t))
            ->when($filters['status'] ?? null, fn ($q, $s) => $q->where('status', $s))
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (SecurityAlert $a) => [
                'id' => $a->id,
                'kode' => $a->kode,
                'tingkat' => $a->tingkat,
                'judul' => $a->judul,
                'deskripsi' => $a->deskripsi,
                'pengguna' => $a->user ? "{$a->user->nama} ({$a->user->email})" : 'Tamu / Tidak diketahui',
                'ip' => $a->ip_address,
                'path' => $a->path,
                'status' => $a->status,
                'peninjau' => $a->reviewer?->nama,
                'waktu' => $a->created_at?->translatedFormat('d M Y, H:i:s'),
            ]);

        return Inertia::render('Admin/Security/Index', [
            'metrics' => [
                'loginGagal24j' => ActivityLog::whereIn('aksi', ['login_gagal', 'login_diblokir', 'mfa_gagal'])->where('created_at', '>=', $since24h)->count(),
                'aksesDitolak24j' => ActivityLog::where('aksi', 'akses_ditolak')->where('created_at', '>=', $since24h)->count(),
                'ancaman24j' => ActivityLog::where('aksi', 'ancaman_terdeteksi')->where('created_at', '>=', $since24h)->count(),
                'peringatanBaru' => SecurityAlert::where('status', 'baru')->count(),
                'mfaUsers' => $mfaUsers,
                'totalUsers' => $totalUsers,
                'activeUsers' => $activeUsers,
            ],
            'trend' => $this->sevenDayTrend(),
            'logIntegrity' => ActivityLog::verifyIntegrityChain(),
            'defenses' => [
                ['nama' => 'Hashing Password Bcrypt', 'aktif' => true, 'keterangan' => 'Cast hashed bawaan Laravel dengan validasi kompleksitas minimal 8 karakter huruf dan angka.'],
                ['nama' => 'Rate Limiting & Lockout Akun', 'aktif' => true, 'keterangan' => config('security.login_max_attempts_ip_email').' percobaan/menit per IP+email dan '.config('security.login_account_max_attempts').' per akun.'],
                ['nama' => 'Multi-Factor Authentication (TOTP)', 'aktif' => true, 'keterangan' => "{$mfaUsers} dari {$totalUsers} akun mengaktifkan TOTP dengan proteksi replay dan kode pemulihan."],
                ['nama' => 'RBAC Middleware & Policy Server', 'aktif' => true, 'keterangan' => 'EnsureRole + Policy eksplisit pada Tiket, Pengguna, Kategori, Log, dan Peringatan Keamanan.'],
                ['nama' => 'Enkripsi Sesi & Idle Timeout', 'aktif' => (bool) config('session.encrypt'), 'keterangan' => 'Sesi terenkripsi dengan batas diam '.config('security.idle_timeout_minutes').' menit dan regenerasi ID saat login.'],
                ['nama' => 'CSP Nonce & Header Keamanan', 'aktif' => true, 'keterangan' => 'CSP nonce per permintaan, X-Frame-Options DENY, nosniff, COOP, dan Cache-Control no-store.'],
                ['nama' => 'Deteksi Ancaman Payload', 'aktif' => true, 'keterangan' => 'Inspeksi pola SQL Injection, XSS, dan Path Traversal pada parameter masuk.'],
                ['nama' => 'Notifikasi Webhook Eksternal', 'aktif' => ! empty(config('security.alert_webhook_url')), 'keterangan' => ! empty(config('security.alert_webhook_url')) ? 'Webhook aktif untuk peringatan mencurigakan.' : 'Notifikasi berjalan di dashboard dan log; webhook opsional belum diatur.'],
            ],
            'alerts' => $alerts,
            'filters' => [
                'tingkat' => $filters['tingkat'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
            'levels' => SecurityAlert::LEVELS,
            'statuses' => SecurityAlert::STATUSES,
        ]);
    }

    public function updateAlert(Request $request, SecurityAlert $alert)
    {
        $this->authorize('update', $alert);

        $data = $request->validate([
            'status' => ['required', Rule::in(['ditinjau', 'selesai'])],
        ]);

        $alert->forceFill([
            'status' => $data['status'],
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ])->save();

        ActivityLog::catat('peringatan_ditinjau', "Peringatan #{$alert->id} ({$alert->kode}) ditandai {$data['status']}");

        return back()->with('status', "Peringatan #{$alert->id} ditandai {$data['status']}.");
    }

    public function verifyLogs()
    {
        $this->authorize('verify', ActivityLog::class);

        $result = ActivityLog::verifyIntegrityChain();
        ActivityLog::catat(
            'integritas_log_diperiksa',
            $result['valid']
                ? "Verifikasi integritas log berhasil ({$result['checked']} baris utuh)"
                : "Verifikasi integritas log gagal: {$result['reason']}"
        );

        if (! $result['valid']) {
            return back()->withErrors(['integrity' => $result['reason'] ?? 'Integritas log tidak valid.']);
        }

        return back()->with('status', "Integritas rantai hash log valid ({$result['checked']} entri diperiksa).");
    }

    /** @return list<array{tanggal: string, label: string, login_gagal: int, akses_ditolak: int, ancaman: int, total: int}> */
    private function sevenDayTrend(): array
    {
        $days = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = today()->subDays($i);
            $key = $date->format('Y-m-d');
            $days[$key] = [
                'tanggal' => $key,
                'label' => $date->translatedFormat('d M'),
                'login_gagal' => 0,
                'akses_ditolak' => 0,
                'ancaman' => 0,
                'total' => 0,
            ];
        }

        $logs = ActivityLog::whereIn('aksi', ['login_gagal', 'login_diblokir', 'mfa_gagal', 'akses_ditolak', 'ancaman_terdeteksi'])
            ->where('created_at', '>=', today()->subDays(6)->startOfDay())
            ->get(['aksi', 'created_at']);

        foreach ($logs as $log) {
            $key = $log->created_at?->timezone(config('app.timezone'))->format('Y-m-d');
            if ($key === null || ! isset($days[$key])) {
                continue;
            }
            if (in_array($log->aksi, ['login_gagal', 'login_diblokir', 'mfa_gagal'], true)) {
                $days[$key]['login_gagal']++;
            } elseif ($log->aksi === 'akses_ditolak') {
                $days[$key]['akses_ditolak']++;
            } elseif ($log->aksi === 'ancaman_terdeteksi') {
                $days[$key]['ancaman']++;
            }
            $days[$key]['total']++;
        }

        return array_values($days);
    }
}

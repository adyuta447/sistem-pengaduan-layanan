<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\SecurityAlert;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Menganalisis log aktivitas untuk mendeteksi perilaku mencurigakan serta mengirim notifikasi internal dan webhook opsional.
 */
class SuspiciousActivityDetector
{
    public function inspectActivity(ActivityLog $log): void
    {
        match ($log->aksi) {
            'login_diblokir' => $this->raiseAlert(
                $log,
                'brute_force_login',
                'kritis',
                'Brute-force login terdeteksi',
                $log->keterangan
            ),
            'login_gagal' => $this->checkThreshold(
                $log,
                'login_gagal',
                3,
                5,
                'brute_force_login',
                'tinggi',
                'Percobaan login gagal berulang',
                "Terdeteksi >= 3 login gagal dari IP {$log->ip_address} dalam 5 menit terakhir."
            ),
            'mfa_gagal' => $this->checkThreshold(
                $log,
                'mfa_gagal',
                3,
                5,
                'brute_force_mfa',
                'kritis',
                'Percobaan kode MFA gagal berulang',
                "Terdeteksi >= 3 kegagalan verifikasi MFA dari IP {$log->ip_address}."
            ),
            'akses_ditolak' => $this->checkThreshold(
                $log,
                'akses_ditolak',
                3,
                10,
                'akses_ditolak_berulang',
                'tinggi',
                'Indikasi pemindaian hak akses / IDOR',
                "Terdeteksi >= 3 akses ditolak (403) dari IP {$log->ip_address} dalam 10 menit."
            ),
            'ancaman_terdeteksi' => $this->raiseAlert(
                $log,
                'payload_mencurigakan',
                'tinggi',
                'Payload mencurigakan terdeteksi',
                $log->keterangan
            ),
            'akun_nonaktif_akses' => $this->raiseAlert(
                $log,
                'akun_nonaktif_akses',
                'tinggi',
                'Sesi akun nonaktif mencoba akses',
                $log->keterangan
            ),
            'mfa_dinonaktifkan', 'mfa_direset_admin' => $this->raiseAlert(
                $log,
                'perubahan_keamanan_akun',
                'sedang',
                'Perubahan konfigurasi MFA akun',
                $log->keterangan
            ),
            default => null,
        };
    }

    private function checkThreshold(
        ActivityLog $log,
        string $aksi,
        int $threshold,
        int $windowMinutes,
        string $kode,
        string $tingkat,
        string $judul,
        string $deskripsi,
    ): void {
        $count = ActivityLog::where('aksi', $aksi)
            ->when($log->ip_address, fn ($q) => $q->where('ip_address', $log->ip_address))
            ->where('created_at', '>=', now()->subMinutes($windowMinutes))
            ->count();

        if ($count >= $threshold) {
            $this->raiseAlert($log, $kode, $tingkat, $judul, $deskripsi);
        }
    }

    private function raiseAlert(
        ActivityLog $log,
        string $kode,
        string $tingkat,
        string $judul,
        string $deskripsi,
    ): void {
        $dedupMinutes = (int) config('security.alert_dedup_minutes', 10);

        $exists = SecurityAlert::where('kode', $kode)
            ->where('status', '!=', 'selesai')
            ->when($log->ip_address, fn ($q) => $q->where('ip_address', $log->ip_address))
            ->where('created_at', '>=', now()->subMinutes($dedupMinutes))
            ->exists();

        if ($exists) {
            return;
        }

        $alert = SecurityAlert::create([
            'user_id' => $log->user_id,
            'kode' => $kode,
            'tingkat' => $tingkat,
            'judul' => mb_strimwidth($judul, 0, 150),
            'deskripsi' => mb_strimwidth($deskripsi, 0, 500),
            'ip_address' => $log->ip_address,
            'path' => request()?->path(),
            'status' => 'baru',
        ]);

        Log::channel('security_alerts')->warning("[{$tingkat}] {$alert->judul}", [
            'alert_id' => $alert->id,
            'kode' => $alert->kode,
            'user_id' => $alert->user_id,
            'ip_address' => $alert->ip_address,
            'deskripsi' => $alert->deskripsi,
        ]);

        $this->notifyWebhook($alert);
    }

    private function notifyWebhook(SecurityAlert $alert): void
    {
        $url = config('security.alert_webhook_url');
        if (! is_string($url) || $url === '' || app()->environment('testing')) {
            return;
        }

        $parsed = parse_url($url);
        if (! is_array($parsed) || ! in_array($parsed['scheme'] ?? '', ['https', 'http'], true) || empty($parsed['host'])) {
            return;
        }

        try {
            Http::timeout((int) config('security.alert_webhook_timeout', 3))
                ->post($url, [
                    'app' => config('app.name'),
                    'alert_id' => $alert->id,
                    'kode' => $alert->kode,
                    'tingkat' => $alert->tingkat,
                    'judul' => $alert->judul,
                    'deskripsi' => $alert->deskripsi,
                    'ip_address' => $alert->ip_address,
                    'created_at' => $alert->created_at?->toIso8601String(),
                ]);
        } catch (\Throwable $e) {
            Log::channel('security_alerts')->error('Gagal mengirim webhook notifikasi keamanan', [
                'alert_id' => $alert->id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}

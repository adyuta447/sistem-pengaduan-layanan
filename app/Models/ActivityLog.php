<?php

namespace App\Models;

use App\Services\SuspiciousActivityDetector;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

#[Fillable(['user_id', 'aksi', 'keterangan', 'ip_address', 'previous_hash', 'entry_hash', 'created_at'])]
class ActivityLog extends Model
{
    public const UPDATED_AT = null;

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }

    /** Catat ke database dengan rantai hash HMAC-SHA256 (tamper-evident) dan file log keamanan (N06). */
    public static function catat(string $aksi, string $keterangan, ?int $userId = null): self
    {
        $log = DB::transaction(function () use ($aksi, $keterangan, $userId): self {
            $previousHash = static::query()->orderByDesc('id')->value('entry_hash') ?? str_repeat('0', 64);

            $record = static::create([
                'user_id' => $userId ?? auth()->id(),
                'aksi' => $aksi,
                'keterangan' => mb_strimwidth($keterangan, 0, 255),
                'ip_address' => request()?->ip(),
                'previous_hash' => $previousHash,
                'created_at' => now()->utc()->startOfSecond(),
            ]);

            $record->forceFill(['entry_hash' => static::computeHash($record)])->saveQuietly();

            return $record;
        });

        Log::channel('security')->info($aksi, [
            'id' => $log->id,
            'user_id' => $log->user_id,
            'aksi' => $log->aksi,
            'keterangan' => $log->keterangan,
            'ip_address' => $log->ip_address,
            'entry_hash' => $log->entry_hash,
        ]);

        app(SuspiciousActivityDetector::class)->inspectActivity($log);

        return $log;
    }

    public static function computeHash(self $log): string
    {
        $payload = implode('|', [
            (string) $log->id,
            (string) ($log->previous_hash ?? ''),
            (string) ($log->user_id ?? ''),
            (string) $log->aksi,
            (string) $log->keterangan,
            (string) ($log->ip_address ?? ''),
            $log->created_at?->utc()->format('Y-m-d H:i:s') ?? '',
        ]);

        return hash_hmac('sha256', $payload, (string) config('app.key'));
    }

    /**
     * Memverifikasi keutuhan rantai hash HMAC seluruh log aktivitas.
     *
     * @return array{valid: bool, total: int, checked: int, broken_id: int|null, reason: string|null}
     */
    public static function verifyIntegrityChain(): array
    {
        $logs = static::query()->orderBy('id')->get();
        $total = $logs->count();
        $expectedPrev = str_repeat('0', 64);
        $checked = 0;

        foreach ($logs as $log) {
            if ($log->entry_hash === null) {
                return [
                    'valid' => false,
                    'total' => $total,
                    'checked' => $checked,
                    'broken_id' => $log->id,
                    'reason' => "Baris log #{$log->id} tidak memiliki hash integritas.",
                ];
            }

            if (! hash_equals($expectedPrev, (string) $log->previous_hash)) {
                return [
                    'valid' => false,
                    'total' => $total,
                    'checked' => $checked,
                    'broken_id' => $log->id,
                    'reason' => "Rantai previous_hash terputus pada baris log #{$log->id} (indikasi penghapusan/penyisipan).",
                ];
            }

            if (! hash_equals(static::computeHash($log), (string) $log->entry_hash)) {
                return [
                    'valid' => false,
                    'total' => $total,
                    'checked' => $checked,
                    'broken_id' => $log->id,
                    'reason' => "Hash isi log tidak cocok pada baris #{$log->id} (indikasi perubahan data).",
                ];
            }

            $expectedPrev = $log->entry_hash;
            $checked++;
        }

        return [
            'valid' => true,
            'total' => $total,
            'checked' => $checked,
            'broken_id' => null,
            'reason' => null,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

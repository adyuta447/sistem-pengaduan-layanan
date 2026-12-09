<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Log;

#[Fillable(['user_id', 'aksi', 'keterangan', 'ip_address'])]
class ActivityLog extends Model
{
    public const UPDATED_AT = null;

    /** Catat ke database dan ke file log keamanan (N06). */
    public static function catat(string $aksi, string $keterangan, ?int $userId = null): void
    {
        $data = [
            'user_id' => $userId ?? auth()->id(),
            'aksi' => $aksi,
            'keterangan' => $keterangan,
            'ip_address' => request()->ip(),
        ];
        static::create($data);
        Log::channel('security')->info($aksi, $data);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

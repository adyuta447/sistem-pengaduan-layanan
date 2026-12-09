<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'kode', 'tingkat', 'judul', 'deskripsi', 'ip_address', 'path', 'status', 'reviewed_by', 'reviewed_at'])]
class SecurityAlert extends Model
{
    public const LEVELS = ['rendah', 'sedang', 'tinggi', 'kritis'];

    public const STATUSES = ['baru', 'ditinjau', 'selesai'];

    protected function casts(): array
    {
        return [
            'reviewed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}

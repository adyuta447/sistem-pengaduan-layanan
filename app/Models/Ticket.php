<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Fillable(['pemohon_id', 'category_id', 'judul', 'deskripsi'])]
class Ticket extends Model
{
    public const STATUSES = ['baru', 'diproses', 'selesai'];

    /** Batas pengaduan per Pemohon per hari (N07). */
    public const DAILY_LIMIT = 5;

    protected static function booted(): void
    {
        static::creating(function (Ticket $ticket) {
            $ticket->status ??= 'baru';
            do {
                $nomor = 'TI'.now()->format('ymd').Str::upper(Str::random(5));
            } while (static::where('nomor_tiket', $nomor)->exists());
            $ticket->nomor_tiket = $nomor;
        });
    }

    public function getRouteKeyName(): string
    {
        return 'nomor_tiket';
    }

    /** Tiket yang boleh dilihat user sesuai matriks hak akses (F04, N02). */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return match ($user->role) {
            'admin' => $query,
            'petugas' => $query->where(fn ($q) => $q->where('petugas_id', $user->id)->orWhereNull('petugas_id')),
            default => $query->where('pemohon_id', $user->id),
        };
    }

    public function pemohon(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pemohon_id');
    }

    public function petugas(): BelongsTo
    {
        return $this->belongsTo(User::class, 'petugas_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class)->oldest();
    }
}

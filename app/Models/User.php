<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;

#[Fillable(['nama', 'nim_nip', 'email', 'password', 'role'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    public const ROLES = ['pemohon', 'petugas', 'admin'];

    protected function casts(): array
    {
        return ['password' => 'hashed'];
    }

    public function hasRole(string ...$roles): bool
    {
        return in_array($this->role, $roles, true);
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class, 'pemohon_id');
    }

    public function handledTickets(): HasMany
    {
        return $this->hasMany(Ticket::class, 'petugas_id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }
}

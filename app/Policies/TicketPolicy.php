<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;

/** Matriks hak akses tiket dari proposal, diperiksa di server (N02). */
class TicketPolicy
{
    public function view(User $user, Ticket $ticket): bool
    {
        return match ($user->role) {
            'admin' => true,
            'petugas' => $ticket->petugas_id === null || $ticket->petugas_id === $user->id,
            default => $ticket->pemohon_id === $user->id,
        };
    }

    public function create(User $user): bool
    {
        return $user->hasRole('pemohon');
    }

    public function comment(User $user, Ticket $ticket): bool
    {
        return ($user->hasRole('pemohon') && $ticket->pemohon_id === $user->id)
            || ($user->hasRole('petugas') && $ticket->petugas_id === $user->id);
    }

    public function updateStatus(User $user, Ticket $ticket): bool
    {
        return $user->hasRole('petugas') && $ticket->petugas_id === $user->id;
    }

    public function assign(User $user, Ticket $ticket): bool
    {
        return $user->hasRole('admin') && $ticket->status !== 'selesai';
    }

    public function take(User $user, Ticket $ticket): bool
    {
        return $user->hasRole('petugas') && $ticket->petugas_id === null;
    }
}

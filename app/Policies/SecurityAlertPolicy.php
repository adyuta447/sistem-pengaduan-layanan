<?php

namespace App\Policies;

use App\Models\SecurityAlert;
use App\Models\User;

class SecurityAlertPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->hasRole('admin');
    }

    public function update(User $actor, SecurityAlert $alert): bool
    {
        return $actor->hasRole('admin');
    }
}

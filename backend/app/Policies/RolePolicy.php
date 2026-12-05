<?php

namespace App\Policies;

use App\Models\Role;
use App\Models\User;

class RolePolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->hasPermission('roles.manage') || $actor->hasPermission('users.manage');
    }

    public function create(User $actor): bool
    {
        return $actor->hasPermission('roles.manage');
    }

    public function update(User $actor, Role $role): bool
    {
        if (! $actor->hasPermission('roles.manage')) {
            return false;
        }

        return $role->slug !== Role::SUPER_ADMIN || $actor->isSuperAdmin();
    }

    public function delete(User $actor, Role $role): bool
    {
        return $actor->hasPermission('roles.manage') && ! $role->is_system;
    }
}

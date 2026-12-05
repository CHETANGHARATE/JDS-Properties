<?php

namespace App\Policies;

use App\Models\Property;
use App\Models\User;

class PropertyPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->hasPermission('properties.view');
    }

    public function view(User $actor, Property $property): bool
    {
        return $actor->hasPermission('properties.view');
    }

    public function create(User $actor): bool
    {
        return $actor->hasPermission('properties.create');
    }

    public function update(User $actor, Property $property): bool
    {
        if ($actor->hasPermission('properties.edit_any')) {
            return true;
        }

        return $actor->hasPermission('properties.edit_own')
            && (int) $property->created_by === (int) $actor->id;
    }

    public function publish(User $actor, Property $property): bool
    {
        if (! $actor->hasPermission('properties.publish')) {
            return false;
        }

        if ($actor->hasPermission('properties.edit_any')) {
            return true;
        }

        return (int) $property->created_by === (int) $actor->id;
    }

    public function delete(User $actor, Property $property): bool
    {
        return $actor->hasPermission('properties.delete');
    }
}

<?php

namespace App\Policies;

use App\Models\Enquiry;
use App\Models\User;

class EnquiryPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->hasPermission('enquiries.view');
    }

    public function view(User $actor, Enquiry $enquiry): bool
    {
        return $actor->hasPermission('enquiries.view');
    }

    public function updateStatus(User $actor, Enquiry $enquiry): bool
    {
        return $actor->hasPermission('enquiries.update_status');
    }

    public function addNote(User $actor, Enquiry $enquiry): bool
    {
        return $actor->hasPermission('enquiries.notes');
    }

    public function assign(User $actor, Enquiry $enquiry): bool
    {
        return $actor->hasPermission('enquiries.assign');
    }

    public function export(User $actor): bool
    {
        return $actor->hasPermission('enquiries.export');
    }
}

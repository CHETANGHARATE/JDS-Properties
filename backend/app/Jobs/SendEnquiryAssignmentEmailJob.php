<?php

namespace App\Jobs;

use App\Mail\EnquiryAssignedMail;
use App\Models\Enquiry;
use App\Models\User;
use App\Services\SettingsService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendEnquiryAssignmentEmailJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [30, 120, 300];

    public function __construct(
        public int $enquiryId,
        public int $assigneeId,
        public ?string $note = null,
    ) {
    }

    public function handle(SettingsService $settingsService): void
    {
        $enquiry = Enquiry::query()->find($this->enquiryId);
        $assignee = User::query()->find($this->assigneeId);

        if (! $enquiry || ! $assignee || blank($assignee->email)) {
            return;
        }

        $settingsService->applyRuntimeMailerConfig();
        Mail::to($assignee->email)->send(new EnquiryAssignedMail($enquiry, $assignee, $this->note));
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Failed to deliver enquiry assignment email.', [
            'enquiry_id' => $this->enquiryId,
            'assignee_id' => $this->assigneeId,
            'error' => $exception->getMessage(),
        ]);
    }
}

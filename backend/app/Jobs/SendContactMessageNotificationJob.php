<?php

namespace App\Jobs;

use App\Mail\ContactMessageNotificationMail;
use App\Models\ContactMessage;
use App\Services\SettingsService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendContactMessageNotificationJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [30, 120, 300];

    public function __construct(public int $contactMessageId)
    {
    }

    public function handle(SettingsService $settingsService): void
    {
        $message = ContactMessage::query()->find($this->contactMessageId);
        if (! $message) {
            return;
        }

        $emailSetting = $settingsService->applyRuntimeMailerConfig();
        $recipients = array_values(array_filter($emailSetting?->admin_recipients ?? []));

        if ($recipients !== []) {
            Mail::to($recipients)->send(new ContactMessageNotificationMail($message));
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Failed to deliver contact message notification.', [
            'contact_message_id' => $this->contactMessageId,
            'error' => $exception->getMessage(),
        ]);
    }
}

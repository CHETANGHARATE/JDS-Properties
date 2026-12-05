<?php

namespace App\Jobs;

use App\Mail\CustomerAcknowledgementMail;
use App\Mail\EnquiryAdminNotificationMail;
use App\Models\Enquiry;
use App\Services\SettingsService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendEnquiryNotificationsJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [30, 120, 300];

    public function __construct(public int $enquiryId)
    {
    }

    public function handle(SettingsService $settingsService): void
    {
        $enquiry = Enquiry::query()->find($this->enquiryId);
        if (! $enquiry) {
            return;
        }

        $emailSetting = $settingsService->applyRuntimeMailerConfig();
        $recipients = array_values(array_filter($emailSetting?->admin_recipients ?? []));

        if ($recipients !== []) {
            Mail::to($recipients)->send(new EnquiryAdminNotificationMail($enquiry));
        } else {
            Log::info('Enquiry saved without admin email dispatch: no admin_recipients configured.', [
                'enquiry_id' => $enquiry->id,
                'reference_number' => $enquiry->reference_number,
            ]);
        }

        if ($emailSetting?->send_customer_ack && filled($enquiry->email)) {
            Mail::to($enquiry->email)->send(new CustomerAcknowledgementMail($enquiry));
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Failed to deliver enquiry email notification.', [
            'enquiry_id' => $this->enquiryId,
            'error' => $exception->getMessage(),
        ]);
    }
}

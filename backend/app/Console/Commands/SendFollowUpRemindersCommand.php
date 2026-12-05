<?php

namespace App\Console\Commands;

use App\Mail\FollowUpReminderMail;
use App\Models\Enquiry;
use App\Services\SettingsService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendFollowUpRemindersCommand extends Command
{
    protected $signature = 'jds:send-followup-reminders';

    protected $description = 'Send scheduled follow-up reminder emails to assigned team members or admin recipients';

    public function handle(SettingsService $settingsService): int
    {
        $emailSetting = $settingsService->applyRuntimeMailerConfig();
        $fallbackRecipients = array_values(array_filter($emailSetting?->admin_recipients ?? []));

        $dueEnquiries = Enquiry::query()
            ->with('assignee')
            ->whereNotNull('follow_up_at')
            ->where('follow_up_at', '<=', now()->endOfDay())
            ->whereNotIn('status', [
                Enquiry::STATUS_CONVERTED,
                Enquiry::STATUS_CLOSED,
                Enquiry::STATUS_NOT_INTERESTED,
            ])
            ->get();

        $sentCount = 0;

        foreach ($dueEnquiries as $enquiry) {
            $to = $enquiry->assignee?->email
                ? [$enquiry->assignee->email]
                : $fallbackRecipients;

            if ($to === []) {
                continue;
            }

            try {
                Mail::to($to)->send(new FollowUpReminderMail($enquiry));
                $sentCount++;
            } catch (\Throwable $e) {
                Log::error('Failed to send follow-up reminder.', [
                    'enquiry_id' => $enquiry->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        $this->info("Processed {$dueEnquiries->count()} due follow-ups; dispatched {$sentCount} reminders.");

        return self::SUCCESS;
    }
}

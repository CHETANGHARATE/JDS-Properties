<?php

namespace App\Mail;

use App\Models\Enquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class FollowUpReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Enquiry $enquiry)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Follow-Up Reminder: {$this->enquiry->reference_number} ({$this->enquiry->full_name})",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.follow-up-reminder',
            with: [
                'subjectLine' => 'Follow-Up Reminder — JDS Properties CRM',
                'enquiry' => $this->enquiry,
            ],
        );
    }
}

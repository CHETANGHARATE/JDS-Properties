<?php

namespace App\Mail;

use App\Models\Enquiry;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EnquiryAssignedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Enquiry $enquiry,
        public User $assignee,
        public ?string $note = null,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[{$this->enquiry->reference_number}] Enquiry Assigned to You",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.enquiry-assigned',
            with: [
                'subjectLine' => 'Enquiry Assigned — JDS Properties CRM',
                'enquiry' => $this->enquiry,
                'assignee' => $this->assignee,
                'note' => $this->note,
            ],
        );
    }
}

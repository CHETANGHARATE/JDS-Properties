<?php

namespace App\Mail;

use App\Models\Enquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CustomerAcknowledgementMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Enquiry $enquiry)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Enquiry Received ({$this->enquiry->reference_number}) — JDS Properties",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.customer-acknowledgement',
            with: [
                'subjectLine' => 'Enquiry Received — JDS Properties',
                'enquiry' => $this->enquiry,
            ],
        );
    }
}

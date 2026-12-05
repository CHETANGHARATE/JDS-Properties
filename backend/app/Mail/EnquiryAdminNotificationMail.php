<?php

namespace App\Mail;

use App\Models\Enquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EnquiryAdminNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Enquiry $enquiry)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[{$this->enquiry->reference_number}] {$this->resolveHeadline()}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.enquiry-admin-notification',
            with: [
                'headline' => $this->resolveHeadline(),
                'subjectLine' => "[{$this->enquiry->reference_number}] {$this->resolveHeadline()}",
                'enquiry' => $this->enquiry,
            ],
        );
    }

    private function resolveHeadline(): string
    {
        return match ($this->enquiry->enquiry_type) {
            Enquiry::TYPE_SELL => 'New Sell Property Enquiry',
            Enquiry::TYPE_RENT => 'New Rental Enquiry',
            Enquiry::TYPE_SITE_VISIT => 'New Site Visit Request',
            Enquiry::TYPE_GENERAL => 'New General Enquiry',
            default => $this->enquiry->property_id
                ? 'New Property Enquiry'
                : 'New Property Requirement Enquiry',
        };
    }
}

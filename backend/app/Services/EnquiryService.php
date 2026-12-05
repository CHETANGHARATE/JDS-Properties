<?php

namespace App\Services;

use App\Jobs\SendContactMessageNotificationJob;
use App\Jobs\SendEnquiryNotificationsJob;
use App\Models\ContactMessage;
use App\Models\Enquiry;
use App\Models\EnquiryStatusHistory;
use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EnquiryService
{
    /**
     * @param array<string, mixed> $data
     */
    public function createEnquiry(array $data, Request $request, ?UploadedFile $attachment = null): Enquiry
    {
        $enquiry = DB::transaction(function () use ($data, $request, $attachment): Enquiry {
            $reference = $this->nextReference('ENQ', Enquiry::withTrashed()->lockForUpdate()->pluck('reference_number'));

            $property = null;
            if (! empty($data['property_id'])) {
                $property = Property::query()->with('translations')->find((int) $data['property_id']);
            } elseif (! empty($data['property_code'])) {
                $property = Property::query()->with('translations')
                    ->where('property_code', strtoupper((string) $data['property_code']))
                    ->first();
            }

            $attachmentPath = null;
            if ($attachment) {
                $disk = config('filesystems.default', 'public') === 'local' ? 'public' : config('filesystems.default', 'public');
                $attachmentPath = $attachment->storeAs(
                    'sell-enquiries/' . now()->format('Ym'),
                    Str::uuid()->toString() . '.' . strtolower($attachment->getClientOriginalExtension() ?: 'jpg'),
                    $disk
                );
            }

            $locale = in_array($data['preferred_language'] ?? null, ['en', 'mr', 'hi'], true)
                ? $data['preferred_language']
                : app()->getLocale();

            $enquiry = Enquiry::create([
                'reference_number' => $reference,
                'enquiry_type' => $data['enquiry_type'],
                'property_id' => $property?->id,
                'property_code_snapshot' => $property?->property_code ?? ($data['property_code'] ?? null),
                'property_title_snapshot' => $property?->translate($locale)?->title ?? ($data['property_title'] ?? null),
                'property_url_snapshot' => $data['property_url'] ?? ($data['source_page'] ?? null),
                'full_name' => trim((string) $data['full_name']),
                'mobile_number' => trim((string) $data['mobile_number']),
                'email' => ! empty($data['email']) ? strtolower(trim((string) $data['email'])) : null,
                'preferred_contact_method' => $data['preferred_contact_method'] ?? 'call',
                'preferred_location' => $data['preferred_location'] ?? null,
                'budget_min' => $data['budget_min'] ?? null,
                'budget_max' => $data['budget_max'] ?? null,
                'expected_price' => $data['expected_price'] ?? null,
                'property_category_input' => $data['property_category_input'] ?? null,
                'property_area_input' => $data['property_area_input'] ?? null,
                'message' => $data['message'] ?? null,
                'attachment_path' => $attachmentPath,
                'source_page' => $data['source_page'] ?? $request->headers->get('referer'),
                'preferred_language' => $locale,
                'status' => Enquiry::STATUS_NEW,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            EnquiryStatusHistory::create([
                'enquiry_id' => $enquiry->id,
                'changed_by' => null,
                'from_status' => null,
                'to_status' => Enquiry::STATUS_NEW,
                'comment' => 'Enquiry submitted via public website.',
                'created_at' => now(),
            ]);

            return $enquiry;
        });

        SendEnquiryNotificationsJob::dispatch($enquiry->id)->afterCommit();

        return $enquiry;
    }

    /**
     * @param array<string, mixed> $data
     */
    public function createContactMessage(array $data, Request $request): ContactMessage
    {
        $message = DB::transaction(function () use ($data, $request): ContactMessage {
            $reference = $this->nextReference('MSG', ContactMessage::query()->lockForUpdate()->pluck('reference_number'));
            $locale = in_array($data['preferred_language'] ?? null, ['en', 'mr', 'hi'], true)
                ? $data['preferred_language']
                : app()->getLocale();

            return ContactMessage::create([
                'reference_number' => $reference,
                'full_name' => trim((string) $data['full_name']),
                'mobile_number' => trim((string) $data['mobile_number']),
                'email' => ! empty($data['email']) ? strtolower(trim((string) $data['email'])) : null,
                'subject' => $data['subject'] ?? null,
                'message' => trim((string) $data['message']),
                'preferred_language' => $locale,
                'source_page' => $data['source_page'] ?? $request->headers->get('referer'),
                'status' => ContactMessage::STATUS_NEW,
                'ip_address' => $request->ip(),
            ]);
        });

        SendContactMessageNotificationJob::dispatch($message->id)->afterCommit();

        return $message;
    }

    /**
     * @param \Illuminate\Support\Collection<int, string> $existingRefs
     */
    private function nextReference(string $prefix, $existingRefs): string
    {
        $monthPrefix = "{$prefix}-" . now()->format('Ym') . '-';
        $max = 0;

        foreach ($existingRefs as $ref) {
            if (str_starts_with((string) $ref, $monthPrefix)) {
                $suffix = (int) substr((string) $ref, strlen($monthPrefix));
                if ($suffix > $max) {
                    $max = $suffix;
                }
            }
        }

        return $monthPrefix . str_pad((string) ($max + 1), 4, '0', STR_PAD_LEFT);
    }
}

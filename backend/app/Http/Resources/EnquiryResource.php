<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/** @mixin \App\Models\Enquiry */
class EnquiryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $disk = config('filesystems.default', 'public') === 'local' ? 'public' : config('filesystems.default', 'public');

        return [
            'id' => $this->id,
            'reference_number' => $this->reference_number,
            'enquiry_type' => $this->enquiry_type,
            'property_id' => $this->property_id,
            'property_code_snapshot' => $this->property_code_snapshot,
            'property_title_snapshot' => $this->property_title_snapshot,
            'property_url_snapshot' => $this->property_url_snapshot,
            'full_name' => $this->full_name,
            'mobile_number' => $this->mobile_number,
            'email' => $this->email,
            'preferred_contact_method' => $this->preferred_contact_method,
            'preferred_location' => $this->preferred_location,
            'budget_min' => $this->budget_min !== null ? (float) $this->budget_min : null,
            'budget_max' => $this->budget_max !== null ? (float) $this->budget_max : null,
            'expected_price' => $this->expected_price !== null ? (float) $this->expected_price : null,
            'property_category_input' => $this->property_category_input,
            'property_area_input' => $this->property_area_input,
            'message' => $this->message,
            'attachment_url' => $this->attachment_path ? Storage::disk($disk)->url($this->attachment_path) : null,
            'source_page' => $this->source_page,
            'preferred_language' => $this->preferred_language,
            'status' => $this->status,
            'follow_up_at' => $this->follow_up_at?->toIso8601String(),
            'assignee' => $this->whenLoaded('assignee', fn () => $this->assignee ? [
                'id' => $this->assignee->id,
                'name' => $this->assignee->name,
                'email' => $this->assignee->email,
            ] : null),
            'notes' => $this->whenLoaded('notes', fn () => $this->notes->map(fn ($n) => [
                'id' => $n->id,
                'note' => $n->note,
                'author' => $n->author ? ['id' => $n->author->id, 'name' => $n->author->name] : null,
                'created_at' => $n->created_at?->toIso8601String(),
            ])->values()),
            'assignments' => $this->whenLoaded('assignments', fn () => $this->assignments->map(fn ($a) => [
                'id' => $a->id,
                'assigned_by' => $a->assigner ? ['id' => $a->assigner->id, 'name' => $a->assigner->name] : null,
                'assigned_to' => $a->assignee ? ['id' => $a->assignee->id, 'name' => $a->assignee->name] : null,
                'note' => $a->note,
                'created_at' => $a->created_at?->toIso8601String(),
            ])->values()),
            'status_histories' => $this->whenLoaded('statusHistories', fn () => $this->statusHistories->map(fn ($h) => [
                'id' => $h->id,
                'from_status' => $h->from_status,
                'to_status' => $h->to_status,
                'comment' => $h->comment,
                'changed_by' => $h->changer ? ['id' => $h->changer->id, 'name' => $h->changer->name] : null,
                'created_at' => $h->created_at?->toIso8601String(),
            ])->values()),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}

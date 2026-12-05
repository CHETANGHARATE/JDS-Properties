<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ContactMessage */
class ContactMessageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference_number' => $this->reference_number,
            'full_name' => $this->full_name,
            'mobile_number' => $this->mobile_number,
            'email' => $this->email,
            'subject' => $this->subject,
            'message' => $this->message,
            'preferred_language' => $this->preferred_language,
            'source_page' => $this->source_page,
            'status' => $this->status,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}

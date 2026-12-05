<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Location */
class LocationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'area_locality' => $this->area_locality,
            'city' => $this->city,
            'district' => $this->district,
            'state' => $this->state,
            'pin_code' => $this->pin_code,
            'slug' => $this->slug,
            'is_active' => $this->is_active,
            'properties_count' => $this->whenCounted('properties'),
        ];
    }
}

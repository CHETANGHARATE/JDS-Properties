<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Amenity */
class AmenityResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $locale = app()->getLocale();
        $trans = $this->translate($locale);

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'icon' => $this->icon,
            'category_group' => $this->category_group,
            'sort_order' => $this->sort_order,
            'is_active' => $this->is_active,
            'name' => $trans?->name ?? ucfirst(str_replace('-', ' ', $this->slug)),
            'translations' => $this->when($request->is('api/v1/admin/*'), function () {
                $this->loadMissing('translations');

                return $this->translations->mapWithKeys(fn ($row) => [
                    $row->locale => ['name' => $row->name],
                ]);
            }),
        ];
    }
}

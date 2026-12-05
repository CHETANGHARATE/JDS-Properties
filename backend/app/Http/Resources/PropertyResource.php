<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Property */
class PropertyResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $locale = app()->getLocale();
        $trans = $this->translate($locale);
        $this->loadMissing(['translations', 'category.translations', 'location', 'images', 'amenities.translations']);

        $enTrans = $this->translations->firstWhere('locale', 'en');
        $alternateSlugs = [];
        foreach (['en', 'mr', 'hi'] as $loc) {
            $locTrans = $this->translations->firstWhere('locale', $loc);
            $alternateSlugs[$loc] = $locTrans?->slug ?: ($enTrans?->slug ?: strtolower($this->property_code));
        }

        $primaryImage = $this->images->firstWhere('is_primary', true) ?? $this->images->first();

        return [
            'id' => $this->id,
            'property_code' => $this->property_code,
            'listing_type' => $this->listing_type,
            'property_category_id' => $this->property_category_id,
            'property_subcategory' => $this->property_subcategory,
            'location_id' => $this->location_id,
            'category' => $this->category ? new PropertyCategoryResource($this->category) : null,
            'location' => $this->location ? new LocationResource($this->location) : null,

            // Localized Content (falls back to EN)
            'locale' => $locale,
            'title' => $trans?->title ?: ($enTrans?->title ?? ''),
            'slug' => $trans?->slug ?: ($enTrans?->slug ?? strtolower($this->property_code)),
            'description' => $trans?->description ?: ($enTrans?->description ?? ''),
            'seo_title' => $trans?->seo_title ?: ($trans?->title ?: ($enTrans?->title ?? '')),
            'seo_description' => $trans?->seo_description ?: ($trans?->description ?: ($enTrans?->description ?? '')),
            'alternate_slugs' => $alternateSlugs,

            // Pricing
            'price' => $this->price !== null ? (float) $this->price : null,
            'price_unit' => $this->price_unit,
            'price_formatted' => $this->formatIndianPrice($this->price !== null ? (float) $this->price : null, $this->listing_type),
            'is_price_negotiable' => $this->is_price_negotiable,

            // Location Details
            'address' => $this->address,
            'area_locality' => $this->area_locality,
            'city' => $this->city,
            'district' => $this->district,
            'state' => $this->state,
            'pin_code' => $this->pin_code,
            'google_maps_url' => $this->google_maps_url,
            'latitude' => $this->latitude !== null ? (float) $this->latitude : null,
            'longitude' => $this->longitude !== null ? (float) $this->longitude : null,

            // Built Specs
            'property_area' => $this->property_area !== null ? (float) $this->property_area : null,
            'property_area_unit' => $this->property_area_unit,
            'bedrooms' => $this->bedrooms,
            'bathrooms' => $this->bathrooms,
            'balconies' => $this->balconies,
            'furnishing_status' => $this->furnishing_status,
            'floor_number' => $this->floor_number,
            'total_floors' => $this->total_floors,
            'facing' => $this->facing,
            'parking' => $this->parking,

            // Land Specs
            'land_area' => $this->land_area !== null ? (float) $this->land_area : null,
            'land_area_unit' => $this->land_area_unit,
            'road_access' => $this->road_access,
            'land_type' => $this->land_type,
            'water_availability' => $this->water_availability,
            'electricity_availability' => $this->electricity_availability,
            'land_documents_info' => $this->land_documents_info,

            // Media & Status
            'primary_image' => $primaryImage ? new PropertyImageResource($primaryImage) : null,
            'images' => PropertyImageResource::collection($this->images),
            'video_url' => $this->video_url,
            'amenities' => AmenityResource::collection($this->amenities),
            'availability_status' => $this->availability_status,
            'status' => $this->status,
            'is_featured' => $this->is_featured,
            'published_at' => $this->published_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),

            // Full multilingual edit payload for Admin CRM only
            'translations' => $this->when($request->is('api/v1/admin/*'), function () {
                return $this->translations->mapWithKeys(fn ($row) => [
                    $row->locale => [
                        'title' => $row->title,
                        'slug' => $row->slug,
                        'description' => $row->description,
                        'seo_title' => $row->seo_title,
                        'seo_description' => $row->seo_description,
                    ],
                ]);
            }),
            'created_by' => $this->when($request->is('api/v1/admin/*'), $this->created_by),
        ];
    }

    private function formatIndianPrice(?float $price, string $listingType): string
    {
        if ($price === null || $price <= 0) {
            return 'Price on Request';
        }

        if ($listingType === 'rent') {
            return '₹ ' . number_format($price, 0) . ' / month';
        }

        if ($price >= 10000000) {
            return '₹ ' . number_format($price / 10000000, 2) . ' Cr';
        }

        if ($price >= 100000) {
            return '₹ ' . number_format($price / 100000, 2) . ' Lac';
        }

        return '₹ ' . number_format($price, 0);
    }
}

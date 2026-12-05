<?php

namespace App\Http\Requests\Admin\Concerns;

use App\Models\Property;
use App\Models\PropertyCategory;
use Illuminate\Validation\Rule;

trait ValidatesPropertyPayload
{
    /**
     * @return array<string, mixed>
     */
    protected function propertyRules(?int $propertyId = null): array
    {
        $status = (string) $this->input('status', Property::STATUS_DRAFT);
        $isPublishing = $status === Property::STATUS_PUBLISHED;
        $category = PropertyCategory::query()->find($this->input('property_category_id'));
        $group = $category?->category_group;
        $isLand = $group === PropertyCategory::GROUP_LAND;

        $rules = [
            'listing_type' => ['required', Rule::in([Property::LISTING_SALE, Property::LISTING_RENT])],
            'property_category_id' => ['required', 'integer', 'exists:property_categories,id'],
            'property_subcategory' => ['nullable', 'string', 'max:100'],
            'location_id' => ['nullable', 'integer', 'exists:locations,id'],

            'price' => [$isPublishing ? 'required' : 'nullable', 'numeric', 'min:0'],
            'price_unit' => ['nullable', 'string', 'max:30'],
            'is_price_negotiable' => ['sometimes', 'boolean'],

            'address' => ['nullable', 'string', 'max:255'],
            'area_locality' => ['nullable', 'string', 'max:150'],
            'city' => [$isPublishing ? 'required' : 'nullable', 'string', 'max:120'],
            'district' => ['nullable', 'string', 'max:120'],
            'state' => ['nullable', 'string', 'max:120'],
            'pin_code' => ['nullable', 'string', 'max:15'],
            'google_maps_url' => ['nullable', 'url', 'max:500'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],

            'availability_status' => ['sometimes', Rule::in([
                Property::AVAILABILITY_AVAILABLE,
                Property::AVAILABILITY_IMMEDIATE,
                Property::AVAILABILITY_UNDER_OFFER,
            ])],
            'status' => ['sometimes', Rule::in([
                Property::STATUS_DRAFT,
                Property::STATUS_PUBLISHED,
                Property::STATUS_UNPUBLISHED,
                Property::STATUS_SOLD,
                Property::STATUS_RENTED,
            ])],
            'is_featured' => ['sometimes', 'boolean'],
            'video_url' => ['nullable', 'url', 'max:500'],
            'amenity_ids' => ['nullable', 'array'],
            'amenity_ids.*' => ['integer', 'exists:amenities,id'],

            // Multilingual translations (EN required; MR & HI optional)
            'translations' => ['required', 'array', 'min:1'],
            'translations.en' => ['required', 'array'],
            'translations.en.title' => ['required', 'string', 'min:3', 'max:255'],
            'translations.en.slug' => ['nullable', 'string', 'max:280', 'alpha_dash'],
            'translations.en.description' => [$isPublishing ? 'required' : 'nullable', 'string'],
            'translations.en.seo_title' => ['nullable', 'string', 'max:255'],
            'translations.en.seo_description' => ['nullable', 'string', 'max:500'],

            'translations.mr' => ['sometimes', 'array'],
            'translations.mr.title' => ['nullable', 'string', 'max:255'],
            'translations.mr.slug' => ['nullable', 'string', 'max:280', 'alpha_dash'],
            'translations.mr.description' => ['nullable', 'string'],
            'translations.mr.seo_title' => ['nullable', 'string', 'max:255'],
            'translations.mr.seo_description' => ['nullable', 'string', 'max:500'],

            'translations.hi' => ['sometimes', 'array'],
            'translations.hi.title' => ['nullable', 'string', 'max:255'],
            'translations.hi.slug' => ['nullable', 'string', 'max:280', 'alpha_dash'],
            'translations.hi.description' => ['nullable', 'string'],
            'translations.hi.seo_title' => ['nullable', 'string', 'max:255'],
            'translations.hi.seo_description' => ['nullable', 'string', 'max:500'],
        ];

        // Category-conditional specifications
        if ($isLand) {
            $rules = array_merge($rules, [
                'land_area' => [$isPublishing ? 'required' : 'nullable', 'numeric', 'min:0'],
                'land_area_unit' => [$isPublishing ? 'required' : 'nullable', Rule::in(['sq_ft', 'sq_m', 'guntha', 'acre', 'hectare'])],
                'road_access' => ['nullable', 'string', 'max:150'],
                'land_type' => ['nullable', 'string', 'max:100'],
                'water_availability' => ['nullable', 'string', 'max:100'],
                'electricity_availability' => ['nullable', 'string', 'max:100'],
                'land_documents_info' => ['nullable', 'string', 'max:2000'],
                'property_area' => ['nullable', 'numeric', 'min:0'],
                'property_area_unit' => ['nullable', 'string', 'max:30'],
                'bedrooms' => ['nullable', 'integer', 'min:0', 'max:30'],
                'bathrooms' => ['nullable', 'integer', 'min:0', 'max:30'],
                'balconies' => ['nullable', 'integer', 'min:0', 'max:20'],
                'furnishing_status' => ['nullable', Rule::in(['unfurnished', 'semi_furnished', 'fully_furnished'])],
                'floor_number' => ['nullable', 'string', 'max:20'],
                'total_floors' => ['nullable', 'integer', 'min:0', 'max:200'],
                'facing' => ['nullable', 'string', 'max:30'],
                'parking' => ['nullable', 'string', 'max:60'],
            ]);
        } else {
            $rules = array_merge($rules, [
                'property_area' => [$isPublishing ? 'required' : 'nullable', 'numeric', 'min:0'],
                'property_area_unit' => [$isPublishing ? 'required' : 'nullable', Rule::in(['sq_ft', 'sq_m', 'sq_yd'])],
                'bedrooms' => ['nullable', 'integer', 'min:0', 'max:30'],
                'bathrooms' => ['nullable', 'integer', 'min:0', 'max:30'],
                'balconies' => ['nullable', 'integer', 'min:0', 'max:20'],
                'furnishing_status' => ['nullable', Rule::in(['unfurnished', 'semi_furnished', 'fully_furnished'])],
                'floor_number' => ['nullable', 'string', 'max:20'],
                'total_floors' => ['nullable', 'integer', 'min:0', 'max:200'],
                'facing' => ['nullable', 'string', 'max:30'],
                'parking' => ['nullable', 'string', 'max:60'],
                'land_area' => ['nullable', 'numeric', 'min:0'],
                'land_area_unit' => ['nullable', 'string', 'max:30'],
                'road_access' => ['nullable', 'string', 'max:150'],
                'land_type' => ['nullable', 'string', 'max:100'],
                'water_availability' => ['nullable', 'string', 'max:100'],
                'electricity_availability' => ['nullable', 'string', 'max:100'],
                'land_documents_info' => ['nullable', 'string', 'max:2000'],
            ]);
        }

        return $rules;
    }
}

<?php

namespace Database\Factories;

use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyCategory;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Property>
 */
class PropertyFactory extends Factory
{
    public function definition(): array
    {
        return [
            'property_code' => 'JDS-' . str_pad((string) fake()->unique()->numberBetween(1, 9999), 4, '0', STR_PAD_LEFT),
            'listing_type' => Property::LISTING_SALE,
            'property_category_id' => PropertyCategory::factory(),
            'location_id' => Location::factory(),
            'price' => fake()->numberBetween(2500000, 35000000),
            'price_unit' => 'total',
            'is_price_negotiable' => false,
            'area_locality' => 'Gangapur Road',
            'city' => 'Nashik',
            'district' => 'Nashik',
            'state' => 'Maharashtra',
            'pin_code' => '422013',
            'property_area' => 1250,
            'property_area_unit' => 'sq_ft',
            'bedrooms' => 2,
            'bathrooms' => 2,
            'balconies' => 1,
            'furnishing_status' => 'semi_furnished',
            'availability_status' => Property::AVAILABILITY_AVAILABLE,
            'status' => Property::STATUS_PUBLISHED,
            'is_featured' => false,
            'published_at' => now(),
        ];
    }
}

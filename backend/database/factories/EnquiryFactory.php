<?php

namespace Database\Factories;

use App\Models\Enquiry;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Enquiry>
 */
class EnquiryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'reference_number' => 'ENQ-' . now()->format('Ym') . '-' . str_pad((string) fake()->unique()->numberBetween(1, 9999), 4, '0', STR_PAD_LEFT),
            'enquiry_type' => Enquiry::TYPE_BUY,
            'full_name' => fake()->name(),
            'mobile_number' => '+91' . fake()->numerify('9#########'),
            'email' => fake()->safeEmail(),
            'preferred_contact_method' => 'call',
            'preferred_location' => 'Nashik, Maharashtra',
            'budget_min' => 3000000,
            'budget_max' => 6500000,
            'message' => 'Looking for a residential property with clear title.',
            'source_page' => '/en/buy-property',
            'preferred_language' => 'en',
            'status' => Enquiry::STATUS_NEW,
        ];
    }
}

<?php

namespace Database\Factories;

use App\Models\Location;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Location>
 */
class LocationFactory extends Factory
{
    public function definition(): array
    {
        $city = fake()->randomElement(['Pune', 'Nashik', 'Mumbai', 'Thane', 'Nagpur']);
        $area = fake()->unique()->streetName();

        return [
            'name' => "{$area}, {$city}",
            'area_locality' => $area,
            'city' => $city,
            'district' => $city,
            'state' => 'Maharashtra',
            'pin_code' => fake()->numerify('4#####'),
            'slug' => Str::slug("{$area}-{$city}-" . fake()->unique()->numberBetween(100, 999)),
            'is_active' => true,
        ];
    }
}

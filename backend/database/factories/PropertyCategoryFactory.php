<?php

namespace Database\Factories;

use App\Models\PropertyCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PropertyCategory>
 */
class PropertyCategoryFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'slug' => Str::slug($name),
            'category_group' => fake()->randomElement([
                PropertyCategory::GROUP_RESIDENTIAL,
                PropertyCategory::GROUP_COMMERCIAL,
                PropertyCategory::GROUP_LAND,
            ]),
            'icon' => 'building-2',
            'sort_order' => fake()->numberBetween(1, 20),
            'is_active' => true,
        ];
    }
}

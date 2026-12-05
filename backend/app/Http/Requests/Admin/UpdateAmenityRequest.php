<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAmenityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('amenities.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $amenityId = $this->route('amenity')?->id;

        return [
            'slug' => ['required', 'string', 'max:100', 'alpha_dash', Rule::unique('amenities', 'slug')->ignore($amenityId)],
            'icon' => ['nullable', 'string', 'max:60'],
            'category_group' => ['nullable', 'string', 'max:30'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'translations' => ['required', 'array'],
            'translations.en.name' => ['required', 'string', 'max:120'],
            'translations.mr.name' => ['nullable', 'string', 'max:120'],
            'translations.hi.name' => ['nullable', 'string', 'max:120'],
        ];
    }
}

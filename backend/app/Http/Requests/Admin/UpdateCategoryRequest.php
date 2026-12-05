<?php

namespace App\Http\Requests\Admin;

use App\Models\PropertyCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('categories.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $categoryId = $this->route('category')?->id;

        return [
            'slug' => ['required', 'string', 'max:100', 'alpha_dash', Rule::unique('property_categories', 'slug')->ignore($categoryId)],
            'category_group' => ['required', Rule::in([
                PropertyCategory::GROUP_RESIDENTIAL,
                PropertyCategory::GROUP_COMMERCIAL,
                PropertyCategory::GROUP_LAND,
            ])],
            'icon' => ['nullable', 'string', 'max:60'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'translations' => ['required', 'array'],
            'translations.en.name' => ['required', 'string', 'max:120'],
            'translations.en.description' => ['nullable', 'string', 'max:500'],
            'translations.mr.name' => ['nullable', 'string', 'max:120'],
            'translations.mr.description' => ['nullable', 'string', 'max:500'],
            'translations.hi.name' => ['nullable', 'string', 'max:120'],
            'translations.hi.description' => ['nullable', 'string', 'max:500'],
        ];
    }
}

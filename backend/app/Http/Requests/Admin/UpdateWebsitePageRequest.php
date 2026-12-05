<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateWebsitePageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('content.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'is_active' => ['sometimes', 'boolean'],
            'translations' => ['required', 'array', 'min:1'],
            'translations.en' => ['required', 'array'],
            'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.en.content_json' => ['nullable', 'array'],
            'translations.en.seo_title' => ['nullable', 'string', 'max:255'],
            'translations.en.seo_description' => ['nullable', 'string', 'max:500'],
            'translations.mr' => ['sometimes', 'array'],
            'translations.mr.title' => ['required_with:translations.mr', 'string', 'max:255'],
            'translations.mr.content_json' => ['nullable', 'array'],
            'translations.mr.seo_title' => ['nullable', 'string', 'max:255'],
            'translations.mr.seo_description' => ['nullable', 'string', 'max:500'],
            'translations.hi' => ['sometimes', 'array'],
            'translations.hi.title' => ['required_with:translations.hi', 'string', 'max:255'],
            'translations.hi.content_json' => ['nullable', 'array'],
            'translations.hi.seo_title' => ['nullable', 'string', 'max:255'],
            'translations.hi.seo_description' => ['nullable', 'string', 'max:500'],
        ];
    }
}

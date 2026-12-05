<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateWebsiteSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('settings.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'settings' => ['required', 'array', 'min:1'],
            'settings.company_name' => ['sometimes', 'string', 'max:150'],
            'settings.tagline' => ['sometimes', 'nullable', 'string', 'max:255'],
            'settings.logo_url' => ['sometimes', 'nullable', 'string', 'max:500'],
            'settings.favicon_url' => ['sometimes', 'nullable', 'string', 'max:500'],
            'settings.contact_phone' => ['sometimes', 'nullable', 'string', 'max:50'],
            'settings.whatsapp_number' => ['sometimes', 'nullable', 'string', 'max:50'],
            'settings.contact_email' => ['sometimes', 'nullable', 'email', 'max:150'],
            'settings.office_address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'settings.business_hours' => ['sometimes', 'nullable', 'string', 'max:255'],
            'settings.google_maps_url' => ['sometimes', 'nullable', 'url', 'max:500'],
            'settings.facebook_url' => ['sometimes', 'nullable', 'url', 'max:500'],
            'settings.instagram_url' => ['sometimes', 'nullable', 'url', 'max:500'],
            'settings.youtube_url' => ['sometimes', 'nullable', 'url', 'max:500'],
            'settings.default_language' => ['sometimes', 'in:en,mr,hi'],
            'settings.enabled_languages' => ['sometimes', 'array', 'min:1'],
            'settings.enabled_languages.*' => ['in:en,mr,hi'],
            'settings.default_seo_title' => ['sometimes', 'nullable', 'string', 'max:255'],
            'settings.default_seo_description' => ['sometimes', 'nullable', 'string', 'max:500'],
            'settings.footer_about_text' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ];
    }
}

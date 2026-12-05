<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSellPropertyEnquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'website' => ['nullable', 'max:0'], // Honeypot anti-spam field
            'full_name' => ['required', 'string', 'min:2', 'max:150'],
            'mobile_number' => ['required', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s()]{8,20}$/'],
            'email' => ['nullable', 'email', 'max:150'],
            'property_category_input' => ['required', 'string', 'max:120'],
            'preferred_location' => ['required', 'string', 'max:180'],
            'property_area_input' => ['required', 'string', 'max:120'],
            'expected_price' => ['nullable', 'numeric', 'min:0'],
            'message' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'source_page' => ['nullable', 'string', 'max:255'],
            'preferred_language' => ['nullable', Rule::in(['en', 'mr', 'hi'])],
        ];
    }
}

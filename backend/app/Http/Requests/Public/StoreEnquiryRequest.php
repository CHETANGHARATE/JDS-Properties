<?php

namespace App\Http\Requests\Public;

use App\Models\Enquiry;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEnquiryRequest extends FormRequest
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
            'enquiry_type' => ['required', Rule::in(Enquiry::TYPES)],
            'property_id' => ['nullable', 'integer', 'exists:properties,id'],
            'property_code' => ['nullable', 'string', 'max:30'],
            'property_title' => ['nullable', 'string', 'max:255'],
            'property_url' => ['nullable', 'string', 'max:500'],
            'preferred_contact_method' => ['nullable', Rule::in(['call', 'whatsapp', 'email'])],
            'preferred_location' => ['nullable', 'string', 'max:180'],
            'budget_min' => ['nullable', 'numeric', 'min:0'],
            'budget_max' => ['nullable', 'numeric', 'min:0'],
            'message' => ['nullable', 'string', 'max:2000'],
            'source_page' => ['nullable', 'string', 'max:255'],
            'preferred_language' => ['nullable', Rule::in(['en', 'mr', 'hi'])],
        ];
    }
}

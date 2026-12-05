<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLocationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('locations.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $locationId = $this->route('location')?->id;

        return [
            'name' => ['required', 'string', 'max:150'],
            'area_locality' => ['nullable', 'string', 'max:150'],
            'city' => ['required', 'string', 'max:120'],
            'district' => ['nullable', 'string', 'max:120'],
            'state' => ['nullable', 'string', 'max:120'],
            'pin_code' => ['nullable', 'string', 'max:15'],
            'slug' => ['nullable', 'string', 'max:160', 'alpha_dash', Rule::unique('locations', 'slug')->ignore($locationId)],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}

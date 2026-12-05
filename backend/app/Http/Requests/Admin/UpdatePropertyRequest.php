<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\ValidatesPropertyPayload;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePropertyRequest extends FormRequest
{
    use ValidatesPropertyPayload;

    public function authorize(): bool
    {
        $property = $this->route('property');
        $user = $this->user();

        if (! $user || ! $property) {
            return false;
        }

        return $user->can('update', $property);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->propertyRules($this->route('property')?->id);
    }
}

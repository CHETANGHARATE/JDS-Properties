<?php

namespace App\Services;

use App\Models\Property;
use Illuminate\Support\Facades\DB;

class PropertyCodeService
{
    public function generateNextCode(): string
    {
        return DB::transaction(function (): string {
            $codes = Property::withTrashed()
                ->lockForUpdate()
                ->pluck('property_code');

            $maxNumber = 0;
            foreach ($codes as $code) {
                if (preg_match('/^JDS-(\d+)$/i', (string) $code, $matches)) {
                    $num = (int) $matches[1];
                    if ($num > $maxNumber) {
                        $maxNumber = $num;
                    }
                }
            }

            $next = $maxNumber + 1;

            return 'JDS-' . str_pad((string) $next, 4, '0', STR_PAD_LEFT);
        });
    }
}

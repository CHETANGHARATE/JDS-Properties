<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;

class PublicSettingsController extends Controller
{
    public function index(SettingsService $settings): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $settings->getPublicSettings(),
        ]);
    }
}

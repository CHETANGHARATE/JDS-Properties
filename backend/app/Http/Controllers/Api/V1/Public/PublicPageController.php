<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\WebsitePageResource;
use App\Models\WebsitePage;
use Illuminate\Http\JsonResponse;

class PublicPageController extends Controller
{
    public function show(string $pageKey): JsonResponse
    {
        $page = WebsitePage::query()
            ->with('translations')
            ->where('page_key', $pageKey)
            ->where('is_active', true)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => new WebsitePageResource($page),
        ]);
    }
}

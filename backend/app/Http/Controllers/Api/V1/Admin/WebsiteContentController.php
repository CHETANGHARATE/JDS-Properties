<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateWebsitePageRequest;
use App\Http\Resources\WebsitePageResource;
use App\Models\WebsitePage;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class WebsiteContentController extends Controller
{
    public function index(): JsonResponse
    {
        $pages = WebsitePage::query()->with('translations')->orderBy('id')->get();

        return response()->json([
            'success' => true,
            'data' => WebsitePageResource::collection($pages),
        ]);
    }

    public function show(string $pageKey): JsonResponse
    {
        $page = WebsitePage::query()->with('translations')->where('page_key', $pageKey)->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => new WebsitePageResource($page),
        ]);
    }

    public function update(
        UpdateWebsitePageRequest $request,
        string $pageKey,
        AuditLogService $audit
    ): JsonResponse {
        $page = WebsitePage::query()->with('translations')->where('page_key', $pageKey)->firstOrFail();

        DB::transaction(function () use ($request, $page): void {
            if ($request->has('is_active')) {
                $page->update(['is_active' => $request->boolean('is_active')]);
            }

            foreach ($request->validated('translations') as $locale => $data) {
                $page->translations()->updateOrCreate(
                    ['locale' => $locale],
                    [
                        'title' => $data['title'],
                        'content_json' => $data['content_json'] ?? [],
                        'seo_title' => $data['seo_title'] ?? null,
                        'seo_description' => $data['seo_description'] ?? null,
                    ]
                );
            }
        });

        $audit->record(
            action: 'website_page.updated',
            entityType: 'WebsitePage',
            entityId: $page->id,
            newValues: ['page_key' => $pageKey],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Page content updated successfully.',
            'data' => new WebsitePageResource($page->fresh()->load('translations')),
        ]);
    }
}

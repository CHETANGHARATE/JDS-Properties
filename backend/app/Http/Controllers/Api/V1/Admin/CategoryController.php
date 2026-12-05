<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCategoryRequest;
use App\Http\Requests\Admin\UpdateCategoryRequest;
use App\Http\Resources\PropertyCategoryResource;
use App\Models\PropertyCategory;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = PropertyCategory::query()
            ->with('translations')
            ->withCount('properties')
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'data' => PropertyCategoryResource::collection($categories),
        ]);
    }

    public function store(StoreCategoryRequest $request, AuditLogService $audit): JsonResponse
    {
        $validated = $request->validated();

        $category = DB::transaction(function () use ($validated): PropertyCategory {
            $category = PropertyCategory::create([
                'slug' => $validated['slug'],
                'category_group' => $validated['category_group'],
                'icon' => $validated['icon'] ?? 'building-2',
                'sort_order' => $validated['sort_order'] ?? 0,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            foreach ($validated['translations'] as $locale => $trans) {
                if (blank($trans['name'] ?? null)) {
                    continue;
                }
                $category->translations()->create([
                    'locale' => $locale,
                    'name' => $trans['name'],
                    'slug' => $locale === 'en' ? $validated['slug'] : "{$validated['slug']}-{$locale}",
                    'description' => $trans['description'] ?? null,
                ]);
            }

            return $category;
        });

        $audit->record('category.created', 'PropertyCategory', $category->id, newValues: ['slug' => $category->slug], actor: $request->user(), request: $request);

        return response()->json([
            'success' => true,
            'message' => 'Category created successfully.',
            'data' => new PropertyCategoryResource($category->load('translations')),
        ], 201);
    }

    public function update(UpdateCategoryRequest $request, PropertyCategory $category, AuditLogService $audit): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated, $category): void {
            $category->update([
                'slug' => $validated['slug'],
                'category_group' => $validated['category_group'],
                'icon' => $validated['icon'] ?? $category->icon,
                'sort_order' => $validated['sort_order'] ?? $category->sort_order,
                'is_active' => $validated['is_active'] ?? $category->is_active,
            ]);

            foreach ($validated['translations'] as $locale => $trans) {
                if (blank($trans['name'] ?? null)) {
                    continue;
                }
                $category->translations()->updateOrCreate(
                    ['locale' => $locale],
                    [
                        'name' => $trans['name'],
                        'slug' => $locale === 'en' ? $validated['slug'] : "{$validated['slug']}-{$locale}",
                        'description' => $trans['description'] ?? null,
                    ]
                );
            }
        });

        $audit->record('category.updated', 'PropertyCategory', $category->id, newValues: ['slug' => $category->slug], actor: $request->user(), request: $request);

        return response()->json([
            'success' => true,
            'message' => 'Category updated successfully.',
            'data' => new PropertyCategoryResource($category->fresh()->load('translations')),
        ]);
    }

    public function destroy(Request $request, PropertyCategory $category, AuditLogService $audit): JsonResponse
    {
        if ($category->properties()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete a category that still has assigned properties.',
            ], 422);
        }

        $category->delete();
        $audit->record('category.deleted', 'PropertyCategory', $category->id, oldValues: ['slug' => $category->slug], actor: $request->user(), request: $request);

        return response()->json(['success' => true, 'message' => 'Category deleted.']);
    }
}

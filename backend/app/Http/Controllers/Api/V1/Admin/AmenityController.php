<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAmenityRequest;
use App\Http\Requests\Admin\UpdateAmenityRequest;
use App\Http\Resources\AmenityResource;
use App\Models\Amenity;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AmenityController extends Controller
{
    public function index(): JsonResponse
    {
        $amenities = Amenity::query()->with('translations')->orderBy('sort_order')->get();

        return response()->json([
            'success' => true,
            'data' => AmenityResource::collection($amenities),
        ]);
    }

    public function store(StoreAmenityRequest $request, AuditLogService $audit): JsonResponse
    {
        $validated = $request->validated();

        $amenity = DB::transaction(function () use ($validated): Amenity {
            $amenity = Amenity::create([
                'slug' => $validated['slug'],
                'icon' => $validated['icon'] ?? 'check-circle',
                'category_group' => $validated['category_group'] ?? 'general',
                'sort_order' => $validated['sort_order'] ?? 0,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            foreach ($validated['translations'] as $locale => $trans) {
                if (blank($trans['name'] ?? null)) {
                    continue;
                }
                $amenity->translations()->create(['locale' => $locale, 'name' => $trans['name']]);
            }

            return $amenity;
        });

        $audit->record('amenity.created', 'Amenity', $amenity->id, newValues: ['slug' => $amenity->slug], actor: $request->user(), request: $request);

        return response()->json([
            'success' => true,
            'message' => 'Amenity created.',
            'data' => new AmenityResource($amenity->load('translations')),
        ], 201);
    }

    public function update(UpdateAmenityRequest $request, Amenity $amenity, AuditLogService $audit): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated, $amenity): void {
            $amenity->update([
                'slug' => $validated['slug'],
                'icon' => $validated['icon'] ?? $amenity->icon,
                'category_group' => $validated['category_group'] ?? $amenity->category_group,
                'sort_order' => $validated['sort_order'] ?? $amenity->sort_order,
                'is_active' => $validated['is_active'] ?? $amenity->is_active,
            ]);

            foreach ($validated['translations'] as $locale => $trans) {
                if (blank($trans['name'] ?? null)) {
                    continue;
                }
                $amenity->translations()->updateOrCreate(['locale' => $locale], ['name' => $trans['name']]);
            }
        });

        $audit->record('amenity.updated', 'Amenity', $amenity->id, newValues: ['slug' => $amenity->slug], actor: $request->user(), request: $request);

        return response()->json([
            'success' => true,
            'message' => 'Amenity updated.',
            'data' => new AmenityResource($amenity->fresh()->load('translations')),
        ]);
    }

    public function destroy(Request $request, Amenity $amenity, AuditLogService $audit): JsonResponse
    {
        $amenity->delete();
        $audit->record('amenity.deleted', 'Amenity', $amenity->id, oldValues: ['slug' => $amenity->slug], actor: $request->user(), request: $request);

        return response()->json(['success' => true, 'message' => 'Amenity deleted.']);
    }
}

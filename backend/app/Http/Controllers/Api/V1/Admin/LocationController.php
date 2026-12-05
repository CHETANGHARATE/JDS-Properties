<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreLocationRequest;
use App\Http\Requests\Admin\UpdateLocationRequest;
use App\Http\Resources\LocationResource;
use App\Models\Location;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LocationController extends Controller
{
    public function index(): JsonResponse
    {
        $locations = Location::query()
            ->withCount('properties')
            ->orderBy('city')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => LocationResource::collection($locations),
        ]);
    }

    public function store(StoreLocationRequest $request, AuditLogService $audit): JsonResponse
    {
        $validated = $request->validated();
        $slug = $validated['slug'] ?? Str::slug($validated['name']);

        $location = Location::create([
            'name' => $validated['name'],
            'area_locality' => $validated['area_locality'] ?? null,
            'city' => $validated['city'],
            'district' => $validated['district'] ?? null,
            'state' => $validated['state'] ?? 'Maharashtra',
            'pin_code' => $validated['pin_code'] ?? null,
            'slug' => $slug,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $audit->record('location.created', 'Location', $location->id, newValues: ['name' => $location->name], actor: $request->user(), request: $request);

        return response()->json([
            'success' => true,
            'message' => 'Location created successfully.',
            'data' => new LocationResource($location),
        ], 201);
    }

    public function update(UpdateLocationRequest $request, Location $location, AuditLogService $audit): JsonResponse
    {
        $validated = $request->validated();

        $location->update([
            'name' => $validated['name'],
            'area_locality' => $validated['area_locality'] ?? null,
            'city' => $validated['city'],
            'district' => $validated['district'] ?? null,
            'state' => $validated['state'] ?? 'Maharashtra',
            'pin_code' => $validated['pin_code'] ?? null,
            'slug' => $validated['slug'] ?? $location->slug,
            'is_active' => $validated['is_active'] ?? $location->is_active,
        ]);

        $audit->record('location.updated', 'Location', $location->id, newValues: ['name' => $location->name], actor: $request->user(), request: $request);

        return response()->json([
            'success' => true,
            'message' => 'Location updated successfully.',
            'data' => new LocationResource($location->fresh()),
        ]);
    }

    public function destroy(Request $request, Location $location, AuditLogService $audit): JsonResponse
    {
        $location->delete();
        $audit->record('location.deleted', 'Location', $location->id, oldValues: ['name' => $location->name], actor: $request->user(), request: $request);

        return response()->json(['success' => true, 'message' => 'Location deleted.']);
    }
}

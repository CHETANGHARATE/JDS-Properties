<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePropertyRequest;
use App\Http\Requests\Admin\UpdatePropertyRequest;
use App\Http\Requests\Admin\UploadPropertyImagesRequest;
use App\Http\Resources\PropertyImageResource;
use App\Http\Resources\PropertyResource;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\PropertyTranslation;
use App\Services\AuditLogService;
use App\Services\ImageOptimizationService;
use App\Services\PropertyCodeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PropertyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Property::class);

        $query = Property::query()
            ->with(['translations', 'category.translations', 'location', 'images', 'amenities.translations'])
            ->latest('id');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($listingType = $request->query('listing_type')) {
            $query->where('listing_type', $listingType);
        }

        if ($categoryId = $request->query('category_id')) {
            $query->where('property_category_id', (int) $categoryId);
        }

        if ($request->has('is_featured')) {
            $query->where('is_featured', filter_var($request->query('is_featured'), FILTER_VALIDATE_BOOLEAN));
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->where('property_code', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('area_locality', 'like', "%{$search}%")
                    ->orWhereHas('translations', fn ($tq) => $tq->where('title', 'like', "%{$search}%"));
            });
        }

        // Property managers without edit_any only see/manage own or all? They can view list; edits enforced by Policy.
        $perPage = (int) min(max((int) $request->query('per_page', 15), 1), 100);
        $properties = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => PropertyResource::collection($properties->items()),
            'meta' => [
                'current_page' => $properties->currentPage(),
                'last_page' => $properties->lastPage(),
                'per_page' => $properties->perPage(),
                'total' => $properties->total(),
            ],
        ]);
    }

    public function store(
        StorePropertyRequest $request,
        PropertyCodeService $codeService,
        AuditLogService $audit
    ): JsonResponse {
        $this->authorize('create', Property::class);

        $validated = $request->validated();
        $actor = $request->user();
        $status = $validated['status'] ?? Property::STATUS_DRAFT;

        if ($status === Property::STATUS_PUBLISHED && ! $actor->hasPermission('properties.publish')) {
            $status = Property::STATUS_DRAFT;
        }

        $property = DB::transaction(function () use ($validated, $codeService, $actor, $status): Property {
            $code = $codeService->generateNextCode();

            $property = Property::create([
                'property_code' => $code,
                'listing_type' => $validated['listing_type'],
                'property_category_id' => $validated['property_category_id'],
                'property_subcategory' => $validated['property_subcategory'] ?? null,
                'location_id' => $validated['location_id'] ?? null,
                'price' => $validated['price'] ?? null,
                'price_unit' => $validated['price_unit'] ?? ($validated['listing_type'] === Property::LISTING_RENT ? 'per_month' : 'total'),
                'is_price_negotiable' => (bool) ($validated['is_price_negotiable'] ?? false),
                'address' => $validated['address'] ?? null,
                'area_locality' => $validated['area_locality'] ?? null,
                'city' => $validated['city'] ?? null,
                'district' => $validated['district'] ?? null,
                'state' => $validated['state'] ?? 'Maharashtra',
                'pin_code' => $validated['pin_code'] ?? null,
                'google_maps_url' => $validated['google_maps_url'] ?? null,
                'latitude' => $validated['latitude'] ?? null,
                'longitude' => $validated['longitude'] ?? null,
                'property_area' => $validated['property_area'] ?? null,
                'property_area_unit' => $validated['property_area_unit'] ?? null,
                'bedrooms' => $validated['bedrooms'] ?? null,
                'bathrooms' => $validated['bathrooms'] ?? null,
                'balconies' => $validated['balconies'] ?? null,
                'furnishing_status' => $validated['furnishing_status'] ?? null,
                'floor_number' => $validated['floor_number'] ?? null,
                'total_floors' => $validated['total_floors'] ?? null,
                'facing' => $validated['facing'] ?? null,
                'parking' => $validated['parking'] ?? null,
                'land_area' => $validated['land_area'] ?? null,
                'land_area_unit' => $validated['land_area_unit'] ?? null,
                'road_access' => $validated['road_access'] ?? null,
                'land_type' => $validated['land_type'] ?? null,
                'water_availability' => $validated['water_availability'] ?? null,
                'electricity_availability' => $validated['electricity_availability'] ?? null,
                'land_documents_info' => $validated['land_documents_info'] ?? null,
                'availability_status' => $validated['availability_status'] ?? Property::AVAILABILITY_AVAILABLE,
                'status' => $status,
                'is_featured' => (bool) ($validated['is_featured'] ?? false),
                'video_url' => $validated['video_url'] ?? null,
                'published_at' => $status === Property::STATUS_PUBLISHED ? now() : null,
                'created_by' => $actor->id,
                'updated_by' => $actor->id,
            ]);

            $this->syncTranslations($property, $validated['translations']);

            if (! empty($validated['amenity_ids'])) {
                $property->amenities()->sync($validated['amenity_ids']);
            }

            return $property;
        });

        $audit->record(
            action: 'property.created',
            entityType: 'Property',
            entityId: $property->id,
            newValues: ['property_code' => $property->property_code, 'status' => $property->status],
            actor: $actor,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => "Property {$property->property_code} created successfully.",
            'data' => new PropertyResource($property->load(['translations', 'category.translations', 'location', 'images', 'amenities.translations'])),
        ], 201);
    }

    public function show(Property $property): JsonResponse
    {
        $this->authorize('view', $property);

        return response()->json([
            'success' => true,
            'data' => new PropertyResource($property->load(['translations', 'category.translations', 'location', 'images', 'amenities.translations'])),
        ]);
    }

    public function update(UpdatePropertyRequest $request, Property $property, AuditLogService $audit): JsonResponse
    {
        $this->authorize('update', $property);

        $validated = $request->validated();
        $actor = $request->user();
        $oldStatus = $property->status;
        $requestedStatus = $validated['status'] ?? $property->status;

        if ($requestedStatus !== $oldStatus && ! $actor->can('publish', $property)) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to change property status.',
            ], 403);
        }

        DB::transaction(function () use ($validated, $property, $actor, $requestedStatus): void {
            $publishedAt = $property->published_at;
            if ($requestedStatus === Property::STATUS_PUBLISHED && ! $publishedAt) {
                $publishedAt = now();
            }

            $property->update([
                'listing_type' => $validated['listing_type'],
                'property_category_id' => $validated['property_category_id'],
                'property_subcategory' => $validated['property_subcategory'] ?? null,
                'location_id' => $validated['location_id'] ?? null,
                'price' => $validated['price'] ?? null,
                'price_unit' => $validated['price_unit'] ?? $property->price_unit,
                'is_price_negotiable' => (bool) ($validated['is_price_negotiable'] ?? false),
                'address' => $validated['address'] ?? null,
                'area_locality' => $validated['area_locality'] ?? null,
                'city' => $validated['city'] ?? null,
                'district' => $validated['district'] ?? null,
                'state' => $validated['state'] ?? 'Maharashtra',
                'pin_code' => $validated['pin_code'] ?? null,
                'google_maps_url' => $validated['google_maps_url'] ?? null,
                'latitude' => $validated['latitude'] ?? null,
                'longitude' => $validated['longitude'] ?? null,
                'property_area' => $validated['property_area'] ?? null,
                'property_area_unit' => $validated['property_area_unit'] ?? null,
                'bedrooms' => $validated['bedrooms'] ?? null,
                'bathrooms' => $validated['bathrooms'] ?? null,
                'balconies' => $validated['balconies'] ?? null,
                'furnishing_status' => $validated['furnishing_status'] ?? null,
                'floor_number' => $validated['floor_number'] ?? null,
                'total_floors' => $validated['total_floors'] ?? null,
                'facing' => $validated['facing'] ?? null,
                'parking' => $validated['parking'] ?? null,
                'land_area' => $validated['land_area'] ?? null,
                'land_area_unit' => $validated['land_area_unit'] ?? null,
                'road_access' => $validated['road_access'] ?? null,
                'land_type' => $validated['land_type'] ?? null,
                'water_availability' => $validated['water_availability'] ?? null,
                'electricity_availability' => $validated['electricity_availability'] ?? null,
                'land_documents_info' => $validated['land_documents_info'] ?? null,
                'availability_status' => $validated['availability_status'] ?? $property->availability_status,
                'status' => $requestedStatus,
                'is_featured' => (bool) ($validated['is_featured'] ?? $property->is_featured),
                'video_url' => $validated['video_url'] ?? null,
                'published_at' => $publishedAt,
                'updated_by' => $actor->id,
            ]);

            $this->syncTranslations($property, $validated['translations']);

            if (array_key_exists('amenity_ids', $validated)) {
                $property->amenities()->sync($validated['amenity_ids'] ?? []);
            }
        });

        $audit->record(
            action: 'property.updated',
            entityType: 'Property',
            entityId: $property->id,
            oldValues: ['status' => $oldStatus],
            newValues: ['property_code' => $property->property_code, 'status' => $requestedStatus],
            actor: $actor,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Property updated successfully.',
            'data' => new PropertyResource($property->fresh()->load(['translations', 'category.translations', 'location', 'images', 'amenities.translations'])),
        ]);
    }

    public function updateStatus(Request $request, Property $property, AuditLogService $audit): JsonResponse
    {
        $this->authorize('publish', $property);

        $validated = $request->validate([
            'status' => ['required', Rule::in([
                Property::STATUS_DRAFT,
                Property::STATUS_PUBLISHED,
                Property::STATUS_UNPUBLISHED,
                Property::STATUS_SOLD,
                Property::STATUS_RENTED,
            ])],
        ]);

        $oldStatus = $property->status;
        $newStatus = $validated['status'];

        $property->update([
            'status' => $newStatus,
            'published_at' => ($newStatus === Property::STATUS_PUBLISHED && ! $property->published_at)
                ? now()
                : $property->published_at,
            'updated_by' => $request->user()->id,
        ]);

        $audit->record(
            action: 'property.status_changed',
            entityType: 'Property',
            entityId: $property->id,
            oldValues: ['status' => $oldStatus],
            newValues: ['status' => $newStatus],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Property status updated.',
            'data' => new PropertyResource($property->fresh()->load(['translations', 'category.translations', 'location', 'images', 'amenities.translations'])),
        ]);
    }

    public function toggleFeatured(Request $request, Property $property, AuditLogService $audit): JsonResponse
    {
        $this->authorize('publish', $property);

        $old = $property->is_featured;
        $property->update([
            'is_featured' => ! $old,
            'updated_by' => $request->user()->id,
        ]);

        $audit->record(
            action: 'property.featured_toggled',
            entityType: 'Property',
            entityId: $property->id,
            oldValues: ['is_featured' => $old],
            newValues: ['is_featured' => $property->is_featured],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => $property->is_featured ? 'Property marked as featured.' : 'Removed from featured.',
            'data' => new PropertyResource($property->fresh()->load(['translations', 'category.translations', 'location', 'images', 'amenities.translations'])),
        ]);
    }

    public function uploadImages(
        UploadPropertyImagesRequest $request,
        Property $property,
        ImageOptimizationService $imageService,
        AuditLogService $audit
    ): JsonResponse {
        $files = $request->file('images', []);
        $altTexts = $request->input('alt_texts', []);
        $primaryIndex = $request->input('primary_index');

        $hasPrimaryAlready = $property->images()->where('is_primary', true)->exists();
        $nextOrder = (int) ($property->images()->max('sort_order') ?? 0) + 1;
        $created = [];

        DB::transaction(function () use (
            $files,
            $altTexts,
            $primaryIndex,
            $hasPrimaryAlready,
            &$nextOrder,
            $property,
            $imageService,
            &$created
        ): void {
            if ($primaryIndex !== null) {
                $property->images()->update(['is_primary' => false]);
            }

            foreach ($files as $idx => $file) {
                $stored = $imageService->storePropertyImage($file, $property->property_code);
                $isPrimary = $primaryIndex !== null
                    ? ((int) $primaryIndex === (int) $idx)
                    : (! $hasPrimaryAlready && $idx === 0);

                $created[] = PropertyImage::create([
                    'property_id' => $property->id,
                    'disk' => $stored['disk'],
                    'path' => $stored['path'],
                    'thumbnail_path' => $stored['thumbnail_path'],
                    'alt_text' => $altTexts[$idx] ?? $property->translate('en')?->title,
                    'is_primary' => $isPrimary,
                    'sort_order' => $nextOrder++,
                ]);
            }
        });

        $audit->record(
            action: 'property.images_uploaded',
            entityType: 'Property',
            entityId: $property->id,
            newValues: ['count' => count($created)],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Property images uploaded and optimized.',
            'data' => PropertyImageResource::collection(collect($created)),
        ], 201);
    }

    public function reorderImages(Request $request, Property $property): JsonResponse
    {
        $this->authorize('update', $property);

        $validated = $request->validate([
            'image_ids' => ['required', 'array', 'min:1'],
            'image_ids.*' => ['integer', 'exists:property_images,id'],
            'primary_image_id' => ['nullable', 'integer', 'exists:property_images,id'],
        ]);

        DB::transaction(function () use ($validated, $property): void {
            foreach ($validated['image_ids'] as $order => $imageId) {
                PropertyImage::query()
                    ->where('property_id', $property->id)
                    ->where('id', $imageId)
                    ->update(['sort_order' => $order + 1]);
            }

            if (! empty($validated['primary_image_id'])) {
                $property->images()->update(['is_primary' => false]);
                PropertyImage::query()
                    ->where('property_id', $property->id)
                    ->where('id', $validated['primary_image_id'])
                    ->update(['is_primary' => true]);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Gallery order updated.',
            'data' => PropertyImageResource::collection($property->images()->get()),
        ]);
    }

    public function deleteImage(
        Request $request,
        Property $property,
        PropertyImage $image,
        ImageOptimizationService $imageService
    ): JsonResponse {
        $this->authorize('update', $property);

        if ((int) $image->property_id !== (int) $property->id) {
            return response()->json(['success' => false, 'message' => 'Image does not belong to this property.'], 404);
        }

        $wasPrimary = $image->is_primary;
        $imageService->deleteStoredFiles($image->disk, $image->path, $image->thumbnail_path);
        $image->delete();

        if ($wasPrimary) {
            $next = $property->images()->orderBy('sort_order')->first();
            $next?->update(['is_primary' => true]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Image removed.',
        ]);
    }

    public function destroy(Request $request, Property $property, AuditLogService $audit): JsonResponse
    {
        $this->authorize('delete', $property);

        $property->delete();

        $audit->record(
            action: 'property.deleted',
            entityType: 'Property',
            entityId: $property->id,
            oldValues: ['property_code' => $property->property_code],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Property deleted successfully.',
        ]);
    }

    /**
     * @param array<string, array<string, mixed>> $translations
     */
    private function syncTranslations(Property $property, array $translations): void
    {
        foreach (['en', 'mr', 'hi'] as $locale) {
            $data = $translations[$locale] ?? null;
            if (! $data || blank($data['title'] ?? null)) {
                if ($locale !== 'en') {
                    $property->translations()->where('locale', $locale)->delete();
                }
                continue;
            }

            $slug = $this->buildUniqueSlug(
                title: (string) $data['title'],
                requestedSlug: $data['slug'] ?? null,
                locale: $locale,
                propertyCode: $property->property_code,
                propertyId: $property->id
            );

            $property->translations()->updateOrCreate(
                ['locale' => $locale],
                [
                    'title' => trim((string) $data['title']),
                    'slug' => $slug,
                    'description' => $data['description'] ?? null,
                    'seo_title' => $data['seo_title'] ?? null,
                    'seo_description' => $data['seo_description'] ?? null,
                ]
            );
        }
    }

    private function buildUniqueSlug(
        string $title,
        ?string $requestedSlug,
        string $locale,
        string $propertyCode,
        int $propertyId
    ): string {
        $codeSuffix = strtolower($propertyCode);
        $raw = filled($requestedSlug) ? Str::slug($requestedSlug) : Str::slug($title);

        if (blank($raw)) {
            $base = ($locale === 'en' ? 'property' : "property-{$locale}") . "-{$codeSuffix}";
        } else {
            $base = str_contains($raw, $codeSuffix) ? $raw : "{$raw}-{$codeSuffix}";
        }

        $candidate = Str::limit($base, 270, '');
        $counter = 1;

        while (
            PropertyTranslation::query()
                ->where('locale', $locale)
                ->where('slug', $candidate)
                ->where('property_id', '!=', $propertyId)
                ->exists()
        ) {
            $candidate = Str::limit($base, 260, '') . "-{$counter}";
            $counter++;
        }

        return $candidate;
    }
}

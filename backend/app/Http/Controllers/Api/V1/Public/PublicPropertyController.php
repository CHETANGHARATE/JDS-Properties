<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\PropertyResource;
use App\Models\Property;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicPropertyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = $this->basePublishedQuery();
        $this->applyFilters($query, $request);

        $sort = $request->query('sort', 'latest');
        match ($sort) {
            'price_asc' => $query->orderByRaw('CASE WHEN price IS NULL THEN 1 ELSE 0 END, price ASC'),
            'price_desc' => $query->orderByRaw('CASE WHEN price IS NULL THEN 1 ELSE 0 END, price DESC'),
            default => $query->orderByDesc('published_at')->orderByDesc('id'),
        };

        $perPage = (int) min(max((int) $request->query('per_page', 12), 1), 48);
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

    public function featured(Request $request): JsonResponse
    {
        $limit = (int) min(max((int) $request->query('limit', 6), 1), 24);

        $properties = $this->basePublishedQuery()
            ->featured()
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get();

        return response()->json([
            'success' => true,
            'data' => PropertyResource::collection($properties),
        ]);
    }

    public function latest(Request $request): JsonResponse
    {
        $limit = (int) min(max((int) $request->query('limit', 6), 1), 24);

        $properties = $this->basePublishedQuery()
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get();

        return response()->json([
            'success' => true,
            'data' => PropertyResource::collection($properties),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $property = $this->basePublishedQuery()
            ->where(function (Builder $q) use ($slug): void {
                $q->whereHas('translations', fn (Builder $tq) => $tq->where('slug', $slug))
                    ->orWhere('property_code', strtoupper($slug));
            })
            ->firstOrFail();

        $similar = $this->basePublishedQuery()
            ->where('id', '!=', $property->id)
            ->where(function (Builder $q) use ($property): void {
                $q->where('property_category_id', $property->property_category_id)
                    ->orWhere('city', $property->city);
            })
            ->where('listing_type', $property->listing_type)
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get();

        return response()->json([
            'success' => true,
            'data' => new PropertyResource($property),
            'similar_properties' => PropertyResource::collection($similar),
        ]);
    }

    private function basePublishedQuery(): Builder
    {
        return Property::query()
            ->published()
            ->with([
                'translations',
                'category.translations',
                'location',
                'images',
                'amenities.translations',
            ]);
    }

    private function applyFilters(Builder $query, Request $request): void
    {
        if ($listingType = $request->query('listing_type')) {
            $query->where('listing_type', $listingType);
        }

        if ($category = $request->query('category')) {
            $slugs = array_filter(array_map('trim', explode(',', (string) $category)));
            $query->whereHas('category', fn (Builder $q) => $q->whereIn('slug', $slugs));
        }

        if ($categoryGroup = $request->query('category_group')) {
            $query->whereHas('category', fn (Builder $q) => $q->where('category_group', $categoryGroup));
        }

        if ($location = trim((string) $request->query('location', ''))) {
            if (is_numeric($location)) {
                $query->where('location_id', (int) $location);
            } else {
                $query->where(function (Builder $q) use ($location): void {
                    $q->whereHas('location', fn (Builder $lq) => $lq
                        ->where('slug', $location)
                        ->orWhere('name', 'like', "%{$location}%")
                        ->orWhere('city', 'like', "%{$location}%"))
                        ->orWhere('city', 'like', "%{$location}%")
                        ->orWhere('area_locality', 'like', "%{$location}%")
                        ->orWhere('district', 'like', "%{$location}%");
                });
            }
        }

        if ($city = trim((string) $request->query('city', ''))) {
            $query->where('city', 'like', "%{$city}%");
        }

        if ($request->filled('min_price') && is_numeric($request->query('min_price'))) {
            $query->where('price', '>=', (float) $request->query('min_price'));
        }

        if ($request->filled('max_price') && is_numeric($request->query('max_price'))) {
            $query->where('price', '<=', (float) $request->query('max_price'));
        }

        if ($request->filled('bedrooms') && is_numeric($request->query('bedrooms'))) {
            $bedrooms = (int) $request->query('bedrooms');
            $bedrooms >= 4
                ? $query->where('bedrooms', '>=', 4)
                : $query->where('bedrooms', $bedrooms);
        }

        if ($request->filled('bathrooms') && is_numeric($request->query('bathrooms'))) {
            $query->where('bathrooms', '>=', (int) $request->query('bathrooms'));
        }

        if ($furnishing = $request->query('furnishing')) {
            $query->where('furnishing_status', $furnishing);
        }

        if ($availability = $request->query('availability')) {
            $query->where('availability_status', $availability);
        }

        if ($areaUnit = $request->query('area_unit')) {
            $query->where(function (Builder $q) use ($areaUnit): void {
                $q->where('property_area_unit', $areaUnit)
                    ->orWhere('land_area_unit', $areaUnit);
            });
        }

        if ($request->filled('min_area') && is_numeric($request->query('min_area'))) {
            $minArea = (float) $request->query('min_area');
            $query->where(function (Builder $q) use ($minArea): void {
                $q->where('property_area', '>=', $minArea)
                    ->orWhere('land_area', '>=', $minArea);
            });
        }

        if ($request->filled('max_area') && is_numeric($request->query('max_area'))) {
            $maxArea = (float) $request->query('max_area');
            $query->where(function (Builder $q) use ($maxArea): void {
                $q->where('property_area', '<=', $maxArea)
                    ->orWhere('land_area', '<=', $maxArea);
            });
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function (Builder $q) use ($search): void {
                $q->where('property_code', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('area_locality', 'like', "%{$search}%")
                    ->orWhere('district', 'like', "%{$search}%")
                    ->orWhereHas('translations', fn (Builder $tq) => $tq
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%"));
            });
        }
    }
}

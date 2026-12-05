<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\AmenityResource;
use App\Http\Resources\LocationResource;
use App\Http\Resources\PropertyCategoryResource;
use App\Models\Amenity;
use App\Models\Location;
use App\Models\PropertyCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicTaxonomyController extends Controller
{
    public function categories(Request $request): JsonResponse
    {
        $query = PropertyCategory::query()
            ->active()
            ->with('translations')
            ->withCount(['properties' => fn ($q) => $q->where('status', 'published')])
            ->orderBy('sort_order');

        if ($group = $request->query('group')) {
            $query->where('category_group', $group);
        }

        return response()->json([
            'success' => true,
            'data' => PropertyCategoryResource::collection($query->get()),
        ]);
    }

    public function locations(Request $request): JsonResponse
    {
        $query = Location::query()
            ->active()
            ->withCount(['properties' => fn ($q) => $q->where('status', 'published')])
            ->orderBy('city')
            ->orderBy('name');

        if ($city = $request->query('city')) {
            $query->where('city', $city);
        }

        return response()->json([
            'success' => true,
            'data' => LocationResource::collection($query->get()),
        ]);
    }

    public function amenities(Request $request): JsonResponse
    {
        $query = Amenity::query()
            ->active()
            ->with('translations')
            ->orderBy('sort_order');

        if ($group = $request->query('group')) {
            $query->where('category_group', $group);
        }

        return response()->json([
            'success' => true,
            'data' => AmenityResource::collection($query->get()),
        ]);
    }
}

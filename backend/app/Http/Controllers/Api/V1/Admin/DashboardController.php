<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\EnquiryResource;
use App\Http\Resources\PropertyResource;
use App\Models\Enquiry;
use App\Models\Property;
use App\Models\PropertyCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $stats = [
            'total_properties' => Property::query()->count(),
            'published_properties' => Property::query()->where('status', Property::STATUS_PUBLISHED)->count(),
            'draft_properties' => Property::query()->where('status', Property::STATUS_DRAFT)->count(),
            'sold_properties' => Property::query()->where('status', Property::STATUS_SOLD)->count(),
            'rented_properties' => Property::query()->where('status', Property::STATUS_RENTED)->count(),
            'total_enquiries' => Enquiry::query()->count(),
            'new_enquiries' => Enquiry::query()->where('status', Enquiry::STATUS_NEW)->count(),
            'contacted_enquiries' => Enquiry::query()->where('status', Enquiry::STATUS_CONTACTED)->count(),
            'pending_followups' => Enquiry::query()
                ->whereNotNull('follow_up_at')
                ->whereNotIn('status', [Enquiry::STATUS_CONVERTED, Enquiry::STATUS_CLOSED, Enquiry::STATUS_NOT_INTERESTED])
                ->count(),
            'converted_leads' => Enquiry::query()->where('status', Enquiry::STATUS_CONVERTED)->count(),
        ];

        $recentEnquiries = Enquiry::query()
            ->with(['assignee:id,name,email'])
            ->latest('id')
            ->limit(8)
            ->get();

        $latestProperties = Property::query()
            ->with(['translations', 'category.translations', 'location', 'images', 'amenities.translations'])
            ->latest('id')
            ->limit(6)
            ->get();

        // Monthly enquiry chart (last 6 months, DB-agnostic)
        $startMonth = now()->subMonths(5)->startOfMonth();
        $recentCounts = Enquiry::query()
            ->where('created_at', '>=', $startMonth)
            ->get(['created_at'])
            ->groupBy(fn (Enquiry $e) => Carbon::parse($e->created_at)->format('Y-m'))
            ->map->count();

        $monthlyChart = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = now()->subMonths($i);
            $key = $month->format('Y-m');
            $monthlyChart[] = [
                'month' => $month->format('M Y'),
                'key' => $key,
                'count' => (int) ($recentCounts[$key] ?? 0),
            ];
        }

        // Property category statistics
        $categoryStats = PropertyCategory::query()
            ->with('translations')
            ->withCount('properties')
            ->orderByDesc('properties_count')
            ->get()
            ->map(fn (PropertyCategory $cat) => [
                'slug' => $cat->slug,
                'name' => $cat->translate('en')?->name ?? $cat->slug,
                'count' => $cat->properties_count,
            ])
            ->values();

        // Enquiry source / type statistics
        $sourceStats = Enquiry::query()
            ->selectRaw('enquiry_type, COUNT(*) as total')
            ->groupBy('enquiry_type')
            ->orderByDesc('total')
            ->get()
            ->map(fn ($row) => [
                'type' => $row->enquiry_type,
                'label' => ucwords(str_replace('_', ' ', (string) $row->enquiry_type)),
                'count' => (int) $row->total,
            ])
            ->values();

        // Follow-up reminders
        $followupReminders = Enquiry::query()
            ->with(['assignee:id,name,email'])
            ->whereNotNull('follow_up_at')
            ->whereNotIn('status', [Enquiry::STATUS_CONVERTED, Enquiry::STATUS_CLOSED, Enquiry::STATUS_NOT_INTERESTED])
            ->orderBy('follow_up_at')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $stats,
                'recent_enquiries' => EnquiryResource::collection($recentEnquiries),
                'latest_properties' => PropertyResource::collection($latestProperties),
                'monthly_enquiry_chart' => $monthlyChart,
                'property_category_stats' => $categoryStats,
                'enquiry_source_stats' => $sourceStats,
                'followup_reminders' => EnquiryResource::collection($followupReminders),
            ],
        ]);
    }
}

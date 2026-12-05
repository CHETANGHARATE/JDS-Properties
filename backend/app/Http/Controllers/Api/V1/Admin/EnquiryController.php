<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\EnquiryResource;
use App\Jobs\SendEnquiryAssignmentEmailJob;
use App\Models\Enquiry;
use App\Models\EnquiryAssignment;
use App\Models\EnquiryNote;
use App\Models\EnquiryStatusHistory;
use App\Services\AuditLogService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EnquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Enquiry::class);

        $query = $this->filteredQuery($request)
            ->with(['assignee:id,name,email'])
            ->latest('id');

        $perPage = (int) min(max((int) $request->query('per_page', 15), 1), 100);
        $enquiries = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => EnquiryResource::collection($enquiries->items()),
            'meta' => [
                'current_page' => $enquiries->currentPage(),
                'last_page' => $enquiries->lastPage(),
                'per_page' => $enquiries->perPage(),
                'total' => $enquiries->total(),
            ],
        ]);
    }

    public function show(Enquiry $enquiry): JsonResponse
    {
        $this->authorize('view', $enquiry);

        $enquiry->load([
            'assignee:id,name,email',
            'notes.author:id,name',
            'assignments.assigner:id,name',
            'assignments.assignee:id,name',
            'statusHistories.changer:id,name',
        ]);

        return response()->json([
            'success' => true,
            'data' => new EnquiryResource($enquiry),
        ]);
    }

    public function update(Request $request, Enquiry $enquiry, AuditLogService $audit): JsonResponse
    {
        $this->authorize('updateStatus', $enquiry);

        $validated = $request->validate([
            'status' => ['required', Rule::in(Enquiry::STATUSES)],
            'follow_up_at' => ['nullable', 'date'],
            'comment' => ['nullable', 'string', 'max:500'],
        ]);

        $oldStatus = $enquiry->status;
        $newStatus = $validated['status'];
        $actor = $request->user();

        DB::transaction(function () use ($enquiry, $validated, $oldStatus, $newStatus, $actor): void {
            $enquiry->update([
                'status' => $newStatus,
                'follow_up_at' => array_key_exists('follow_up_at', $validated)
                    ? $validated['follow_up_at']
                    : $enquiry->follow_up_at,
            ]);

            if ($oldStatus !== $newStatus || filled($validated['comment'] ?? null)) {
                EnquiryStatusHistory::create([
                    'enquiry_id' => $enquiry->id,
                    'changed_by' => $actor->id,
                    'from_status' => $oldStatus,
                    'to_status' => $newStatus,
                    'comment' => $validated['comment'] ?? null,
                    'created_at' => now(),
                ]);
            }
        });

        $audit->record(
            action: 'enquiry.status_updated',
            entityType: 'Enquiry',
            entityId: $enquiry->id,
            oldValues: ['status' => $oldStatus],
            newValues: ['status' => $newStatus, 'follow_up_at' => $validated['follow_up_at'] ?? null],
            actor: $actor,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Enquiry updated successfully.',
            'data' => new EnquiryResource($enquiry->fresh()->load([
                'assignee:id,name,email',
                'notes.author:id,name',
                'assignments.assigner:id,name',
                'assignments.assignee:id,name',
                'statusHistories.changer:id,name',
            ])),
        ]);
    }

    public function addNote(Request $request, Enquiry $enquiry, AuditLogService $audit): JsonResponse
    {
        $this->authorize('addNote', $enquiry);

        $validated = $request->validate([
            'note' => ['required', 'string', 'min:2', 'max:2000'],
        ]);

        $note = EnquiryNote::create([
            'enquiry_id' => $enquiry->id,
            'user_id' => $request->user()->id,
            'note' => trim($validated['note']),
        ]);

        $audit->record(
            action: 'enquiry.note_added',
            entityType: 'Enquiry',
            entityId: $enquiry->id,
            newValues: ['note_id' => $note->id],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Internal note added.',
            'data' => [
                'id' => $note->id,
                'note' => $note->note,
                'author' => ['id' => $request->user()->id, 'name' => $request->user()->name],
                'created_at' => $note->created_at?->toIso8601String(),
            ],
        ], 201);
    }

    public function assign(Request $request, Enquiry $enquiry, AuditLogService $audit): JsonResponse
    {
        $this->authorize('assign', $enquiry);

        $validated = $request->validate([
            'assigned_to' => ['required', 'integer', 'exists:users,id'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $actor = $request->user();
        $oldAssignedTo = $enquiry->assigned_to;
        $oldStatus = $enquiry->status;
        $newStatus = $oldStatus === Enquiry::STATUS_NEW ? Enquiry::STATUS_ASSIGNED : $oldStatus;

        DB::transaction(function () use ($enquiry, $validated, $actor, $oldStatus, $newStatus): void {
            $enquiry->update([
                'assigned_to' => (int) $validated['assigned_to'],
                'status' => $newStatus,
            ]);

            EnquiryAssignment::create([
                'enquiry_id' => $enquiry->id,
                'assigned_by' => $actor->id,
                'assigned_to' => (int) $validated['assigned_to'],
                'note' => $validated['note'] ?? null,
                'created_at' => now(),
            ]);

            if ($oldStatus !== $newStatus) {
                EnquiryStatusHistory::create([
                    'enquiry_id' => $enquiry->id,
                    'changed_by' => $actor->id,
                    'from_status' => $oldStatus,
                    'to_status' => $newStatus,
                    'comment' => $validated['note'] ?? 'Assigned to team member.',
                    'created_at' => now(),
                ]);
            }
        });

        SendEnquiryAssignmentEmailJob::dispatch(
            $enquiry->id,
            (int) $validated['assigned_to'],
            $validated['note'] ?? null
        )->afterCommit();

        $audit->record(
            action: 'enquiry.assigned',
            entityType: 'Enquiry',
            entityId: $enquiry->id,
            oldValues: ['assigned_to' => $oldAssignedTo],
            newValues: ['assigned_to' => (int) $validated['assigned_to']],
            actor: $actor,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Enquiry assigned successfully.',
            'data' => new EnquiryResource($enquiry->fresh()->load([
                'assignee:id,name,email',
                'assignments.assigner:id,name',
                'assignments.assignee:id,name',
                'statusHistories.changer:id,name',
            ])),
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $this->authorize('export', Enquiry::class);

        $rows = $this->filteredQuery($request)
            ->with(['assignee:id,name'])
            ->latest('id')
            ->get();

        $filename = 'jds-enquiries-' . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($rows): void {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM for clean Devanagari display in Excel
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Reference Number',
                'Customer Name',
                'Mobile',
                'Email',
                'Enquiry Type',
                'Property Code',
                'Property Title',
                'Location',
                'Budget Min',
                'Budget Max',
                'Expected Price',
                'Status',
                'Assigned To',
                'Preferred Language',
                'Follow Up At',
                'Received At',
            ]);

            foreach ($rows as $row) {
                fputcsv($handle, [
                    $row->reference_number,
                    $row->full_name,
                    $row->mobile_number,
                    $row->email,
                    $row->enquiry_type,
                    $row->property_code_snapshot,
                    $row->property_title_snapshot,
                    $row->preferred_location,
                    $row->budget_min,
                    $row->budget_max,
                    $row->expected_price,
                    $row->status,
                    $row->assignee?->name,
                    $row->preferred_language,
                    $row->follow_up_at?->toDateTimeString(),
                    $row->created_at?->toDateTimeString(),
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function filteredQuery(Request $request): Builder
    {
        $query = Enquiry::query();

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($type = $request->query('enquiry_type')) {
            $query->where('enquiry_type', $type);
        }

        if ($assignedTo = $request->query('assigned_to')) {
            $query->where('assigned_to', (int) $assignedTo);
        }

        if ($lang = $request->query('preferred_language')) {
            $query->where('preferred_language', $lang);
        }

        if ($from = $request->query('from')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->query('to')) {
            $query->whereDate('created_at', '<=', $to);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function (Builder $q) use ($search): void {
                $q->where('reference_number', 'like', "%{$search}%")
                    ->orWhere('full_name', 'like', "%{$search}%")
                    ->orWhere('mobile_number', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('property_code_snapshot', 'like', "%{$search}%")
                    ->orWhere('preferred_location', 'like', "%{$search}%");
            });
        }

        return $query;
    }
}

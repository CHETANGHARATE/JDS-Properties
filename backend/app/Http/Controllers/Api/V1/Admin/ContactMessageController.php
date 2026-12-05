<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContactMessageResource;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContactMessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::query()->latest('id');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->where('reference_number', 'like', "%{$search}%")
                    ->orWhere('full_name', 'like', "%{$search}%")
                    ->orWhere('mobile_number', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        $messages = $query->paginate((int) min(max((int) $request->query('per_page', 15), 1), 100));

        return response()->json([
            'success' => true,
            'data' => ContactMessageResource::collection($messages->items()),
            'meta' => [
                'current_page' => $messages->currentPage(),
                'last_page' => $messages->lastPage(),
                'per_page' => $messages->perPage(),
                'total' => $messages->total(),
            ],
        ]);
    }

    public function updateStatus(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                ContactMessage::STATUS_NEW,
                ContactMessage::STATUS_READ,
                ContactMessage::STATUS_REPLIED,
                ContactMessage::STATUS_ARCHIVED,
            ])],
        ]);

        $contactMessage->update(['status' => $validated['status']]);

        return response()->json([
            'success' => true,
            'message' => 'Contact message status updated.',
            'data' => new ContactMessageResource($contactMessage->fresh()),
        ]);
    }
}

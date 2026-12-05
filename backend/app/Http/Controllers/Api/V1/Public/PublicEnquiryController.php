<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreContactMessageRequest;
use App\Http\Requests\Public\StoreEnquiryRequest;
use App\Http\Requests\Public\StoreSellPropertyEnquiryRequest;
use App\Models\Enquiry;
use App\Services\EnquiryService;
use Illuminate\Http\JsonResponse;

class PublicEnquiryController extends Controller
{
    public function storeEnquiry(StoreEnquiryRequest $request, EnquiryService $enquiryService): JsonResponse
    {
        $enquiry = $enquiryService->createEnquiry($request->validated(), $request);

        return response()->json([
            'success' => true,
            'message' => 'Thank you! Your enquiry has been submitted successfully.',
            'data' => [
                'reference_number' => $enquiry->reference_number,
                'enquiry_type' => $enquiry->enquiry_type,
                'submitted_at' => $enquiry->created_at?->toIso8601String(),
            ],
        ], 201);
    }

    public function storeSellEnquiry(
        StoreSellPropertyEnquiryRequest $request,
        EnquiryService $enquiryService
    ): JsonResponse {
        $payload = array_merge($request->validated(), [
            'enquiry_type' => Enquiry::TYPE_SELL,
        ]);

        $enquiry = $enquiryService->createEnquiry(
            $payload,
            $request,
            $request->file('image')
        );

        return response()->json([
            'success' => true,
            'message' => 'Thank you! Your property selling enquiry has been received by our team.',
            'data' => [
                'reference_number' => $enquiry->reference_number,
                'enquiry_type' => $enquiry->enquiry_type,
                'submitted_at' => $enquiry->created_at?->toIso8601String(),
            ],
        ], 201);
    }

    public function storeContactMessage(
        StoreContactMessageRequest $request,
        EnquiryService $enquiryService
    ): JsonResponse {
        $message = $enquiryService->createContactMessage($request->validated(), $request);

        return response()->json([
            'success' => true,
            'message' => 'Thank you for reaching out. Our team will get back to you shortly.',
            'data' => [
                'reference_number' => $message->reference_number,
                'submitted_at' => $message->created_at?->toIso8601String(),
            ],
        ], 201);
    }
}

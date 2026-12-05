<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateEmailSettingsRequest;
use App\Http\Requests\Admin\UpdateWebsiteSettingsRequest;
use App\Services\AuditLogService;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class SettingsController extends Controller
{
    public function index(SettingsService $settings): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $settings->getAllSettings(),
        ]);
    }

    public function update(
        UpdateWebsiteSettingsRequest $request,
        SettingsService $settings,
        AuditLogService $audit
    ): JsonResponse {
        $settings->updateWebsiteSettings(
            $request->validated('settings'),
            $request->user(),
            $audit
        );

        return response()->json([
            'success' => true,
            'message' => 'Website settings updated successfully.',
            'data' => $settings->getAllSettings(),
        ]);
    }

    public function getEmailSettings(SettingsService $settings): JsonResponse
    {
        $record = $settings->getOrCreateEmailSetting();

        return response()->json([
            'success' => true,
            'data' => $settings->formatEmailSettingSafe($record),
        ]);
    }

    public function updateEmailSettings(
        UpdateEmailSettingsRequest $request,
        SettingsService $settings,
        AuditLogService $audit
    ): JsonResponse {
        $updated = $settings->updateEmailSettings(
            $request->validated(),
            $request->user(),
            $audit
        );

        return response()->json([
            'success' => true,
            'message' => 'Email configuration saved securely.',
            'data' => $settings->formatEmailSettingSafe($updated),
        ]);
    }

    public function testEmailSettings(Request $request, SettingsService $settings): JsonResponse
    {
        $validated = $request->validate([
            'recipient' => ['required', 'email', 'max:255'],
        ]);

        $settings->applyRuntimeMailerConfig();

        try {
            Mail::raw(
                'This is a test notification from JDS Properties Admin CRM confirming SMTP configuration.',
                function ($message) use ($validated): void {
                    $message->to($validated['recipient'])
                        ->subject('JDS Properties — SMTP Configuration Test');
                }
            );

            return response()->json([
                'success' => true,
                'message' => 'Test email dispatched successfully.',
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'SMTP test failed: ' . $e->getMessage(),
            ], 422);
        }
    }
}

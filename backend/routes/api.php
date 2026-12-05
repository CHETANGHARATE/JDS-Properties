<?php

use App\Http\Controllers\Api\V1\Admin\AmenityController;
use App\Http\Controllers\Api\V1\Admin\AuditLogController;
use App\Http\Controllers\Api\V1\Admin\AuthController;
use App\Http\Controllers\Api\V1\Admin\CategoryController;
use App\Http\Controllers\Api\V1\Admin\ContactMessageController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\Admin\EnquiryController;
use App\Http\Controllers\Api\V1\Admin\LocationController;
use App\Http\Controllers\Api\V1\Admin\PropertyController;
use App\Http\Controllers\Api\V1\Admin\RoleController;
use App\Http\Controllers\Api\V1\Admin\SettingsController;
use App\Http\Controllers\Api\V1\Admin\UserController;
use App\Http\Controllers\Api\V1\Admin\WebsiteContentController;
use App\Http\Controllers\Api\V1\Public\PublicEnquiryController;
use App\Http\Controllers\Api\V1\Public\PublicPageController;
use App\Http\Controllers\Api\V1\Public\PublicPropertyController;
use App\Http\Controllers\Api\V1\Public\PublicSettingsController;
use App\Http\Controllers\Api\V1\Public\PublicTaxonomyController;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware(['api.locale'])->group(function (): void {
    // Health Check
    Route::get('/health', function (): JsonResponse {
        $dbConnected = false;
        try {
            DB::connection()->getPdo();
            $dbConnected = true;
        } catch (\Throwable) {
            $dbConnected = false;
        }

        return response()->json([
            'status' => $dbConnected ? 'ok' : 'degraded',
            'service' => 'jds-properties-api',
            'version' => 'v1',
            'database' => $dbConnected ? 'connected' : 'disconnected',
            'timestamp' => now()->toIso8601String(),
        ], $dbConnected ? 200 : 503);
    });

    // Public Settings & CMS Pages
    Route::get('/settings/public', [PublicSettingsController::class, 'index']);
    Route::get('/pages/{pageKey}', [PublicPageController::class, 'show']);

    // Public Taxonomy & Properties
    Route::get('/property-categories', [PublicTaxonomyController::class, 'categories']);
    Route::get('/locations', [PublicTaxonomyController::class, 'locations']);
    Route::get('/amenities', [PublicTaxonomyController::class, 'amenities']);

    Route::get('/properties', [PublicPropertyController::class, 'index']);
    Route::get('/featured-properties', [PublicPropertyController::class, 'featured']);
    Route::get('/latest-properties', [PublicPropertyController::class, 'latest']);
    Route::get('/properties/{slug}', [PublicPropertyController::class, 'show']);

    // Public Enquiries & Contact (Rate-Limited, No Visitor Registration Required)
    Route::middleware('throttle:public-enquiries')->group(function (): void {
        Route::post('/enquiries', [PublicEnquiryController::class, 'storeEnquiry']);
        Route::post('/sell-property-enquiries', [PublicEnquiryController::class, 'storeSellEnquiry']);
        Route::post('/contact', [PublicEnquiryController::class, 'storeContactMessage']);
    });

    // Admin Authentication & CRM APIs
    Route::prefix('admin')->group(function (): void {
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:admin-login');
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:admin-login');
        Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:admin-login');

        Route::middleware(['auth:sanctum', 'active.user'])->group(function (): void {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);

            // Dashboard Analytics
            Route::get('/dashboard', [DashboardController::class, 'index'])
                ->middleware('permission:dashboard.view');

            // Property Management
            Route::get('/properties', [PropertyController::class, 'index'])
                ->middleware('permission:properties.view');
            Route::post('/properties', [PropertyController::class, 'store'])
                ->middleware('permission:properties.create');
            Route::get('/properties/{property}', [PropertyController::class, 'show'])
                ->middleware('permission:properties.view');
            Route::put('/properties/{property}', [PropertyController::class, 'update'])
                ->middleware('permission:properties.edit_own|properties.edit_any');
            Route::patch('/properties/{property}/status', [PropertyController::class, 'updateStatus'])
                ->middleware('permission:properties.publish');
            Route::patch('/properties/{property}/featured', [PropertyController::class, 'toggleFeatured'])
                ->middleware('permission:properties.publish');
            Route::post('/properties/{property}/images', [PropertyController::class, 'uploadImages'])
                ->middleware('permission:properties.edit_own|properties.edit_any');
            Route::patch('/properties/{property}/images/reorder', [PropertyController::class, 'reorderImages'])
                ->middleware('permission:properties.edit_own|properties.edit_any');
            Route::delete('/properties/{property}/images/{image}', [PropertyController::class, 'deleteImage'])
                ->middleware('permission:properties.edit_own|properties.edit_any');
            Route::delete('/properties/{property}', [PropertyController::class, 'destroy'])
                ->middleware('permission:properties.delete');

            // Enquiry CRM
            Route::get('/enquiries', [EnquiryController::class, 'index'])
                ->middleware('permission:enquiries.view');
            Route::get('/enquiries/export', [EnquiryController::class, 'export'])
                ->middleware('permission:enquiries.export');
            Route::get('/enquiries/{enquiry}', [EnquiryController::class, 'show'])
                ->middleware('permission:enquiries.view');
            Route::put('/enquiries/{enquiry}', [EnquiryController::class, 'update'])
                ->middleware('permission:enquiries.update_status');
            Route::post('/enquiries/{enquiry}/notes', [EnquiryController::class, 'addNote'])
                ->middleware('permission:enquiries.notes');
            Route::post('/enquiries/{enquiry}/assign', [EnquiryController::class, 'assign'])
                ->middleware('permission:enquiries.assign');

            // Contact Messages
            Route::middleware('permission:contact_messages.manage')->group(function (): void {
                Route::get('/contact-messages', [ContactMessageController::class, 'index']);
                Route::patch('/contact-messages/{contactMessage}', [ContactMessageController::class, 'updateStatus']);
            });

            // Categories, Locations & Amenities
            Route::get('/categories', [CategoryController::class, 'index'])
                ->middleware('permission:categories.manage|properties.view');
            Route::middleware('permission:categories.manage')->group(function (): void {
                Route::post('/categories', [CategoryController::class, 'store']);
                Route::put('/categories/{category}', [CategoryController::class, 'update']);
                Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
            });

            Route::get('/locations', [LocationController::class, 'index'])
                ->middleware('permission:locations.manage|properties.view');
            Route::middleware('permission:locations.manage')->group(function (): void {
                Route::post('/locations', [LocationController::class, 'store']);
                Route::put('/locations/{location}', [LocationController::class, 'update']);
                Route::delete('/locations/{location}', [LocationController::class, 'destroy']);
            });

            Route::get('/amenities', [AmenityController::class, 'index'])
                ->middleware('permission:amenities.manage|properties.view');
            Route::middleware('permission:amenities.manage')->group(function (): void {
                Route::post('/amenities', [AmenityController::class, 'store']);
                Route::put('/amenities/{amenity}', [AmenityController::class, 'update']);
                Route::delete('/amenities/{amenity}', [AmenityController::class, 'destroy']);
            });

            // Users & Roles (RBAC)
            Route::middleware('permission:users.manage')->group(function (): void {
                Route::get('/users', [UserController::class, 'index']);
                Route::post('/users', [UserController::class, 'store']);
                Route::get('/users/{user}', [UserController::class, 'show']);
                Route::put('/users/{user}', [UserController::class, 'update']);
                Route::patch('/users/{user}/toggle-active', [UserController::class, 'toggleActive']);
                Route::delete('/users/{user}', [UserController::class, 'destroy']);
            });

            Route::middleware('permission:roles.manage|users.manage')->group(function (): void {
                Route::get('/roles', [RoleController::class, 'index']);
                Route::get('/permissions', [RoleController::class, 'permissions']);
            });

            Route::middleware('permission:roles.manage')->group(function (): void {
                Route::post('/roles', [RoleController::class, 'store']);
                Route::put('/roles/{role}', [RoleController::class, 'update']);
                Route::delete('/roles/{role}', [RoleController::class, 'destroy']);
            });

            // Website Settings
            Route::middleware('permission:settings.manage')->group(function (): void {
                Route::get('/settings', [SettingsController::class, 'index']);
                Route::put('/settings', [SettingsController::class, 'update']);
            });

            // Encrypted Email / SMTP Settings
            Route::middleware('permission:email_settings.manage')->group(function (): void {
                Route::get('/email-settings', [SettingsController::class, 'getEmailSettings']);
                Route::put('/email-settings', [SettingsController::class, 'updateEmailSettings']);
                Route::post('/email-settings/test', [SettingsController::class, 'testEmailSettings']);
            });

            // Website CMS Content
            Route::middleware('permission:content.manage')->group(function (): void {
                Route::get('/pages', [WebsiteContentController::class, 'index']);
                Route::get('/pages/{pageKey}', [WebsiteContentController::class, 'show']);
                Route::put('/pages/{pageKey}', [WebsiteContentController::class, 'update']);
            });

            // Audit Logs
            Route::get('/audit-logs', [AuditLogController::class, 'index'])
                ->middleware('permission:audit_logs.view');
        });
    });
});

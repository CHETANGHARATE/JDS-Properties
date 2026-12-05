<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ForgotPasswordRequest;
use App\Http\Requests\Admin\LoginRequest;
use App\Http\Requests\Admin\ResetPasswordRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\SettingsService;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function login(LoginRequest $request, AuditLogService $audit): JsonResponse
    {
        $credentials = [
            'email' => strtolower(trim($request->string('email')->toString())),
            'password' => $request->string('password')->toString(),
        ];

        $remember = $request->boolean('remember');

        if (! Auth::guard('web')->attempt($credentials, $remember)) {
            $audit->record(
                action: 'auth.login_failed',
                entityType: 'User',
                newValues: ['email' => $credentials['email']],
                request: $request,
            );

            return response()->json([
                'success' => false,
                'message' => 'Invalid email or password.',
            ], 422);
        }

        /** @var User $user */
        $user = Auth::guard('web')->user();

        if (! $user->is_active) {
            Auth::guard('web')->logout();
            if ($request->hasSession()) {
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }

            return response()->json([
                'success' => false,
                'message' => 'Your account has been deactivated. Contact a Super Admin.',
            ], 403);
        }

        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        $user->forceFill([
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
        ])->save();

        $audit->record(
            action: 'auth.login',
            entityType: 'User',
            entityId: $user->id,
            actor: $user,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Authenticated successfully.',
            'data' => new UserResource($user->load('roles.permissions')),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user()->load('roles.permissions');

        return response()->json([
            'success' => true,
            'data' => new UserResource($user),
        ]);
    }

    public function logout(Request $request, AuditLogService $audit): JsonResponse
    {
        $user = $request->user();

        if ($user) {
            $audit->record(
                action: 'auth.logout',
                entityType: 'User',
                entityId: $user->id,
                actor: $user,
                request: $request,
            );
        }

        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
        ]);
    }

    public function forgotPassword(ForgotPasswordRequest $request, SettingsService $settings): JsonResponse
    {
        $settings->applyRuntimeMailerConfig();

        Password::sendResetLink([
            'email' => strtolower(trim($request->string('email')->toString())),
        ]);

        // Always return generic success message to prevent email enumeration
        return response()->json([
            'success' => true,
            'message' => 'If an account matches that email address, a password reset link has been sent.',
        ]);
    }

    public function resetPassword(ResetPasswordRequest $request, AuditLogService $audit): JsonResponse
    {
        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) use ($audit, $request): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));

                $audit->record(
                    action: 'auth.password_reset',
                    entityType: 'User',
                    entityId: $user->id,
                    actor: $user,
                    request: $request,
                );
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'success' => false,
                'message' => __($status),
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Password has been reset successfully. You can now sign in.',
        ]);
    }
}

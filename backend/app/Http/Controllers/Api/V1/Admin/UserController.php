<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', User::class);

        $query = User::query()->with('roles.permissions')->latest();

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($roleSlug = $request->query('role')) {
            $query->whereHas('roles', fn ($q) => $q->where('slug', $roleSlug));
        }

        if ($request->has('is_active')) {
            $query->where('is_active', filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN));
        }

        $users = $query->paginate((int) min(max((int) $request->query('per_page', 15), 1), 100));

        return response()->json([
            'success' => true,
            'data' => UserResource::collection($users->items()),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ],
        ]);
    }

    public function store(StoreUserRequest $request, AuditLogService $audit): JsonResponse
    {
        $this->authorize('create', User::class);
        $actor = $request->user();

        $roleIds = $request->validated('role_ids');
        $assigningSuperAdmin = Role::query()
            ->whereIn('id', $roleIds)
            ->where('slug', Role::SUPER_ADMIN)
            ->exists();

        if ($assigningSuperAdmin && ! $actor->isSuperAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Only a Super Admin can assign the Super Admin role.',
            ], 403);
        }

        $user = DB::transaction(function () use ($request, $roleIds): User {
            $user = User::create([
                'name' => trim($request->string('name')->toString()),
                'email' => strtolower(trim($request->string('email')->toString())),
                'phone' => $request->input('phone'),
                'password' => $request->string('password')->toString(),
                'is_active' => $request->boolean('is_active', true),
                'email_verified_at' => now(),
            ]);

            $user->roles()->sync($roleIds);

            return $user;
        });

        $audit->record(
            action: 'user.created',
            entityType: 'User',
            entityId: $user->id,
            newValues: [
                'name' => $user->name,
                'email' => $user->email,
                'is_active' => $user->is_active,
                'role_ids' => $roleIds,
            ],
            actor: $actor,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Team user created successfully.',
            'data' => new UserResource($user->load('roles.permissions')),
        ], 201);
    }

    public function show(User $user): JsonResponse
    {
        $this->authorize('view', $user);

        return response()->json([
            'success' => true,
            'data' => new UserResource($user->load('roles.permissions')),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user, AuditLogService $audit): JsonResponse
    {
        $this->authorize('update', $user);
        $actor = $request->user();

        $roleIds = $request->validated('role_ids');
        $assigningSuperAdmin = Role::query()
            ->whereIn('id', $roleIds)
            ->where('slug', Role::SUPER_ADMIN)
            ->exists();

        if ($assigningSuperAdmin && ! $actor->isSuperAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Only a Super Admin can assign the Super Admin role.',
            ], 403);
        }

        $oldValues = [
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'is_active' => $user->is_active,
            'role_ids' => $user->roles()->pluck('roles.id')->all(),
        ];

        DB::transaction(function () use ($request, $user, $roleIds): void {
            $payload = [
                'name' => trim($request->string('name')->toString()),
                'email' => strtolower(trim($request->string('email')->toString())),
                'phone' => $request->input('phone'),
                'is_active' => $request->boolean('is_active', $user->is_active),
            ];

            if ($request->filled('password')) {
                $payload['password'] = $request->string('password')->toString();
            }

            $user->update($payload);
            $user->roles()->sync($roleIds);
        });

        $audit->record(
            action: 'user.updated',
            entityType: 'User',
            entityId: $user->id,
            oldValues: $oldValues,
            newValues: [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'is_active' => $user->is_active,
                'role_ids' => $roleIds,
            ],
            actor: $actor,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully.',
            'data' => new UserResource($user->fresh()->load('roles.permissions')),
        ]);
    }

    public function toggleActive(Request $request, User $user, AuditLogService $audit): JsonResponse
    {
        $this->authorize('toggleActive', $user);

        $oldActive = $user->is_active;
        $user->update(['is_active' => ! $oldActive]);

        $audit->record(
            action: $user->is_active ? 'user.activated' : 'user.deactivated',
            entityType: 'User',
            entityId: $user->id,
            oldValues: ['is_active' => $oldActive],
            newValues: ['is_active' => $user->is_active],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => $user->is_active ? 'User activated.' : 'User deactivated.',
            'data' => new UserResource($user->load('roles.permissions')),
        ]);
    }

    public function destroy(Request $request, User $user, AuditLogService $audit): JsonResponse
    {
        $this->authorize('delete', $user);

        if ($user->isSuperAdmin()) {
            $otherSuperAdmins = User::query()
                ->where('id', '!=', $user->id)
                ->where('is_active', true)
                ->whereHas('roles', fn ($q) => $q->where('slug', Role::SUPER_ADMIN))
                ->count();

            if ($otherSuperAdmins === 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot delete the last active Super Admin.',
                ], 422);
            }
        }

        $user->delete();

        $audit->record(
            action: 'user.deleted',
            entityType: 'User',
            entityId: $user->id,
            oldValues: ['email' => $user->email],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully.',
        ]);
    }
}

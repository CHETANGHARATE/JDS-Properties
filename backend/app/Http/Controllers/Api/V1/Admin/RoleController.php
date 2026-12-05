<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreRoleRequest;
use App\Http\Requests\Admin\UpdateRoleRequest;
use App\Http\Resources\RoleResource;
use App\Models\Permission;
use App\Models\Role;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class RoleController extends Controller
{
    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Role::class);

        $roles = Role::query()
            ->with('permissions')
            ->withCount('users')
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'data' => RoleResource::collection($roles),
        ]);
    }

    public function permissions(): JsonResponse
    {
        $this->authorize('viewAny', Role::class);

        $permissions = Permission::query()
            ->orderBy('module')
            ->orderBy('id')
            ->get()
            ->groupBy('module');

        return response()->json([
            'success' => true,
            'data' => $permissions,
        ]);
    }

    public function store(StoreRoleRequest $request, AuditLogService $audit): JsonResponse
    {
        $this->authorize('create', Role::class);

        $role = DB::transaction(function () use ($request): Role {
            $slug = $request->input('slug') ?: Str::slug($request->string('name')->toString(), '_');

            $role = Role::create([
                'name' => trim($request->string('name')->toString()),
                'slug' => $slug,
                'description' => $request->input('description'),
                'is_system' => false,
            ]);

            $role->permissions()->sync($request->validated('permission_ids'));

            return $role;
        });

        $audit->record(
            action: 'role.created',
            entityType: 'Role',
            entityId: $role->id,
            newValues: ['name' => $role->name, 'slug' => $role->slug],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Role created successfully.',
            'data' => new RoleResource($role->load('permissions')->loadCount('users')),
        ], 201);
    }

    public function update(UpdateRoleRequest $request, Role $role, AuditLogService $audit): JsonResponse
    {
        $this->authorize('update', $role);

        $oldPermissions = $role->permissions()->pluck('permissions.id')->all();

        DB::transaction(function () use ($request, $role): void {
            $role->update([
                'name' => trim($request->string('name')->toString()),
                'description' => $request->input('description'),
            ]);

            $role->permissions()->sync($request->validated('permission_ids'));
        });

        $audit->record(
            action: 'role.updated',
            entityType: 'Role',
            entityId: $role->id,
            oldValues: ['permission_ids' => $oldPermissions],
            newValues: ['permission_ids' => $request->validated('permission_ids')],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Role updated successfully.',
            'data' => new RoleResource($role->fresh()->load('permissions')->loadCount('users')),
        ]);
    }

    public function destroy(Request $request, Role $role, AuditLogService $audit): JsonResponse
    {
        $this->authorize('delete', $role);

        if ($role->users()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete a role currently assigned to users.',
            ], 422);
        }

        $role->delete();

        $audit->record(
            action: 'role.deleted',
            entityType: 'Role',
            entityId: $role->id,
            oldValues: ['name' => $role->name, 'slug' => $role->slug],
            actor: $request->user(),
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Role deleted successfully.',
        ]);
    }
}

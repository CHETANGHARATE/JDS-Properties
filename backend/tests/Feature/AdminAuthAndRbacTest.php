<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminAuthAndRbacTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function createUserWithRole(string $roleSlug, bool $active = true): User
    {
        $role = Role::where('slug', $roleSlug)->firstOrFail();
        $user = User::factory()->create([
            'password' => Hash::make('StrongPass#2026'),
            'is_active' => $active,
        ]);
        $user->roles()->sync([$role->id]);

        return $user->load('roles.permissions');
    }

    public function test_unauthenticated_visitor_cannot_access_admin_endpoints(): void
    {
        $this->getJson('/api/v1/admin/me')->assertStatus(401);
        $this->getJson('/api/v1/admin/users')->assertStatus(401);
        $this->getJson('/api/v1/admin/settings')->assertStatus(401);
        $this->getJson('/api/v1/admin/email-settings')->assertStatus(401);
        $this->getJson('/api/v1/admin/audit-logs')->assertStatus(401);
    }

    public function test_stateful_admin_login_me_and_logout_flow(): void
    {
        $admin = $this->createUserWithRole(Role::SUPER_ADMIN);

        $headers = ['Origin' => 'http://localhost:3000', 'Referer' => 'http://localhost:3000'];

        $this->withHeaders($headers)->get('/sanctum/csrf-cookie')->assertStatus(204);

        $login = $this->withHeaders($headers)->postJson('/api/v1/admin/login', [
            'email' => $admin->email,
            'password' => 'StrongPass#2026',
        ]);

        $login->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.email', $admin->email);

        $this->withHeaders($headers)->getJson('/api/v1/admin/me')
            ->assertStatus(200)
            ->assertJsonPath('data.roles.0.slug', Role::SUPER_ADMIN);

        $this->withHeaders($headers)->postJson('/api/v1/admin/logout')
            ->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.login', 'user_id' => $admin->id]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.logout', 'user_id' => $admin->id]);
    }

    public function test_inactive_user_cannot_login_or_use_protected_endpoints(): void
    {
        $inactive = $this->createUserWithRole(Role::ADMIN, active: false);

        $this->withHeaders(['Origin' => 'http://localhost:3000'])
            ->postJson('/api/v1/admin/login', [
                'email' => $inactive->email,
                'password' => 'StrongPass#2026',
            ])
            ->assertStatus(403);

        Sanctum::actingAs($inactive);
        $this->getJson('/api/v1/admin/me')->assertStatus(403);
    }

    public function test_rbac_middleware_blocks_unauthorized_roles_even_when_authenticated(): void
    {
        $contentManager = $this->createUserWithRole(Role::CONTENT_MANAGER);
        Sanctum::actingAs($contentManager);

        // Allowed for Content Manager
        $this->getJson('/api/v1/admin/pages')->assertStatus(200);

        // Forbidden for Content Manager
        $this->getJson('/api/v1/admin/users')->assertStatus(403);
        $this->getJson('/api/v1/admin/settings')->assertStatus(403);
        $this->getJson('/api/v1/admin/email-settings')->assertStatus(403);
        $this->getJson('/api/v1/admin/audit-logs')->assertStatus(403);
    }

    public function test_super_admin_can_create_update_toggle_and_delete_team_users(): void
    {
        $superAdmin = $this->createUserWithRole(Role::SUPER_ADMIN);
        $propertyRole = Role::where('slug', Role::PROPERTY_MANAGER)->firstOrFail();
        $enquiryRole = Role::where('slug', Role::ENQUIRY_MANAGER)->firstOrFail();

        Sanctum::actingAs($superAdmin);

        $create = $this->postJson('/api/v1/admin/users', [
            'name' => 'Team Member',
            'email' => 'team@jdsproperties.test',
            'phone' => '+919800000001',
            'password' => 'TeamPass#2026',
            'password_confirmation' => 'TeamPass#2026',
            'role_ids' => [$propertyRole->id],
        ]);

        $create->assertStatus(201)
            ->assertJsonPath('data.roles.0.slug', Role::PROPERTY_MANAGER);

        $createdId = $create->json('data.id');

        $this->putJson("/api/v1/admin/users/{$createdId}", [
            'name' => 'Team Member Updated',
            'email' => 'team@jdsproperties.test',
            'role_ids' => [$enquiryRole->id],
        ])->assertStatus(200)
            ->assertJsonPath('data.roles.0.slug', Role::ENQUIRY_MANAGER);

        $this->patchJson("/api/v1/admin/users/{$createdId}/toggle-active")
            ->assertStatus(200)
            ->assertJsonPath('data.is_active', false);

        // Cannot self-deactivate or self-delete
        $this->patchJson("/api/v1/admin/users/{$superAdmin->id}/toggle-active")->assertStatus(403);
        $this->deleteJson("/api/v1/admin/users/{$superAdmin->id}")->assertStatus(403);

        $this->deleteJson("/api/v1/admin/users/{$createdId}")->assertStatus(200);
        $this->assertSoftDeleted('users', ['id' => $createdId]);
        $this->assertGreaterThanOrEqual(4, AuditLog::count());
    }
}

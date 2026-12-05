<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\PropertyCategory;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SecurityAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function createUserWithRole(string $roleSlug): User
    {
        $role = Role::where('slug', $roleSlug)->firstOrFail();
        $user = User::factory()->create([
            'password' => Hash::make('StrongPass#2026'),
            'is_active' => true,
        ]);
        $user->roles()->sync([$role->id]);

        return $user->load('roles.permissions');
    }

    public function test_admin_login_is_rate_limited_after_five_attempts(): void
    {
        $headers = ['Origin' => 'http://localhost:3000'];

        for ($i = 0; $i < 5; $i++) {
            $this->withHeaders($headers)->postJson('/api/v1/admin/login', [
                'email' => 'attacker@example.test',
                'password' => 'WrongPassword123',
            ])->assertStatus(422);
        }

        $this->withHeaders($headers)->postJson('/api/v1/admin/login', [
            'email' => 'attacker@example.test',
            'password' => 'WrongPassword123',
        ])->assertStatus(429);
    }

    public function test_sql_injection_payload_in_property_search_is_safely_parameterized(): void
    {
        $this->seed(DemoDataSeeder::class);

        $res = $this->getJson("/api/v1/properties?search=" . urlencode("' OR '1'='1'; DROP TABLE properties; --"));
        $res->assertStatus(200);
        $this->assertSame(0, $res->json('meta.total'));
        $this->assertDatabaseCount('properties', 6);
    }

    public function test_public_visitor_cannot_access_any_admin_or_enquiry_endpoints(): void
    {
        $endpoints = [
            ['GET', '/api/v1/admin/dashboard'],
            ['GET', '/api/v1/admin/properties'],
            ['POST', '/api/v1/admin/properties'],
            ['GET', '/api/v1/admin/enquiries'],
            ['GET', '/api/v1/admin/enquiries/export'],
            ['GET', '/api/v1/admin/contact-messages'],
            ['GET', '/api/v1/admin/users'],
            ['GET', '/api/v1/admin/roles'],
            ['GET', '/api/v1/admin/settings'],
            ['GET', '/api/v1/admin/email-settings'],
            ['GET', '/api/v1/admin/audit-logs'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $this->json($method, $uri)->assertStatus(401);
        }
    }

    public function test_strict_role_boundaries_across_all_non_super_admin_roles(): void
    {
        $this->seed(DemoDataSeeder::class);
        $property = Property::firstOrFail();

        $pm = $this->createUserWithRole(Role::PROPERTY_MANAGER);
        Sanctum::actingAs($pm);
        $this->deleteJson("/api/v1/admin/properties/{$property->id}")->assertStatus(403);
        $this->getJson('/api/v1/admin/enquiries')->assertStatus(403);
        $this->getJson('/api/v1/admin/settings')->assertStatus(403);

        $em = $this->createUserWithRole(Role::ENQUIRY_MANAGER);
        Sanctum::actingAs($em);
        $this->postJson('/api/v1/admin/properties', [])->assertStatus(403);
        $this->getJson('/api/v1/admin/users')->assertStatus(403);

        $admin = $this->createUserWithRole(Role::ADMIN);
        Sanctum::actingAs($admin);
        $this->getJson('/api/v1/admin/email-settings')->assertStatus(403);
        $this->getJson('/api/v1/admin/users')->assertStatus(403);
        $this->getJson('/api/v1/admin/audit-logs')->assertStatus(403);
    }
}

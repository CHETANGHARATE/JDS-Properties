<?php

namespace Tests\Feature;

use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyCategory;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PropertyManagementAndPublicApiTest extends TestCase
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
        $user = User::factory()->create(['is_active' => true]);
        $user->roles()->sync([$role->id]);

        return $user->load('roles.permissions');
    }

    public function test_admin_can_save_draft_and_generate_sequential_property_codes(): void
    {
        $admin = $this->createUserWithRole(Role::ADMIN);
        $flatCategory = PropertyCategory::where('slug', 'flat')->firstOrFail();

        Sanctum::actingAs($admin);

        $res1 = $this->postJson('/api/v1/admin/properties', [
            'listing_type' => 'sale',
            'property_category_id' => $flatCategory->id,
            'status' => 'draft',
            'translations' => [
                'en' => ['title' => 'Draft Flat One'],
            ],
        ]);

        $res1->assertStatus(201)
            ->assertJsonPath('data.property_code', 'JDS-0001')
            ->assertJsonPath('data.status', 'draft');

        $res2 = $this->postJson('/api/v1/admin/properties', [
            'listing_type' => 'rent',
            'property_category_id' => $flatCategory->id,
            'status' => 'draft',
            'translations' => [
                'en' => ['title' => 'Draft Flat Two'],
            ],
        ]);

        $res2->assertStatus(201)
            ->assertJsonPath('data.property_code', 'JDS-0002');
    }

    public function test_category_conditional_validation_enforced_when_publishing(): void
    {
        $admin = $this->createUserWithRole(Role::ADMIN);
        $landCategory = PropertyCategory::where('slug', 'na-plot')->firstOrFail();
        $flatCategory = PropertyCategory::where('slug', 'flat')->firstOrFail();

        Sanctum::actingAs($admin);

        // Publishing land without land_area fails
        $this->postJson('/api/v1/admin/properties', [
            'listing_type' => 'sale',
            'property_category_id' => $landCategory->id,
            'status' => 'published',
            'price' => 2500000,
            'city' => 'Nashik',
            'translations' => [
                'en' => [
                    'title' => 'NA Plot Without Area',
                    'description' => 'Test description',
                ],
            ],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['land_area', 'land_area_unit']);

        // Publishing residential without property_area fails
        $this->postJson('/api/v1/admin/properties', [
            'listing_type' => 'sale',
            'property_category_id' => $flatCategory->id,
            'status' => 'published',
            'price' => 4500000,
            'city' => 'Pune',
            'translations' => [
                'en' => [
                    'title' => 'Flat Without Area',
                    'description' => 'Test description',
                ],
            ],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['property_area', 'property_area_unit']);
    }

    public function test_property_manager_can_only_edit_own_properties(): void
    {
        $pm1 = $this->createUserWithRole(Role::PROPERTY_MANAGER);
        $pm2 = $this->createUserWithRole(Role::PROPERTY_MANAGER);
        $admin = $this->createUserWithRole(Role::ADMIN);
        $flatCategory = PropertyCategory::where('slug', 'flat')->firstOrFail();

        Sanctum::actingAs($pm1);
        $created = $this->postJson('/api/v1/admin/properties', [
            'listing_type' => 'sale',
            'property_category_id' => $flatCategory->id,
            'status' => 'draft',
            'translations' => [
                'en' => ['title' => 'PM1 Property'],
            ],
        ])->assertStatus(201);

        $propertyId = $created->json('data.id');

        // PM2 cannot edit PM1's property
        Sanctum::actingAs($pm2);
        $this->putJson("/api/v1/admin/properties/{$propertyId}", [
            'listing_type' => 'sale',
            'property_category_id' => $flatCategory->id,
            'status' => 'draft',
            'translations' => ['en' => ['title' => 'Hijacked Title']],
        ])->assertStatus(403);

        // Admin (properties.edit_any) can edit PM1's property
        Sanctum::actingAs($admin);
        $this->putJson("/api/v1/admin/properties/{$propertyId}", [
            'listing_type' => 'sale',
            'property_category_id' => $flatCategory->id,
            'status' => 'draft',
            'translations' => ['en' => ['title' => 'Admin Updated Title']],
        ])->assertStatus(200)
            ->assertJsonPath('data.title', 'Admin Updated Title');
    }

    public function test_image_upload_validates_mime_and_manages_gallery(): void
    {
        Storage::fake('public');
        $admin = $this->createUserWithRole(Role::ADMIN);
        $flatCategory = PropertyCategory::where('slug', 'flat')->firstOrFail();

        Sanctum::actingAs($admin);
        $created = $this->postJson('/api/v1/admin/properties', [
            'listing_type' => 'sale',
            'property_category_id' => $flatCategory->id,
            'status' => 'draft',
            'translations' => ['en' => ['title' => 'Gallery Property']],
        ])->assertStatus(201);

        $propertyId = $created->json('data.id');

        // Reject invalid MIME type
        $badFile = UploadedFile::fake()->create('script.php', 100, 'text/x-php');
        $this->post("/api/v1/admin/properties/{$propertyId}/images", [
            'images' => [$badFile],
        ], ['Accept' => 'application/json'])->assertStatus(422);

        // Upload valid images
        $img1 = UploadedFile::fake()->image('front.jpg', 1200, 800);
        $img2 = UploadedFile::fake()->image('living.png', 1000, 700);

        $upload = $this->post("/api/v1/admin/properties/{$propertyId}/images", [
            'images' => [$img1, $img2],
            'alt_texts' => ['Front Exterior', 'Living Room'],
            'primary_index' => 0,
        ], ['Accept' => 'application/json']);

        $upload->assertStatus(201)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.is_primary', true)
            ->assertJsonPath('data.1.is_primary', false);

        $imageId2 = $upload->json('data.1.id');

        $this->deleteJson("/api/v1/admin/properties/{$propertyId}/images/{$imageId2}")
            ->assertStatus(200);

        $this->assertDatabaseCount('property_images', 1);
    }

    public function test_public_listing_and_detail_endpoints_filter_and_hide_non_published_inventory(): void
    {
        $this->seed(DemoDataSeeder::class);

        // Mark one property sold and one draft
        $soldProp = Property::where('property_code', 'JDS-0002')->firstOrFail();
        $soldProp->update(['status' => Property::STATUS_SOLD]);

        $draftProp = Property::where('property_code', 'JDS-0004')->firstOrFail();
        $draftProp->update(['status' => Property::STATUS_DRAFT]);

        // Public list should return 4 published properties, never sold or draft
        $all = $this->getJson('/api/v1/properties')->assertStatus(200);
        $this->assertSame(4, $all->json('meta.total'));

        // Sold property detail must return 404
        $this->getJson('/api/v1/properties/4-bhk-luxury-valley-view-villa-lonavala-jds-0002')->assertStatus(404);

        // Filter by listing_type=rent
        $rent = $this->getJson('/api/v1/properties?listing_type=rent')->assertStatus(200);
        $this->assertSame(2, $rent->json('meta.total'));

        // Filter by category_group=land
        $land = $this->getJson('/api/v1/properties?category_group=land')->assertStatus(200);
        $this->assertSame(1, $land->json('meta.total'));
        $this->assertSame('JDS-0005', $land->json('data.0.property_code'));

        // Localized detail fetch in Marathi
        $detail = $this->getJson('/api/v1/properties/2-bhk-spacious-flat-gangapur-road-nashik-jds-0001?locale=mr')
            ->assertStatus(200);

        $detail->assertJsonPath('data.title', 'गंगापूर रोड, नाशिक येथे प्रशस्त २ बीएचके फ्लॅट')
            ->assertJsonPath('data.alternate_slugs.en', '2-bhk-spacious-flat-gangapur-road-nashik-jds-0001')
            ->assertJsonPath('data.alternate_slugs.hi', '2-bhk-flat-gangapur-road-nashik-hi-jds-0001');
    }
}

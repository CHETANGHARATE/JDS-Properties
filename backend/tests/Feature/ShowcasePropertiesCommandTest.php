<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\PropertyCategory;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\ShowcasePropertiesSeeder;
use Database\Seeders\TaxonomySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShowcasePropertiesCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_command_refuses_production_without_explicit_confirmation(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);

        $originalEnv = app()->environment();
        app()->detectEnvironment(fn () => 'production');

        try {
            $this->artisan('jds:seed-showcase-properties')
                ->assertExitCode(1);

            $this->assertTrue(app()->isProduction());
            $this->assertDatabaseCount('properties', 0);
        } finally {
            app()->detectEnvironment(fn () => $originalEnv);
        }
    }

    public function test_command_seeds_12_showcase_properties_in_production_and_is_idempotent(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);

        $originalEnv = app()->environment();
        app()->detectEnvironment(fn () => 'production');

        try {
            // First run with --confirm-production
            $this->artisan('jds:seed-showcase-properties', ['--confirm-production' => true])
                ->assertExitCode(0);

            $this->assertTrue(app()->isProduction());
            $this->assertDatabaseCount('properties', 12);
            $this->assertSame(6, Property::query()->published()->featured()->count());
            $this->assertSame(6, Property::query()->published()->where('is_featured', false)->count());

            // Verify API endpoints return 6 featured & 6 distinct latest records with images & 3 locales
            $featuredRes = $this->getJson('/api/v1/featured-properties?limit=6&locale=en')
                ->assertStatus(200);
            $latestRes = $this->getJson('/api/v1/latest-properties?limit=6&locale=en')
                ->assertStatus(200);

            $featuredCodes = collect($featuredRes->json('data'))->pluck('property_code')->all();
            $latestCodes = collect($latestRes->json('data'))->pluck('property_code')->all();

            $this->assertCount(6, $featuredCodes);
            $this->assertCount(6, $latestCodes);
            $this->assertEmpty(array_intersect($featuredCodes, $latestCodes));

            // Check localized titles & image paths on JDS-0001 and JDS-0008 across all 3 languages
            foreach (['en', 'mr', 'hi'] as $loc) {
                $this->getJson("/api/v1/featured-properties?limit=6&locale={$loc}")
                    ->assertStatus(200)
                    ->assertJsonCount(6, 'data');
                $this->getJson("/api/v1/latest-properties?limit=6&locale={$loc}")
                    ->assertStatus(200)
                    ->assertJsonCount(6, 'data');
            }

            $jds1 = Property::where('property_code', 'JDS-0001')->with('images', 'translations')->firstOrFail();
            $this->assertSame('/images/properties/jds-0001.jpg', $jds1->primaryImage->url());
            $this->assertCount(3, $jds1->translations);
            $this->assertCount(3, $jds1->images);

            $jds8 = Property::where('property_code', 'JDS-0008')->with('images', 'translations')->firstOrFail();
            $this->assertSame('/images/properties/jds-0008.jpg', $jds8->primaryImage->url());
            $this->assertCount(3, $jds8->translations);
            $this->assertCount(3, $jds8->images);

            // Second run must be completely idempotent (no duplicate properties, images, or translations)
            $this->artisan('jds:seed-showcase-properties', ['--confirm-production' => true])
                ->assertExitCode(0);

            $this->assertDatabaseCount('properties', 12);
            $this->assertSame(3, $jds1->fresh()->images()->count());
            $this->assertSame(3, $jds1->fresh()->translations()->count());
        } finally {
            app()->detectEnvironment(fn () => $originalEnv);
        }
    }

    public function test_command_preserves_genuine_and_admin_modified_properties(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);

        $admin = User::factory()->create(['is_active' => true]);
        $superAdminRole = Role::where('slug', Role::SUPER_ADMIN)->firstOrFail();
        $admin->roles()->sync([$superAdminRole->id]);

        $category = PropertyCategory::firstOrFail();

        // Create a genuine admin-owned property before seeding showcase properties
        $genuine = Property::create([
            'property_code' => 'JDS-0099',
            'listing_type' => Property::LISTING_SALE,
            'property_category_id' => $category->id,
            'price' => 9500000,
            'price_unit' => 'total',
            'city' => 'Pune',
            'state' => 'Maharashtra',
            'availability_status' => Property::AVAILABILITY_AVAILABLE,
            'status' => Property::STATUS_PUBLISHED,
            'is_featured' => true,
            'published_at' => now(),
            'created_by' => $admin->id,
        ]);
        $genuine->translations()->create([
            'locale' => 'en',
            'title' => 'Genuine Admin Luxury Villa',
            'slug' => 'genuine-admin-luxury-villa-jds-0099',
            'description' => 'Genuine listing created by staff.',
        ]);

        // Pre-create a record using JDS-0001 with created_by set (genuine collision)
        $genuineCollision = Property::create([
            'property_code' => 'JDS-0001',
            'listing_type' => Property::LISTING_SALE,
            'property_category_id' => $category->id,
            'price' => 7770000,
            'price_unit' => 'total',
            'city' => 'Nashik',
            'state' => 'Maharashtra',
            'availability_status' => Property::AVAILABILITY_AVAILABLE,
            'status' => Property::STATUS_PUBLISHED,
            'is_featured' => true,
            'published_at' => now(),
            'created_by' => $admin->id,
        ]);
        $genuineCollision->translations()->create([
            'locale' => 'en',
            'title' => 'Genuine Custom JDS-0001',
            'slug' => 'genuine-custom-jds-0001',
            'description' => 'Must never be overwritten.',
        ]);

        $originalEnv = app()->environment();
        app()->detectEnvironment(fn () => 'production');

        try {
            $this->artisan('jds:seed-showcase-properties', ['--confirm-production' => true])
                ->assertExitCode(0);

            // Genuine records must be untouched
            $this->assertSame('Genuine Admin Luxury Villa', $genuine->fresh()->translate('en')?->title);
            $this->assertSame('Genuine Custom JDS-0001', $genuineCollision->fresh()->translate('en')?->title);
            $this->assertSame(7770000.0, (float) $genuineCollision->fresh()->price);

            // If admin modifies a showcase listing (e.g. JDS-0007 updated_by set) and soft-deletes JDS-0008:
            $jds7 = Property::where('property_code', 'JDS-0007')->firstOrFail();
            $jds7->update(['price' => 15000000, 'updated_by' => $admin->id]);

            $jds8 = Property::where('property_code', 'JDS-0008')->firstOrFail();
            $jds8->delete();

            // Re-run command: both JDS-0007 and soft-deleted JDS-0008 must remain untouched
            $this->artisan('jds:seed-showcase-properties', ['--confirm-production' => true])
                ->assertExitCode(0);

            $this->assertSame(15000000.0, (float) $jds7->fresh()->price);
            $this->assertSoftDeleted('properties', ['property_code' => 'JDS-0008']);
        } finally {
            app()->detectEnvironment(fn () => $originalEnv);
        }
    }
}

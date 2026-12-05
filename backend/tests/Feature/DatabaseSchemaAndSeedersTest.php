<?php

namespace Tests\Feature;

use App\Models\EmailSetting;
use App\Models\Property;
use App\Models\PropertyCategory;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoDataSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseSchemaAndSeedersTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_expected_domain_tables_exist(): void
    {
        $expectedTables = [
            'users',
            'roles',
            'permissions',
            'role_user',
            'permission_role',
            'property_categories',
            'property_category_translations',
            'locations',
            'amenities',
            'amenity_translations',
            'properties',
            'property_translations',
            'property_images',
            'property_amenities',
            'enquiries',
            'enquiry_notes',
            'enquiry_assignments',
            'enquiry_status_histories',
            'contact_messages',
            'website_pages',
            'website_page_translations',
            'website_settings',
            'email_settings',
            'audit_logs',
        ];

        foreach ($expectedTables as $table) {
            $this->assertTrue(Schema::hasTable($table), "Missing expected table: {$table}");
        }
    }

    public function test_core_seeders_populate_roles_taxonomy_and_multilingual_content(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('roles', 5);
        $this->assertDatabaseCount('property_categories', 10);
        $this->assertDatabaseCount('property_category_translations', 30);
        $this->assertDatabaseCount('amenities', 10);
        $this->assertDatabaseCount('amenity_translations', 30);
        $this->assertDatabaseCount('locations', 10);
        $this->assertDatabaseCount('website_pages', 5);
        $this->assertDatabaseCount('website_page_translations', 15);

        $flat = PropertyCategory::where('slug', 'flat')->firstOrFail();
        $this->assertSame('Flat', $flat->translate('en')?->name);
        $this->assertSame('फ्लॅट', $flat->translate('mr')?->name);
        $this->assertSame('फ्लैट', $flat->translate('hi')?->name);
        $this->assertSame('Flat', $flat->translate('fr')?->name); // fallback to EN

        $superAdmin = Role::where('slug', Role::SUPER_ADMIN)->firstOrFail();
        $this->assertGreaterThan(15, $superAdmin->permissions()->count());
    }

    public function test_email_setting_password_is_encrypted_and_hidden(): void
    {
        $this->seed(DatabaseSeeder::class);

        $emailSetting = EmailSetting::firstOrFail();
        $emailSetting->password_encrypted = 'super-secret-smtp-pass';
        $emailSetting->save();

        $raw = $emailSetting->getRawOriginal('password_encrypted');
        $this->assertNotSame('super-secret-smtp-pass', $raw);
        $this->assertSame('super-secret-smtp-pass', Crypt::decryptString($raw));
        $this->assertArrayNotHasKey('password_encrypted', $emailSetting->toArray());
    }

    public function test_create_super_admin_command_provisions_user_with_role(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->artisan('jds:create-super-admin', [
            '--name' => 'JDS Owner',
            '--email' => 'owner@jdsproperties.test',
            '--phone' => '+919999999999',
        ])
            ->expectsQuestion('Enter Super Admin Password (min 10 chars, mixed case, number & symbol)', 'StrongPass#2026')
            ->expectsQuestion('Confirm Super Admin Password', 'StrongPass#2026')
            ->assertExitCode(0);

        $user = User::where('email', 'owner@jdsproperties.test')->firstOrFail();
        $this->assertTrue($user->is_active);
        $this->assertTrue($user->isSuperAdmin());
        $this->assertTrue($user->hasPermission('email_settings.manage'));
    }

    public function test_demo_seeder_creates_sample_properties_in_non_production(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DemoDataSeeder::class);

        $this->assertDatabaseCount('properties', 6);
        $property = Property::where('property_code', 'JDS-0001')->firstOrFail();
        $this->assertSame('2 BHK Spacious Flat on Gangapur Road, Nashik', $property->translate('en')?->title);
        $this->assertSame('गंगापूर रोड, नाशिक येथे प्रशस्त २ बीएचके फ्लॅट', $property->translate('mr')?->title);
        $this->assertSame('गंगापुर रोड, नाशिक में विशाल 2 BHK फ्लैट', $property->translate('hi')?->title);
    }
}

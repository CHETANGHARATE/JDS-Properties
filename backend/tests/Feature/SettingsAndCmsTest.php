<?php

namespace Tests\Feature;

use App\Models\EmailSetting;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SettingsAndCmsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function createSuperAdmin(): User
    {
        $role = Role::where('slug', Role::SUPER_ADMIN)->firstOrFail();
        $user = User::factory()->create(['is_active' => true]);
        $user->roles()->sync([$role->id]);

        return $user->load('roles.permissions');
    }

    public function test_public_settings_expose_only_public_fields_and_no_smtp_secrets(): void
    {
        $res = $this->getJson('/api/v1/settings/public');

        $res->assertStatus(200)
            ->assertJsonPath('data.company_name', 'JDS Properties')
            ->assertJsonPath('data.default_language', 'en')
            ->assertJsonMissing(['password_encrypted'])
            ->assertJsonMissing(['username']);
    }

    public function test_super_admin_can_update_website_settings_and_email_settings_safely(): void
    {
        $superAdmin = $this->createSuperAdmin();
        Sanctum::actingAs($superAdmin);

        $this->putJson('/api/v1/admin/settings', [
            'settings' => [
                'office_address' => 'Nashik, Maharashtra',
                'enabled_languages' => ['en', 'mr', 'hi'],
            ],
        ])->assertStatus(200);

        $this->getJson('/api/v1/settings/public')
            ->assertStatus(200)
            ->assertJsonPath('data.office_address', 'Nashik, Maharashtra');

        // Update SMTP settings with password
        $this->putJson('/api/v1/admin/email-settings', [
            'mailer' => 'smtp',
            'host' => 'smtp.example.test',
            'port' => 587,
            'username' => 'mailer@jdsproperties.test',
            'password' => 'SmtpSecret#99',
            'encryption' => 'tls',
            'from_address' => 'noreply@jdsproperties.test',
            'from_name' => 'JDS Properties',
            'admin_recipients' => ['leads@jdsproperties.test'],
            'send_customer_ack' => true,
            'is_active' => true,
        ])->assertStatus(200)
            ->assertJsonPath('data.has_password', true)
            ->assertJsonMissing(['password_encrypted' => 'SmtpSecret#99'])
            ->assertJsonMissing(['password' => 'SmtpSecret#99']);

        // Updating without password preserves existing encrypted password
        $this->putJson('/api/v1/admin/email-settings', [
            'mailer' => 'smtp',
            'host' => 'smtp.example.test',
            'port' => 465,
            'username' => 'mailer@jdsproperties.test',
            'encryption' => 'ssl',
            'from_address' => 'noreply@jdsproperties.test',
            'from_name' => 'JDS Properties',
            'admin_recipients' => ['leads@jdsproperties.test'],
            'send_customer_ack' => true,
            'is_active' => true,
        ])->assertStatus(200)
            ->assertJsonPath('data.has_password', true)
            ->assertJsonPath('data.port', 465);

        $record = EmailSetting::firstOrFail();
        $this->assertSame('SmtpSecret#99', $record->password_encrypted);
    }

    public function test_content_manager_can_update_cms_page_and_public_endpoint_returns_localized_content(): void
    {
        $role = Role::where('slug', Role::CONTENT_MANAGER)->firstOrFail();
        $cm = User::factory()->create(['is_active' => true]);
        $cm->roles()->sync([$role->id]);

        Sanctum::actingAs($cm);

        $this->putJson('/api/v1/admin/pages/about_us', [
            'translations' => [
                'en' => [
                    'title' => 'About JDS Properties',
                    'content_json' => ['intro_title' => 'Updated Intro'],
                    'seo_title' => 'About JDS Properties | Maharashtra',
                    'seo_description' => 'Updated SEO description',
                ],
                'mr' => [
                    'title' => 'आमच्याबद्दल — जेडीएस प्रॉपर्टीज',
                    'content_json' => ['intro_title' => 'अद्ययावत परिचय'],
                ],
            ],
        ])->assertStatus(200);

        $this->getJson('/api/v1/pages/about_us?locale=mr')
            ->assertStatus(200)
            ->assertJsonPath('data.title', 'आमच्याबद्दल — जेडीएस प्रॉपर्टीज')
            ->assertJsonPath('data.content.intro_title', 'अद्ययावत परिचय');
    }
}

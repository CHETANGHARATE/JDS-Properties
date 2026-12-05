<?php

namespace Tests\Feature;

use App\Mail\ContactMessageNotificationMail;
use App\Mail\CustomerAcknowledgementMail;
use App\Mail\EnquiryAdminNotificationMail;
use App\Mail\EnquiryAssignedMail;
use App\Mail\FollowUpReminderMail;
use App\Models\EmailSetting;
use App\Models\Enquiry;
use App\Models\Property;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EnquiryCrmAndEmailTest extends TestCase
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

    public function test_visitor_can_submit_property_enquiry_and_triggers_admin_and_customer_emails(): void
    {
        Mail::fake();
        $this->seed(DemoDataSeeder::class);

        EmailSetting::firstOrFail()->update([
            'admin_recipients' => ['leads@jdsproperties.test'],
            'send_customer_ack' => true,
            'is_active' => false,
        ]);

        $property = Property::where('property_code', 'JDS-0001')->firstOrFail();

        $res = $this->postJson('/api/v1/enquiries', [
            'full_name' => 'Aarav Kulkarni',
            'mobile_number' => '+919822001122',
            'email' => 'aarav@example.test',
            'enquiry_type' => Enquiry::TYPE_SITE_VISIT,
            'property_id' => $property->id,
            'preferred_contact_method' => 'whatsapp',
            'message' => 'Would like to schedule a site visit this Saturday.',
            'source_page' => '/mr/property/2-bhk-flat-gangapur-road-nashik-mr-jds-0001',
            'preferred_language' => 'mr',
        ]);

        $res->assertStatus(201)
            ->assertJsonPath('success', true);

        $ref = $res->json('data.reference_number');
        $this->assertStringStartsWith('ENQ-', $ref);

        $this->assertDatabaseHas('enquiries', [
            'reference_number' => $ref,
            'property_id' => $property->id,
            'property_code_snapshot' => 'JDS-0001',
            'preferred_language' => 'mr',
            'status' => Enquiry::STATUS_NEW,
        ]);

        Mail::assertSent(EnquiryAdminNotificationMail::class, fn ($mail) => $mail->hasTo('leads@jdsproperties.test'));
        Mail::assertSent(CustomerAcknowledgementMail::class, fn ($mail) => $mail->hasTo('aarav@example.test'));
    }

    public function test_honeypot_blocks_spam_submissions(): void
    {
        $this->postJson('/api/v1/enquiries', [
            'website' => 'https://spam-bot.invalid',
            'full_name' => 'Bot',
            'mobile_number' => '9999999999',
            'enquiry_type' => Enquiry::TYPE_GENERAL,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['website']);
    }

    public function test_sell_property_enquiry_saves_without_publishing_property(): void
    {
        Mail::fake();
        Storage::fake('public');

        $initialPropertyCount = Property::count();
        $photo = UploadedFile::fake()->image('plot.jpg', 800, 600);

        $res = $this->post('/api/v1/sell-property-enquiries', [
            'full_name' => 'Sneha Deshmukh',
            'mobile_number' => '+919811223344',
            'email' => 'sneha@example.test',
            'property_category_input' => 'NA Plot',
            'preferred_location' => 'Nashik',
            'property_area_input' => '3000 sq.ft',
            'expected_price' => 3500000,
            'message' => 'Corner plot near highway.',
            'image' => $photo,
            'preferred_language' => 'en',
        ], ['Accept' => 'application/json']);

        $res->assertStatus(201);
        $this->assertSame($initialPropertyCount, Property::count());

        $enquiry = Enquiry::where('full_name', 'Sneha Deshmukh')->firstOrFail();
        $this->assertSame(Enquiry::TYPE_SELL, $enquiry->enquiry_type);
        $this->assertNotNull($enquiry->attachment_path);
    }

    public function test_contact_message_stores_and_queues_notification(): void
    {
        Mail::fake();

        EmailSetting::firstOrFail()->update([
            'admin_recipients' => ['info@jdsproperties.test'],
        ]);

        $res = $this->postJson('/api/v1/contact', [
            'full_name' => 'Rohan Patil',
            'mobile_number' => '9876543210',
            'email' => 'rohan@example.test',
            'subject' => 'Commercial investment query',
            'message' => 'Looking for commercial office options in Pune.',
            'preferred_language' => 'hi',
        ]);

        $res->assertStatus(201);
        $this->assertDatabaseHas('contact_messages', ['full_name' => 'Rohan Patil', 'preferred_language' => 'hi']);
        Mail::assertSent(ContactMessageNotificationMail::class);
    }

    public function test_enquiry_crm_permissions_notes_assignment_csv_and_dashboard(): void
    {
        Mail::fake();
        $this->seed(DemoDataSeeder::class);

        // Public visitor and Property Manager cannot view enquiries
        $this->getJson('/api/v1/admin/enquiries')->assertStatus(401);

        $pm = $this->createUserWithRole(Role::PROPERTY_MANAGER);
        Sanctum::actingAs($pm);
        $this->getJson('/api/v1/admin/enquiries')->assertStatus(403);

        // Enquiry Manager can view, update status, add internal notes, export CSV, but cannot assign
        $em = $this->createUserWithRole(Role::ENQUIRY_MANAGER);
        $enquiry = Enquiry::firstOrFail();

        Sanctum::actingAs($em);
        $this->getJson('/api/v1/admin/enquiries')->assertStatus(200);

        $this->putJson("/api/v1/admin/enquiries/{$enquiry->id}", [
            'status' => Enquiry::STATUS_CONTACTED,
            'follow_up_at' => now()->addDay()->toDateTimeString(),
            'comment' => 'Spoke with customer on phone.',
        ])->assertStatus(200)
            ->assertJsonPath('data.status', Enquiry::STATUS_CONTACTED);

        $this->postJson("/api/v1/admin/enquiries/{$enquiry->id}/notes", [
            'note' => 'Customer prefers East-facing options only.',
        ])->assertStatus(201);

        // Enquiry Manager lacks enquiries.assign permission
        $this->postJson("/api/v1/admin/enquiries/{$enquiry->id}/assign", [
            'assigned_to' => $em->id,
        ])->assertStatus(403);

        // CSV Export
        $this->get('/api/v1/admin/enquiries/export')->assertStatus(200)
            ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

        // Admin assigns enquiry -> triggers assignment email
        $admin = $this->createUserWithRole(Role::ADMIN);
        Sanctum::actingAs($admin);
        $this->postJson("/api/v1/admin/enquiries/{$enquiry->id}/assign", [
            'assigned_to' => $em->id,
            'note' => 'Please arrange site visit.',
        ])->assertStatus(200)
            ->assertJsonPath('data.assignee.id', $em->id);

        Mail::assertSent(EnquiryAssignedMail::class, fn ($mail) => $mail->hasTo($em->email));

        // Dashboard reflects real counts
        $dashboard = $this->getJson('/api/v1/admin/dashboard')->assertStatus(200);
        $this->assertSame(6, $dashboard->json('data.stats.total_properties'));
        $this->assertSame(1, $dashboard->json('data.stats.total_enquiries'));
        $this->assertCount(6, $dashboard->json('data.monthly_enquiry_chart'));

        // Follow-up command sends reminder for due follow-up
        $enquiry->update(['follow_up_at' => now()->subHour()]);
        $this->artisan('jds:send-followup-reminders')->assertExitCode(0);
        Mail::assertSent(FollowUpReminderMail::class, fn ($mail) => $mail->hasTo($em->email));
    }
}

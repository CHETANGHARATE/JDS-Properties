<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number', 40)->unique(); // ENQ-YYYYMM-XXXX
            $table->string('enquiry_type', 50)->index();
            $table->foreignId('property_id')->nullable()->constrained('properties')->nullOnDelete();
            $table->string('property_code_snapshot', 30)->nullable();
            $table->string('property_title_snapshot', 255)->nullable();
            $table->string('property_url_snapshot', 500)->nullable();

            $table->string('full_name', 150);
            $table->string('mobile_number', 30)->index();
            $table->string('email', 150)->nullable()->index();
            $table->string('preferred_contact_method', 30)->nullable(); // call | whatsapp | email
            $table->string('preferred_location', 180)->nullable();
            $table->decimal('budget_min', 15, 2)->nullable();
            $table->decimal('budget_max', 15, 2)->nullable();
            $table->decimal('expected_price', 15, 2)->nullable();
            $table->string('property_category_input', 120)->nullable();
            $table->string('property_area_input', 120)->nullable();
            $table->text('message')->nullable();
            $table->string('attachment_path', 500)->nullable();

            $table->string('source_page', 255)->nullable()->index();
            $table->string('preferred_language', 5)->default('en')->index();
            $table->string('status', 40)->default('new')->index();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('follow_up_at')->nullable()->index();

            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'created_at'], 'enq_status_created_idx');
            $table->index(['assigned_to', 'status'], 'enq_assigned_status_idx');
        });

        Schema::create('enquiry_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enquiry_id')->constrained('enquiries')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->text('note');
            $table->timestamps();
        });

        Schema::create('enquiry_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enquiry_id')->constrained('enquiries')->cascadeOnDelete();
            $table->foreignId('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('assigned_to')->constrained('users')->cascadeOnDelete();
            $table->text('note')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('enquiry_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enquiry_id')->constrained('enquiries')->cascadeOnDelete();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('from_status', 40)->nullable();
            $table->string('to_status', 40);
            $table->text('comment')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number', 40)->unique();
            $table->string('full_name', 150);
            $table->string('mobile_number', 30)->index();
            $table->string('email', 150)->nullable();
            $table->string('subject', 200)->nullable();
            $table->text('message');
            $table->string('preferred_language', 5)->default('en');
            $table->string('source_page', 255)->nullable();
            $table->string('status', 30)->default('new')->index();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_messages');
        Schema::dropIfExists('enquiry_status_histories');
        Schema::dropIfExists('enquiry_assignments');
        Schema::dropIfExists('enquiry_notes');
        Schema::dropIfExists('enquiries');
    }
};

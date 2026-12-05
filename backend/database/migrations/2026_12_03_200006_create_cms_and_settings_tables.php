<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_pages', function (Blueprint $table) {
            $table->id();
            $table->string('page_key', 80)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('website_page_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_page_id')->constrained('website_pages')->cascadeOnDelete();
            $table->string('locale', 5);
            $table->string('title', 255);
            $table->json('content_json')->nullable();
            $table->string('seo_title', 255)->nullable();
            $table->string('seo_description', 500)->nullable();
            $table->timestamps();

            $table->unique(['website_page_id', 'locale'], 'wpt_page_locale_unique');
        });

        Schema::create('website_settings', function (Blueprint $table) {
            $table->id();
            $table->string('setting_key', 100)->unique();
            $table->string('setting_group', 50)->default('general')->index();
            $table->text('value')->nullable();
            $table->boolean('is_public')->default(true)->index();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('email_settings', function (Blueprint $table) {
            $table->id();
            $table->string('mailer', 30)->default('smtp');
            $table->string('host', 255)->nullable();
            $table->unsignedInteger('port')->default(587);
            $table->string('username', 255)->nullable();
            $table->text('password_encrypted')->nullable();
            $table->string('encryption', 20)->nullable()->default('tls');
            $table->string('from_address', 255)->nullable();
            $table->string('from_name', 150)->nullable();
            $table->json('admin_recipients')->nullable();
            $table->boolean('send_customer_ack')->default(false);
            $table->boolean('is_active')->default(false);
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 120)->index();
            $table->string('entity_type', 100)->nullable()->index();
            $table->unsignedBigInteger('entity_id')->nullable()->index();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('email_settings');
        Schema::dropIfExists('website_settings');
        Schema::dropIfExists('website_page_translations');
        Schema::dropIfExists('website_pages');
    }
};

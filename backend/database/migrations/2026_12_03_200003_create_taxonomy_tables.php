<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('property_categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 100)->unique();
            $table->string('category_group', 30)->index(); // residential | commercial | land
            $table->string('icon', 60)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('property_category_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_category_id')->constrained('property_categories')->cascadeOnDelete();
            $table->string('locale', 5);
            $table->string('name', 120);
            $table->string('slug', 120);
            $table->text('description')->nullable();
            $table->timestamps();

            $table->unique(['property_category_id', 'locale'], 'pct_category_locale_unique');
            $table->unique(['locale', 'slug'], 'pct_locale_slug_unique');
        });

        Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('area_locality', 150)->nullable();
            $table->string('city', 120)->index();
            $table->string('district', 120)->nullable()->index();
            $table->string('state', 120)->default('Maharashtra');
            $table->string('pin_code', 15)->nullable();
            $table->string('slug', 160)->unique();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('amenities', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 100)->unique();
            $table->string('icon', 60)->nullable();
            $table->string('category_group', 30)->default('general')->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('amenity_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('amenity_id')->constrained('amenities')->cascadeOnDelete();
            $table->string('locale', 5);
            $table->string('name', 120);
            $table->timestamps();

            $table->unique(['amenity_id', 'locale'], 'at_amenity_locale_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('amenity_translations');
        Schema::dropIfExists('amenities');
        Schema::dropIfExists('locations');
        Schema::dropIfExists('property_category_translations');
        Schema::dropIfExists('property_categories');
    }
};

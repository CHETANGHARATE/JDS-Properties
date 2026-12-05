<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('property_code', 30)->unique(); // e.g. JDS-0001
            $table->string('listing_type', 20)->index(); // sale | rent
            $table->foreignId('property_category_id')->constrained('property_categories')->restrictOnDelete();
            $table->string('property_subcategory', 100)->nullable();
            $table->foreignId('location_id')->nullable()->constrained('locations')->nullOnDelete();

            $table->decimal('price', 15, 2)->nullable()->index();
            $table->string('price_unit', 30)->nullable(); // total | per_month | per_acre | per_sq_ft
            $table->boolean('is_price_negotiable')->default(false);

            // Location Details
            $table->string('address', 255)->nullable();
            $table->string('area_locality', 150)->nullable();
            $table->string('city', 120)->nullable()->index();
            $table->string('district', 120)->nullable()->index();
            $table->string('state', 120)->default('Maharashtra');
            $table->string('pin_code', 15)->nullable();
            $table->string('google_maps_url', 500)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();

            // Built Property Specifications
            $table->decimal('property_area', 12, 2)->nullable();
            $table->string('property_area_unit', 30)->nullable(); // sq_ft | sq_m
            $table->unsignedTinyInteger('bedrooms')->nullable();
            $table->unsignedTinyInteger('bathrooms')->nullable();
            $table->unsignedTinyInteger('balconies')->nullable();
            $table->string('furnishing_status', 30)->nullable(); // unfurnished | semi_furnished | fully_furnished
            $table->string('floor_number', 20)->nullable();
            $table->unsignedSmallInteger('total_floors')->nullable();
            $table->string('facing', 30)->nullable();
            $table->string('parking', 60)->nullable();

            // Land Specifications
            $table->decimal('land_area', 12, 2)->nullable();
            $table->string('land_area_unit', 30)->nullable(); // sq_ft | guntha | acre | hectare
            $table->string('road_access', 150)->nullable();
            $table->string('land_type', 100)->nullable();
            $table->string('water_availability', 100)->nullable();
            $table->string('electricity_availability', 100)->nullable();
            $table->text('land_documents_info')->nullable();

            // Management & Workflow
            $table->string('availability_status', 30)->default('available')->index(); // available | immediate | under_offer
            $table->string('status', 30)->default('draft')->index(); // draft | published | unpublished | sold | rented
            $table->boolean('is_featured')->default(false)->index();
            $table->string('video_url', 500)->nullable();
            $table->timestamp('published_at')->nullable()->index();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'listing_type', 'property_category_id'], 'prop_status_type_cat_idx');
            $table->index(['status', 'is_featured', 'published_at'], 'prop_status_feat_pub_idx');
            $table->index(['city', 'status'], 'prop_city_status_idx');
        });

        Schema::create('property_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->string('locale', 5);
            $table->string('title', 255);
            $table->string('slug', 280);
            $table->longText('description')->nullable();
            $table->string('seo_title', 255)->nullable();
            $table->string('seo_description', 500)->nullable();
            $table->timestamps();

            $table->unique(['property_id', 'locale'], 'pt_property_locale_unique');
            $table->unique(['locale', 'slug'], 'pt_locale_slug_unique');
        });

        Schema::create('property_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->string('disk', 30)->default('public');
            $table->string('path', 500);
            $table->string('thumbnail_path', 500)->nullable();
            $table->string('alt_text', 255)->nullable();
            $table->boolean('is_primary')->default(false)->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('property_amenities', function (Blueprint $table) {
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->foreignId('amenity_id')->constrained('amenities')->cascadeOnDelete();
            $table->primary(['property_id', 'amenity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('property_amenities');
        Schema::dropIfExists('property_images');
        Schema::dropIfExists('property_translations');
        Schema::dropIfExists('properties');
    }
};

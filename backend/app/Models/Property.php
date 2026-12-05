<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Property extends Model
{
    use HasFactory, SoftDeletes;

    public const LISTING_SALE = 'sale';
    public const LISTING_RENT = 'rent';

    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISHED = 'published';
    public const STATUS_UNPUBLISHED = 'unpublished';
    public const STATUS_SOLD = 'sold';
    public const STATUS_RENTED = 'rented';

    public const AVAILABILITY_AVAILABLE = 'available';
    public const AVAILABILITY_IMMEDIATE = 'immediate';
    public const AVAILABILITY_UNDER_OFFER = 'under_offer';

    protected $fillable = [
        'property_code',
        'listing_type',
        'property_category_id',
        'property_subcategory',
        'location_id',
        'price',
        'price_unit',
        'is_price_negotiable',
        'address',
        'area_locality',
        'city',
        'district',
        'state',
        'pin_code',
        'google_maps_url',
        'latitude',
        'longitude',
        'property_area',
        'property_area_unit',
        'bedrooms',
        'bathrooms',
        'balconies',
        'furnishing_status',
        'floor_number',
        'total_floors',
        'facing',
        'parking',
        'land_area',
        'land_area_unit',
        'road_access',
        'land_type',
        'water_availability',
        'electricity_availability',
        'land_documents_info',
        'availability_status',
        'status',
        'is_featured',
        'video_url',
        'published_at',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_price_negotiable' => 'boolean',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'property_area' => 'decimal:2',
            'land_area' => 'decimal:2',
            'bedrooms' => 'integer',
            'bathrooms' => 'integer',
            'balconies' => 'integer',
            'total_floors' => 'integer',
            'is_featured' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(PropertyCategory::class, 'property_category_id');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function translations(): HasMany
    {
        return $this->hasMany(PropertyTranslation::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(PropertyImage::class)->orderByDesc('is_primary')->orderBy('sort_order');
    }

    public function primaryImage(): HasOne
    {
        return $this->hasOne(PropertyImage::class)->orderByDesc('is_primary')->orderBy('sort_order');
    }

    public function amenities(): BelongsToMany
    {
        return $this->belongsToMany(Amenity::class, 'property_amenities');
    }

    public function enquiries(): HasMany
    {
        return $this->hasMany(Enquiry::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    public function translate(string $locale = 'en'): ?PropertyTranslation
    {
        $this->loadMissing('translations');

        return $this->translations->firstWhere('locale', $locale)
            ?? $this->translations->firstWhere('locale', 'en')
            ?? $this->translations->first();
    }
}

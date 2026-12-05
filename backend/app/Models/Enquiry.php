<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Enquiry extends Model
{
    use HasFactory, SoftDeletes;

    public const TYPE_BUY = 'buy_property';
    public const TYPE_SELL = 'sell_property';
    public const TYPE_RENT = 'rent_property';
    public const TYPE_AGRI_LAND = 'agricultural_land';
    public const TYPE_NA_PLOT = 'na_plot';
    public const TYPE_FARMHOUSE_PLOT = 'farmhouse_plot';
    public const TYPE_VILLA_BUNGALOW = 'villa_bungalow';
    public const TYPE_COMMERCIAL = 'commercial_property';
    public const TYPE_GENERAL = 'general_enquiry';
    public const TYPE_SITE_VISIT = 'site_visit_request';

    public const STATUS_NEW = 'new';
    public const STATUS_ASSIGNED = 'assigned';
    public const STATUS_CONTACTED = 'contacted';
    public const STATUS_FOLLOW_UP = 'follow_up_required';
    public const STATUS_SITE_VISIT = 'site_visit_scheduled';
    public const STATUS_NEGOTIATION = 'negotiation';
    public const STATUS_CONVERTED = 'converted';
    public const STATUS_CLOSED = 'closed';
    public const STATUS_NOT_INTERESTED = 'not_interested';

    public const STATUSES = [
        self::STATUS_NEW,
        self::STATUS_ASSIGNED,
        self::STATUS_CONTACTED,
        self::STATUS_FOLLOW_UP,
        self::STATUS_SITE_VISIT,
        self::STATUS_NEGOTIATION,
        self::STATUS_CONVERTED,
        self::STATUS_CLOSED,
        self::STATUS_NOT_INTERESTED,
    ];

    public const TYPES = [
        self::TYPE_BUY,
        self::TYPE_SELL,
        self::TYPE_RENT,
        self::TYPE_AGRI_LAND,
        self::TYPE_NA_PLOT,
        self::TYPE_FARMHOUSE_PLOT,
        self::TYPE_VILLA_BUNGALOW,
        self::TYPE_COMMERCIAL,
        self::TYPE_GENERAL,
        self::TYPE_SITE_VISIT,
    ];

    protected $fillable = [
        'reference_number',
        'enquiry_type',
        'property_id',
        'property_code_snapshot',
        'property_title_snapshot',
        'property_url_snapshot',
        'full_name',
        'mobile_number',
        'email',
        'preferred_contact_method',
        'preferred_location',
        'budget_min',
        'budget_max',
        'expected_price',
        'property_category_input',
        'property_area_input',
        'message',
        'attachment_path',
        'source_page',
        'preferred_language',
        'status',
        'assigned_to',
        'follow_up_at',
        'ip_address',
        'user_agent',
    ];

    protected function casts(): array
    {
        return [
            'budget_min' => 'decimal:2',
            'budget_max' => 'decimal:2',
            'expected_price' => 'decimal:2',
            'follow_up_at' => 'datetime',
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function notes(): HasMany
    {
        return $this->hasMany(EnquiryNote::class)->latest();
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(EnquiryAssignment::class)->latest('created_at');
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(EnquiryStatusHistory::class)->latest('created_at');
    }
}

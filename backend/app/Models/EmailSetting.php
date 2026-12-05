<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmailSetting extends Model
{
    protected $fillable = [
        'mailer',
        'host',
        'port',
        'username',
        'password_encrypted',
        'encryption',
        'from_address',
        'from_name',
        'admin_recipients',
        'send_customer_ack',
        'is_active',
        'updated_by',
    ];

    protected $hidden = [
        'password_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'port' => 'integer',
            'password_encrypted' => 'encrypted',
            'admin_recipients' => 'array',
            'send_customer_ack' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}

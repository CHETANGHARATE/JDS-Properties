<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class PropertyImage extends Model
{
    use HasFactory;

    protected $fillable = [
        'property_id',
        'disk',
        'path',
        'thumbnail_path',
        'alt_text',
        'is_primary',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_primary' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function url(): string
    {
        if ($this->isDirectAssetPath($this->path)) {
            return $this->path;
        }

        return Storage::disk($this->disk ?: 'public')->url($this->path);
    }

    public function thumbnailUrl(): string
    {
        $target = $this->thumbnail_path ?: $this->path;

        if ($this->isDirectAssetPath($target)) {
            return $target;
        }

        return Storage::disk($this->disk ?: 'public')->url($target);
    }

    private function isDirectAssetPath(?string $path): bool
    {
        if (! $path) {
            return false;
        }

        return $this->disk === 'static'
            || str_starts_with($path, '/images/')
            || str_starts_with($path, 'http://')
            || str_starts_with($path, 'https://');
    }
}

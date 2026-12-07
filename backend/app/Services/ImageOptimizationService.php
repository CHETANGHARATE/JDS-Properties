<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Format;
use Intervention\Image\ImageManager;

class ImageOptimizationService
{
    private function diskName(): string
    {
        $configured = config('filesystems.default', 'public');

        return $configured === 'local' ? 'public' : $configured;
    }

    /**
     * Optimizes an uploaded property image into full (max 1600px) and thumbnail (600x420) WebP assets.
     *
     * @return array{disk: string, path: string, thumbnail_path: string}
     */
    public function storePropertyImage(UploadedFile $file, string $propertyCode): array
    {
        $diskName = $this->diskName();
        $disk = Storage::disk($diskName);
        $folder = 'properties/' . strtolower($propertyCode);
        $baseName = Str::uuid()->toString();

        try {
            $manager = ImageManager::usingDriver(Driver::class);
            $image = $manager->decodePath($file->getRealPath())->orient();

            $fullEncoded = (clone $image)
                ->scaleDown(width: 1600)
                ->encodeUsingFormat(Format::WEBP, quality: 82);

            $thumbEncoded = (clone $image)
                ->coverDown(600, 420)
                ->encodeUsingFormat(Format::WEBP, quality: 78);

            $fullPath = "{$folder}/{$baseName}.webp";
            $thumbPath = "{$folder}/{$baseName}_thumb.webp";

            $disk->put($fullPath, $fullEncoded->toString());
            $disk->put($thumbPath, $thumbEncoded->toString());

            return [
                'disk' => $diskName,
                'path' => $fullPath,
                'thumbnail_path' => $thumbPath,
            ];
        } catch (\Throwable) {
            // Safe fallback if GD WebP support is unavailable on a specific host
            $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
            $rawPath = $file->storeAs($folder, "{$baseName}.{$ext}", $diskName);

            return [
                'disk' => $diskName,
                'path' => $rawPath,
                'thumbnail_path' => $rawPath,
            ];
        }
    }

    public function deleteStoredFiles(?string $diskName, ?string $path, ?string $thumbnailPath = null): void
    {
        if (
            $diskName === 'static'
            || str_starts_with((string) $path, '/images/')
            || str_starts_with((string) $thumbnailPath, '/images/')
        ) {
            return;
        }

        $disk = Storage::disk($diskName ?: $this->diskName());

        if ($path && $disk->exists($path)) {
            $disk->delete($path);
        }

        if ($thumbnailPath && $thumbnailPath !== $path && $disk->exists($thumbnailPath)) {
            $disk->delete($thumbnailPath);
        }
    }
}

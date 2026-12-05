<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\WebsitePage */
class WebsitePageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $locale = app()->getLocale();
        $trans = $this->translate($locale);

        return [
            'id' => $this->id,
            'page_key' => $this->page_key,
            'is_active' => $this->is_active,
            'locale' => $locale,
            'title' => $trans?->title ?? '',
            'content' => $trans?->content_json ?? [],
            'seo_title' => $trans?->seo_title ?? $trans?->title ?? '',
            'seo_description' => $trans?->seo_description ?? '',
            'translations' => $this->when($request->is('api/v1/admin/*'), function () {
                $this->loadMissing('translations');

                return $this->translations->mapWithKeys(fn ($row) => [
                    $row->locale => [
                        'title' => $row->title,
                        'content_json' => $row->content_json ?? [],
                        'seo_title' => $row->seo_title,
                        'seo_description' => $row->seo_description,
                    ],
                ]);
            }),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}

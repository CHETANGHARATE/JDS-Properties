"use client";

import { useState } from "react";
import type { PropertyImageItem } from "@/types";

interface PropertyGalleryProps {
  images: PropertyImageItem[];
  title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const gallery =
    images.length > 0
      ? images
      : [
          {
            id: 0,
            url: "/images/about-estate.jpg",
            thumbnail_url: "/images/about-estate.jpg",
            alt_text: title,
            is_primary: true,
            sort_order: 1,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const current = gallery[activeIndex] ?? gallery[0];

  return (
    <div className="space-y-3">
      <div className="aspect-[16/10] w-full rounded-lg overflow-hidden border border-border-subtle bg-surface-grey">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={current.url}
          src={current.url}
          alt={current.alt_text || title}
          className="w-full h-full object-cover transition-opacity duration-300"
        />
      </div>

      {gallery.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
          {gallery.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-[4/3] rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                idx === activeIndex
                  ? "border-luxury-gold shadow-sm"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.thumbnail_url || img.url}
                alt={img.alt_text || title}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

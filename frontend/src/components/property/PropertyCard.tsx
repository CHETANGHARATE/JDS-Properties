import Link from "next/link";
import { ArrowRight, Bath, BedDouble, MapPin, Maximize2 } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import { resolvePropertyCardImage } from "@/lib/property-media";
import type { Locale, PropertyItem } from "@/types";

interface PropertyCardProps {
  property: PropertyItem;
  locale: Locale;
  dict: Dictionary;
}

export function PropertyCard({ property, locale, dict }: PropertyCardProps) {
  const imageUrl = resolvePropertyCardImage(property);

  const locationText = [property.area_locality, property.city, property.state]
    .filter(Boolean)
    .join(", ");

  const areaValue = property.property_area ?? property.land_area;
  const areaUnit = property.property_area_unit ?? property.land_area_unit;

  return (
    <article className="group bg-white rounded-lg border border-border-subtle overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-luxury-gold transition-all duration-300 flex flex-col">
      <Link
        href={`/${locale}/property/${property.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-surface-grey block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={property.primary_image?.alt_text || property.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />

        <div
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-navy-secondary/55 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-wide bg-navy-primary text-white shadow-xs">
            {property.listing_type === "rent" ? dict.property.forRent : dict.property.forSale}
          </span>
          {property.is_featured && (
            <span className="px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-wide bg-luxury-gold text-navy-secondary shadow-xs">
              {dict.property.featured}
            </span>
          )}
        </div>

        <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded bg-white text-navy-primary text-[11px] font-bold tracking-wide shadow-xs border border-border-subtle">
          {property.property_code}
        </span>

        {property.category?.name && (
          <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded bg-navy-secondary/95 text-white text-[11px] font-medium shadow-xs">
            {property.category.name}
          </span>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="inline-flex items-center px-2.5 py-1 rounded bg-surface-grey border-l-3 border-luxury-gold text-base font-bold text-navy-primary">
            {property.price_formatted}
          </div>
          <Link href={`/${locale}/property/${property.slug}`} className="block">
            <h3 className="font-serif text-xl font-bold text-navy-primary group-hover:text-navy-hover line-clamp-2 leading-snug transition-colors">
              {property.title}
            </h3>
          </Link>
          {locationText && (
            <p className="flex items-center gap-1.5 text-xs text-ink-muted">
              <MapPin className="w-3.5 h-3.5 text-luxury-gold shrink-0" />
              <span className="truncate">{locationText}</span>
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-2 text-xs text-ink-muted">
          <div className="flex items-center gap-3 flex-wrap">
            {property.bedrooms !== null && property.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-navy-primary" />
                <span>{property.bedrooms} BHK</span>
              </span>
            )}
            {property.bathrooms !== null && property.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <Bath className="w-3.5 h-3.5 text-navy-primary" />
                <span>{property.bathrooms}</span>
              </span>
            )}
            {areaValue !== null && (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-navy-primary" />
                <span>
                  {areaValue} {areaUnit?.replace("_", " ")}
                </span>
              </span>
            )}
          </div>

          <Link
            href={`/${locale}/property/${property.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-navy-primary hover:text-luxury-gold shrink-0 transition-colors group/link"
          >
            <span>{dict.property.viewDetails}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

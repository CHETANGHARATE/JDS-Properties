import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, ExternalLink, MapPin } from "lucide-react";
import { getDictionary, resolveLocale } from "@/i18n/config";
import { getPropertyBySlug, getPublicSettings } from "@/lib/server-api";
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, getSiteUrl } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { PropertyDetailActions } from "@/components/property/PropertyDetailActions";
import { PropertyCard } from "@/components/property/PropertyCard";
import { resolvePropertyCardImage, resolvePropertyGalleryImages } from "@/lib/property-media";
import type { Locale } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const res = await getPropertyBySlug(slug, locale);

  if (!res) {
    return { title: "Property Not Found | JDS Properties" };
  }

  const { property } = res;
  return buildLocalizedMetadata({
    locale,
    pathWithoutLocale: `/property/${property.slug}`,
    title: property.seo_title || `${property.title} | JDS Properties`,
    description: property.seo_description || property.description,
    alternateSlugs: property.alternate_slugs,
    ogImage: resolvePropertyCardImage(property),
  });
}

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  const [res, settings] = await Promise.all([
    getPropertyBySlug(slug, locale),
    getPublicSettings(locale),
  ]);

  if (!res) {
    notFound();
  }

  const { property, similar } = res;
  const base = getSiteUrl();
  const propertyUrl = `${base}/${locale}/property/${property.slug}`;
  const locationParts = [
    property.address,
    property.area_locality,
    property.city,
    property.district,
    property.state,
    property.pin_code,
  ]
    .filter(Boolean)
    .join(", ");

  const specRows = [
    { label: dict.property.propertyId, value: property.property_code },
    { label: dict.search.category, value: property.category?.name },
    {
      label: dict.property.area,
      value: property.property_area
        ? `${property.property_area} ${property.property_area_unit?.replace("_", " ")}`
        : null,
    },
    { label: dict.property.bedrooms, value: property.bedrooms },
    { label: dict.property.bathrooms, value: property.bathrooms },
    { label: dict.property.balconies, value: property.balconies },
    {
      label: dict.property.furnishing,
      value: property.furnishing_status?.replace("_", " "),
    },
    {
      label: dict.property.floor,
      value: property.floor_number
        ? property.total_floors
          ? `${property.floor_number} / ${property.total_floors}`
          : property.floor_number
        : null,
    },
    { label: dict.property.facing, value: property.facing },
    { label: dict.property.parking, value: property.parking },
    { label: dict.property.availability, value: property.availability_status?.replace("_", " ") },
  ].filter((row) => row.value !== null && row.value !== undefined && row.value !== "");

  const landRows = [
    {
      label: dict.property.landArea,
      value: property.land_area
        ? `${property.land_area} ${property.land_area_unit?.replace("_", " ")}`
        : null,
    },
    { label: dict.property.landType, value: property.land_type },
    { label: dict.property.roadAccess, value: property.road_access },
    { label: dict.property.water, value: property.water_availability },
    { label: dict.property.electricity, value: property.electricity_availability },
    { label: dict.property.documents, value: property.land_documents_info },
  ].filter((row) => row.value !== null && row.value !== undefined && row.value !== "");

  const listHref =
    property.listing_type === "rent"
      ? `/${locale}/rent-property`
      : property.category?.category_group === "land"
      ? `/${locale}/land-and-plots`
      : `/${locale}/buy-property`;

  const offerJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: property.title,
    description: property.description,
    url: propertyUrl,
    sku: property.property_code,
    availability: "https://schema.org/InStock",
    ...(property.price !== null
      ? {
          price: property.price,
          priceCurrency: "INR",
        }
      : {}),
  };

  return (
    <div className="bg-surface-grey min-h-screen py-8">
      <JsonLd data={offerJsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.nav.home, url: `${base}/${locale}` },
          {
            name: property.listing_type === "rent" ? dict.nav.rent : dict.nav.buy,
            url: `${base}${listHref}`,
          },
          { name: property.title, url: propertyUrl },
        ])}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Breadcrumbs
          items={[
            { label: dict.nav.home, href: `/${locale}` },
            {
              label: property.listing_type === "rent" ? dict.nav.rent : dict.nav.buy,
              href: listHref,
            },
            { label: property.property_code },
          ]}
        />

        {/* Top Summary Header */}
        <div className="bg-white rounded-lg border border-border-subtle p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-navy-primary text-white">
                {property.property_code}
              </span>
              <span className="px-2.5 py-1 rounded text-xs font-semibold bg-luxury-gold text-navy-secondary uppercase">
                {property.listing_type === "rent" ? dict.property.forRent : dict.property.forSale}
              </span>
              {property.category?.name && (
                <span className="px-2.5 py-1 rounded text-xs font-medium bg-surface-grey text-navy-primary">
                  {property.category.name}
                </span>
              )}
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-primary">
              {property.title}
            </h1>
            {locationParts && (
              <p className="flex items-center gap-1.5 text-sm text-ink-muted">
                <MapPin className="w-4 h-4 text-luxury-gold shrink-0" />
                <span>{locationParts}</span>
              </p>
            )}
          </div>

          <div className="lg:text-right shrink-0">
            <div className="inline-block border-l-3 lg:border-l-0 lg:border-r-3 border-luxury-gold pl-3 lg:pl-0 lg:pr-3 text-2xl sm:text-3xl font-bold text-navy-primary">
              {property.price_formatted}
            </div>
            {property.is_price_negotiable && (
              <span className="inline-block mt-1 text-xs font-medium text-emerald-700">
                {dict.property.negotiable}
              </span>
            )}
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg border border-border-subtle p-4">
              <PropertyGallery
                images={resolvePropertyGalleryImages(property)}
                title={property.title}
              />
            </div>

            {/* Description */}
            {property.description && (
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-3">
                <h2 className="font-serif text-2xl font-bold text-navy-primary">
                  {dict.property.description}
                </h2>
                <p className="text-sm sm:text-base text-ink-dark leading-relaxed whitespace-pre-line">
                  {property.description}
                </p>
              </div>
            )}

            {/* Specifications */}
            {specRows.length > 0 && (
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
                <h2 className="font-serif text-2xl font-bold text-navy-primary">
                  {dict.property.specifications}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="p-3.5 rounded-md bg-surface-grey/60 border border-border-subtle"
                    >
                      <div className="text-xs text-ink-muted">{row.label}</div>
                      <div className="text-sm font-semibold text-navy-primary capitalize mt-0.5">
                        {String(row.value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Land Information (when applicable) */}
            {landRows.length > 0 && (
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
                <h2 className="font-serif text-2xl font-bold text-navy-primary">
                  {dict.property.landInfo}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {landRows.map((row) => (
                    <div
                      key={row.label}
                      className="p-3.5 rounded-md bg-surface-grey/60 border border-border-subtle"
                    >
                      <div className="text-xs text-ink-muted">{row.label}</div>
                      <div className="text-sm font-semibold text-navy-primary mt-0.5">
                        {String(row.value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
                <h2 className="font-serif text-2xl font-bold text-navy-primary">
                  {dict.property.amenities}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-2 text-sm text-ink-dark"
                    >
                      <CheckCircle2 className="w-4 h-4 text-luxury-gold shrink-0" />
                      <span>{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map Location (when available) */}
            {(property.google_maps_url || (property.latitude && property.longitude)) && (
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-3">
                <h2 className="font-serif text-2xl font-bold text-navy-primary">
                  {dict.property.locationMap}
                </h2>
                {locationParts && <p className="text-sm text-ink-muted">{locationParts}</p>}
                {property.google_maps_url && (
                  <a
                    href={property.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy-primary text-white text-xs font-semibold hover:bg-navy-secondary"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5 text-luxury-gold" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Enquiry Buttons & Form */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <PropertyDetailActions
              locale={locale}
              dict={dict}
              settings={settings}
              propertyId={property.id}
              propertyCode={property.property_code}
              propertyTitle={property.title}
              propertyUrl={propertyUrl}
              listingType={property.listing_type}
            />
          </aside>
        </div>

        {/* Similar Properties */}
        {similar.length > 0 && (
          <section className="pt-8 space-y-6">
            <div>
              <div className="h-0.5 w-12 bg-luxury-gold mb-2" />
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy-primary">
                {dict.property.similar}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similar.slice(0, 3).map((item) => (
                <PropertyCard key={item.id} property={item} locale={locale} dict={dict} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

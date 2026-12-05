import { Suspense } from "react";
import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/config";
import { getLocations, getProperties, getPropertyCategories } from "@/lib/server-api";
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, getSiteUrl } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { PropertyListingExplorer } from "@/components/property/PropertyListingExplorer";
import type { Locale } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  return buildLocalizedMetadata({
    locale,
    pathWithoutLocale: "/rent-property",
    title: `${dict.nav.rent} | ${dict.brand.name}`,
    description: dict.services.s3Desc,
  });
}

export default async function RentPropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: rawLocale } = await params;
  const sp = await searchParams;
  const locale: Locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  const flatParams: Record<string, string> = { listing_type: "rent", per_page: "9" };
  for (const key of ["category", "location", "min_price", "max_price", "bedrooms", "furnishing", "availability", "search", "sort", "page"]) {
    const val = sp[key];
    if (typeof val === "string" && val) flatParams[key] = val;
  }

  const [categories, locations, initialResult] = await Promise.all([
    getPropertyCategories(locale),
    getLocations(locale),
    getProperties(locale, flatParams),
  ]);

  const base = getSiteUrl();

  return (
    <div className="bg-surface-grey min-h-screen">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.nav.home, url: `${base}/${locale}` },
          { name: dict.nav.rent, url: `${base}/${locale}/rent-property` },
        ])}
      />

      <section className="bg-navy-primary text-white py-12 border-b-4 border-luxury-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">{dict.nav.rent}</h1>
          <p className="text-sm text-white/80">{dict.services.s3Desc}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Breadcrumbs
          items={[
            { label: dict.nav.home, href: `/${locale}` },
            { label: dict.nav.rent },
          ]}
        />

        <Suspense fallback={<div className="h-40 rounded-lg bg-white animate-pulse" />}>
          <PropertyListingExplorer
            mode="rent"
            locale={locale}
            dict={dict}
            categories={categories}
            locations={locations}
            initialResult={initialResult}
          />
        </Suspense>
      </div>
    </div>
  );
}

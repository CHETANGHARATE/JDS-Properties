import type { Metadata } from "next";
import type { Locale, PublicSettings } from "@/types";
import { SUPPORTED_LOCALES } from "@/i18n/config";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function buildLanguageAlternates(pathWithoutLocale: string): Record<string, string> {
  const base = getSiteUrl();
  const cleanPath = pathWithoutLocale.startsWith("/") ? pathWithoutLocale : `/${pathWithoutLocale}`;
  const normalized = cleanPath === "/" ? "" : cleanPath;

  const languages: Record<string, string> = {};
  for (const loc of SUPPORTED_LOCALES) {
    languages[loc] = `${base}/${loc}${normalized}`;
  }
  languages["x-default"] = `${base}/en${normalized}`;
  return languages;
}

export function buildLocalizedMetadata(params: {
  locale: Locale;
  pathWithoutLocale: string;
  title: string;
  description: string;
  alternateSlugs?: Record<Locale, string>;
  ogImage?: string;
}): Metadata {
  const base = getSiteUrl();
  const cleanPath = params.pathWithoutLocale.startsWith("/")
    ? params.pathWithoutLocale
    : `/${params.pathWithoutLocale}`;
  const normalized = cleanPath === "/" ? "" : cleanPath;
  const canonical = `${base}/${params.locale}${normalized}`;

  let languages = buildLanguageAlternates(params.pathWithoutLocale);
  if (params.alternateSlugs) {
    languages = {
      en: `${base}/en/property/${params.alternateSlugs.en}`,
      mr: `${base}/mr/property/${params.alternateSlugs.mr}`,
      hi: `${base}/hi/property/${params.alternateSlugs.hi}`,
      "x-default": `${base}/en/property/${params.alternateSlugs.en}`,
    };
  }

  const image = params.ogImage || `${base}/images/hero-property.jpg`;

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonical,
      siteName: "JDS Properties",
      locale: params.locale === "mr" ? "mr_IN" : params.locale === "hi" ? "hi_IN" : "en_IN",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: params.title }],
    },
  };
}

export function buildOrganizationJsonLd(settings: PublicSettings) {
  const base = getSiteUrl();
  const sameAs = [settings.facebook_url, settings.instagram_url, settings.youtube_url].filter(
    (u): u is string => Boolean(u && u.trim() !== "")
  );

  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: settings.company_name || "JDS Properties",
    description: settings.tagline || "Building Trust, Creating Opportunities.",
    url: base,
    areaServed: "Maharashtra, India",
    address: {
      "@type": "PostalAddress",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
      streetAddress: settings.office_address || "Maharashtra, India",
    },
    ...(settings.contact_phone ? { telephone: settings.contact_phone } : {}),
    ...(settings.contact_email ? { email: settings.contact_email } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebSiteJsonLd(locale: Locale) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "JDS Properties",
    url: `${base}/${locale}`,
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/${locale}/buy-property?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

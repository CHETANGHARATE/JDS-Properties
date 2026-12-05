import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/config";
import { getWebsitePage } from "@/lib/server-api";
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, getSiteUrl } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Locale } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const pageData = await getWebsitePage("terms_and_conditions", locale);

  return buildLocalizedMetadata({
    locale,
    pathWithoutLocale: "/terms-and-conditions",
    title: pageData?.seo_title || `${dict.footer.terms} | ${dict.brand.name}`,
    description: pageData?.seo_description || dict.footer.terms,
  });
}

export default async function TermsAndConditionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const pageData = await getWebsitePage("terms_and_conditions", locale);
  const body =
    ((pageData?.content ?? {}) as Record<string, string>).body ||
    "Property details, prices, and measurements published on JDS Properties are informational and subject to document verification and availability.";

  const base = getSiteUrl();

  return (
    <div className="bg-surface-grey min-h-screen">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.nav.home, url: `${base}/${locale}` },
          { name: dict.footer.terms, url: `${base}/${locale}/terms-and-conditions` },
        ])}
      />

      <section className="bg-navy-primary text-white py-12 border-b-4 border-luxury-gold">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            {pageData?.title || dict.footer.terms}
          </h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Breadcrumbs
          items={[
            { label: dict.nav.home, href: `/${locale}` },
            { label: pageData?.title || dict.footer.terms },
          ]}
        />

        <article className="bg-white rounded-lg border border-border-subtle p-6 sm:p-8 space-y-4 text-sm sm:text-base text-ink-dark leading-relaxed whitespace-pre-line">
          {body}
        </article>
      </div>
    </div>
  );
}

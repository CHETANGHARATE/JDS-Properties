import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { getDictionary, resolveLocale } from "@/i18n/config";
import { getPropertyCategories } from "@/lib/server-api";
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, getSiteUrl } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { SellPropertyForm } from "@/components/enquiry/SellPropertyForm";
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
    pathWithoutLocale: "/sell-property",
    title: `${dict.nav.sell} | ${dict.brand.name}`,
    description: dict.forms.sellSubtext,
  });
}

export default async function SellPropertyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const categories = await getPropertyCategories(locale);
  const base = getSiteUrl();

  return (
    <div className="bg-surface-grey min-h-screen">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.nav.home, url: `${base}/${locale}` },
          { name: dict.nav.sell, url: `${base}/${locale}/sell-property` },
        ])}
      />

      <section className="bg-navy-primary text-white py-12 border-b-4 border-luxury-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">{dict.forms.sellHeadline}</h1>
          <p className="text-sm text-white/80 max-w-2xl">{dict.forms.sellSubtext}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <Breadcrumbs
          items={[
            { label: dict.nav.home, href: `/${locale}` },
            { label: dict.nav.sell },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
              <div className="w-11 h-11 rounded-md bg-navy-primary flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-luxury-gold" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-navy-primary">
                {dict.services.s2Title}
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">{dict.services.s2Desc}</p>

              <ul className="space-y-2.5 pt-2 text-sm text-ink-dark">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />
                  <span>{dict.whyChoose.item2Title}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />
                  <span>{dict.whyChoose.item4Title}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />
                  <span>{dict.forms.sellNote}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-lg border border-border-subtle shadow-sm p-6 sm:p-8">
            <SellPropertyForm locale={locale} dict={dict} categories={categories} />
          </div>
        </div>
      </div>
    </div>
  );
}

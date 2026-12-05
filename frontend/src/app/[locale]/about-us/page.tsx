import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck, Target } from "lucide-react";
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
  const pageData = await getWebsitePage("about_us", locale);

  return buildLocalizedMetadata({
    locale,
    pathWithoutLocale: "/about-us",
    title: pageData?.seo_title || `${dict.about.pageTitle} | ${dict.brand.name}`,
    description: pageData?.seo_description || dict.about.introParagraph1,
  });
}

export default async function AboutUsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const pageData = await getWebsitePage("about_us", locale);
  const cms = (pageData?.content ?? {}) as Record<string, unknown>;

  const introTitle = (cms.intro_title as string) || dict.about.introTitle;
  const introBody = (cms.intro_body as string) || `${dict.about.introParagraph1} ${dict.about.introParagraph2}`;
  const visionText = (cms.vision as string) || dict.about.visionText;
  const missionItems = Array.isArray(cms.mission) ? (cms.mission as string[]) : dict.about.missionItems;
  const coreValues = Array.isArray(cms.core_values) ? (cms.core_values as string[]) : dict.about.valuesItems;

  const base = getSiteUrl();

  return (
    <div className="bg-surface-white">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.nav.home, url: `${base}/${locale}` },
          { name: dict.about.pageTitle, url: `${base}/${locale}/about-us` },
        ])}
      />

      {/* Page Header */}
      <section className="bg-navy-primary text-white py-14 border-b-4 border-luxury-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="text-white/75 text-xs">
            <Link href={`/${locale}`} className="hover:text-luxury-gold">
              {dict.nav.home}
            </Link>{" "}
            / <span className="text-luxury-gold">{dict.about.pageTitle}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">{dict.about.pageTitle}</h1>
          <p className="text-sm sm:text-base text-luxury-gold font-medium">{introTitle}</p>
        </div>
      </section>

      {/* Company Introduction */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Breadcrumbs
            items={[
              { label: dict.nav.home, href: `/${locale}` },
              { label: dict.about.pageTitle },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-2">
            <div className="lg:col-span-6 space-y-5">
              <div className="h-0.5 w-12 bg-luxury-gold" />
              <h2 className="font-serif text-3xl font-bold text-navy-primary">{introTitle}</h2>
              <p className="text-sm sm:text-base text-ink-dark leading-relaxed">
                {introBody}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/${locale}/buy-property`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-navy-primary text-white text-sm font-semibold hover:bg-navy-secondary transition-colors"
                >
                  <span>{dict.nav.buy}</span>
                  <ArrowRight className="w-4 h-4 text-luxury-gold" />
                </Link>
                <Link
                  href={`/${locale}/contact-us`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-navy-primary text-navy-primary text-sm font-semibold hover:bg-surface-grey transition-colors"
                >
                  <span>{dict.nav.contact}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-lg overflow-hidden border border-border-subtle shadow-sm aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about-estate.jpg"
                alt={dict.about.pageTitle}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-14 bg-surface-grey border-y border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-lg border border-border-subtle space-y-4">
            <div className="w-11 h-11 rounded-md bg-navy-primary flex items-center justify-center">
              <Compass className="w-5 h-5 text-luxury-gold" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-navy-primary">
              {dict.about.visionTitle}
            </h2>
            <p className="text-sm sm:text-base text-ink-dark leading-relaxed">{visionText}</p>
          </div>

          <div className="bg-white p-8 rounded-lg border border-border-subtle space-y-4">
            <div className="w-11 h-11 rounded-md bg-navy-primary flex items-center justify-center">
              <Target className="w-5 h-5 text-luxury-gold" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-navy-primary">
              {dict.about.missionTitle}
            </h2>
            <ul className="space-y-2.5">
              {missionItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-dark">
                  <CheckCircle2 className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Core Values & Why Choose Us */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-5">
            <div className="h-0.5 w-12 bg-luxury-gold" />
            <h2 className="font-serif text-2xl font-bold text-navy-primary">
              {dict.about.valuesTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {coreValues.map((val) => (
                <div
                  key={val}
                  className="p-4 rounded-lg border border-border-subtle bg-surface-grey/50 flex items-center gap-3"
                >
                  <ShieldCheck className="w-5 h-5 text-luxury-gold shrink-0" />
                  <span className="text-sm font-semibold text-navy-primary">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="h-0.5 w-12 bg-luxury-gold" />
            <h2 className="font-serif text-2xl font-bold text-navy-primary">
              {dict.home.whyTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dict.about.whyItems.map((why) => (
                <div
                  key={why}
                  className="p-4 rounded-lg border border-border-subtle bg-white flex items-center gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-navy-primary shrink-0" />
                  <span className="text-sm text-ink-dark">{why}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

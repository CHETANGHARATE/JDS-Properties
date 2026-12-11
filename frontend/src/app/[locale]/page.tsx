import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  Building2,
  Compass,
  Handshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getDictionary, resolveLocale } from "@/i18n/config";
import {
  getFeaturedProperties,
  getLatestProperties,
  getLocations,
  getProperties,
  getPropertyCategories,
  getPublicSettings,
  getWebsitePage,
} from "@/lib/server-api";
import { buildLocalizedMetadata } from "@/lib/seo";
import { HeroBackgroundSlider } from "@/components/home/HeroBackgroundSlider";
import { HeroSearchWidget } from "@/components/home/HeroSearchWidget";
import { AnimatedServicesGrid, type ServiceItemData } from "@/components/home/AnimatedServiceCard";
import { PropertyCard } from "@/components/property/PropertyCard";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import type { Locale } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const pageData = await getWebsitePage("home", locale);

  return buildLocalizedMetadata({
    locale,
    pathWithoutLocale: "/",
    title: pageData?.seo_title || `${dict.brand.name} | ${dict.brand.tagline}`,
    description: pageData?.seo_description || dict.hero.supporting,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);

  const [settings, categories, locations, featured, latest, allPublishedMeta, pageData] =
    await Promise.all([
      getPublicSettings(locale),
      getPropertyCategories(locale),
      getLocations(locale),
      getFeaturedProperties(locale, 6),
      getLatestProperties(locale, 6),
      getProperties(locale, { per_page: 1 }),
      getWebsitePage("home", locale),
    ]);

  const cmsContent = (pageData?.content ?? {}) as Record<string, string>;
  const heroHeadline = cmsContent.hero_headline || dict.hero.headline;
  const heroSubtext = cmsContent.hero_subtext || dict.hero.supporting;
  const aboutHeading = cmsContent.about_heading || dict.home.aboutTitle;
  const aboutSummary = cmsContent.about_summary || dict.home.aboutLead;
  const ctaHeadline = cmsContent.cta_headline || dict.home.ctaHeadline;

  // Map real published counts by category slug from Laravel API
  const countBySlug = new Map<string, number>();
  for (const c of categories) {
    countBySlug.set(c.slug, c.properties_count ?? 0);
  }
  const sumCounts = (slugs: string[]) =>
    slugs.reduce((acc, s) => acc + (countBySlug.get(s) ?? 0), 0);

  const categoryCards = [
    {
      label: dict.categories.flatsApartments,
      href: `/${locale}/buy-property?category=flat,apartment`,
      image: "/images/categories/residential-apartments.jpg",
      count: sumCounts(["flat", "apartment"]),
    },
    {
      label: dict.categories.villasBungalows,
      href: `/${locale}/buy-property?category=villa`,
      image: "/images/categories/luxury-villas.jpg",
      count: sumCounts(["villa"]),
    },
    {
      label: dict.categories.naPlots,
      href: `/${locale}/land-and-plots?category=na-plot,farmhouse-plot`,
      image: "/images/categories/residential-plots.jpg",
      count: sumCounts(["na-plot", "farmhouse-plot"]),
    },
    {
      label: dict.categories.commercial,
      href: `/${locale}/buy-property?category=commercial`,
      image: "/images/categories/commercial-properties.jpg",
      count: sumCounts(["commercial"]),
    },
    {
      label: dict.categories.residential,
      href: `/${locale}/buy-property?category=bungalow,residential`,
      image: "/images/categories/independent-houses.jpg",
      count: sumCounts(["bungalow", "residential"]),
    },
    {
      label: dict.categories.agriculturalLand,
      href: `/${locale}/land-and-plots?category=agricultural-land,farmhouse`,
      image: "/images/categories/agricultural-land.jpg",
      count: sumCounts(["agricultural-land", "farmhouse"]),
    },
  ];

  const whyItems = [
    { title: dict.whyChoose.item1Title, desc: dict.whyChoose.item1Desc, icon: Building2 },
    { title: dict.whyChoose.item2Title, desc: dict.whyChoose.item2Desc, icon: ShieldCheck },
    { title: dict.whyChoose.item3Title, desc: dict.whyChoose.item3Desc, icon: Users },
    { title: dict.whyChoose.item4Title, desc: dict.whyChoose.item4Desc, icon: Award },
    { title: dict.whyChoose.item5Title, desc: dict.whyChoose.item5Desc, icon: Handshake },
    { title: dict.whyChoose.item6Title, desc: dict.whyChoose.item6Desc, icon: Compass },
  ];

  const serviceItems: ServiceItemData[] = [
    { id: "buy", title: dict.services.s1Title, desc: dict.services.s1Desc, href: `/${locale}/buy-property` },
    { id: "sell", title: dict.services.s2Title, desc: dict.services.s2Desc, href: `/${locale}/sell-property` },
    { id: "rent", title: dict.services.s3Title, desc: dict.services.s3Desc, href: `/${locale}/rent-property` },
    { id: "land", title: dict.services.s4Title, desc: dict.services.s4Desc, href: `/${locale}/land-and-plots` },
    { id: "farmhouse", title: dict.services.s5Title, desc: dict.services.s5Desc, href: `/${locale}/land-and-plots?category=farmhouse,farmhouse-plot` },
    { id: "visit", title: dict.services.s6Title, desc: dict.services.s6Desc, href: `/${locale}/contact-us` },
  ];

  const totalListings = allPublishedMeta.meta?.total ?? featured.length;
  const activeCategoriesCount = categories.length;
  const activeLocationsCount = locations.length;

  return (
    <div>
      {/* A. Hero Section with 2-Second Crossfade Slider + B. Property Search Widget */}
      <section className="relative bg-navy-primary text-white overflow-hidden">
        <HeroBackgroundSlider />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-16 lg:pt-24 lg:pb-20 space-y-10">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-luxury-gold/70 bg-navy-secondary/85 text-xs font-medium text-luxury-gold tracking-wide backdrop-blur-xs shadow-xs">
              <span>{dict.hero.badge}</span>
            </div>
            <h1 className="font-sans text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-white drop-shadow-[0_2px_10px_rgba(7,29,54,0.65)]">
              {heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-white/95 leading-relaxed max-w-2xl drop-shadow-[0_1px_6px_rgba(7,29,54,0.65)]">
              {heroSubtext}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/${locale}/buy-property`}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-md bg-luxury-gold hover:bg-luxury-gold-hover text-navy-secondary font-semibold text-sm transition-all duration-300 hover:-translate-y-0.5 shadow-sm"
              >
                <span>{dict.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <a
                href="#home-contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-navy-secondary/65 border border-white/50 hover:border-luxury-gold hover:bg-navy-secondary/80 text-white font-semibold text-sm backdrop-blur-xs transition-all duration-300"
              >
                <span>{dict.hero.ctaSecondary}</span>
              </a>
            </div>
          </div>

          <HeroSearchWidget
            locale={locale}
            dict={dict}
            categories={categories}
            locations={locations}
          />
        </div>
      </section>

      {/* C. Property Categories with High-Res Photography & Real Counts */}
      <section className="py-16 bg-surface-white">
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <div className="h-0.5 w-12 bg-luxury-gold mx-auto mb-3" />
            <h2 className="font-sans text-3xl font-bold text-navy-primary">
              {dict.home.categoriesTitle}
            </h2>
            <p className="text-sm text-ink-muted mt-1">{dict.home.categoriesSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryCards.map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className="group relative aspect-[4/3] rounded-lg overflow-hidden border border-border-subtle hover:border-luxury-gold shadow-xs hover:shadow-xl transition-all duration-500 block bg-navy-secondary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.label}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-navy-secondary/95 via-navy-secondary/40 to-navy-secondary/10 group-hover:from-navy-secondary/95 transition-colors duration-300"
                  aria-hidden="true"
                />

                {cat.count > 0 && (
                  <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-navy-secondary/85 border border-luxury-gold/50 text-luxury-gold text-[11px] font-semibold tracking-wide backdrop-blur-xs">
                    {cat.count}{" "}
                    {cat.count === 1 ? dict.home.listingSingular : dict.home.listingPlural}
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-sans text-xl sm:text-2xl font-bold text-white group-hover:text-luxury-gold transition-colors">
                      {cat.label}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 group-hover:text-luxury-gold transition-colors">
                      <span>{dict.hero.ctaPrimary}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </RevealOnScroll>
      </section>

      {/* D. Featured Properties */}
      <section className="py-16 bg-surface-grey border-y border-border-subtle">
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="h-0.5 w-12 bg-luxury-gold mb-3" />
              <h2 className="font-sans text-3xl font-bold text-navy-primary">
                {dict.home.featuredTitle}
              </h2>
              <p className="text-sm text-ink-muted mt-1">{dict.home.featuredSubtitle}</p>
            </div>
            <Link
              href={`/${locale}/buy-property`}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-navy-primary hover:text-luxury-gold-hover transition-colors"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((property) => (
                <PropertyCard key={property.id} property={property} locale={locale} dict={dict} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border-subtle bg-white p-8 text-center text-sm text-ink-muted">
              {dict.property.noResults}
            </div>
          )}
        </RevealOnScroll>
      </section>

      {/* E. Latest Properties */}
      <section className="py-16 bg-surface-white">
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="h-0.5 w-12 bg-luxury-gold mb-3" />
              <h2 className="font-sans text-3xl font-bold text-navy-primary">
                {dict.home.latestTitle}
              </h2>
              <p className="text-sm text-ink-muted mt-1">{dict.home.latestSubtitle}</p>
            </div>
            <Link
              href={`/${locale}/buy-property`}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-navy-primary hover:text-luxury-gold-hover transition-colors"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {latest.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latest.map((property) => (
                <PropertyCard key={property.id} property={property} locale={locale} dict={dict} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border-subtle bg-surface-grey/60 p-8 text-center text-sm text-ink-muted">
              {dict.property.noResults}
            </div>
          )}
        </RevealOnScroll>
      </section>

      {/* F. Why Choose JDS Properties? + Genuine Data-Backed Counters */}
      <section className="py-16 bg-navy-primary text-white">
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="h-0.5 w-12 bg-luxury-gold mb-3" />
              <h2 className="font-sans text-3xl font-bold text-white">
                {dict.home.whyTitle}
              </h2>
              <p className="text-sm text-white/75 mt-1">{dict.home.whySubtitle}</p>
            </div>

            {totalListings > 0 && (
              <div className="grid grid-cols-3 gap-4 sm:gap-6 bg-navy-secondary/80 border border-luxury-gold/30 rounded-lg px-5 py-4 shrink-0">
                <div>
                  <div className="font-sans text-2xl sm:text-3xl font-bold text-luxury-gold">
                    <AnimatedCounter target={totalListings} />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-white/75 mt-0.5">
                    {dict.home.statsListings}
                  </div>
                </div>
                <div className="border-l border-white/15 pl-4">
                  <div className="font-sans text-2xl sm:text-3xl font-bold text-luxury-gold">
                    <AnimatedCounter target={activeLocationsCount} />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-white/75 mt-0.5">
                    {dict.home.statsLocations}
                  </div>
                </div>
                <div className="border-l border-white/15 pl-4">
                  <div className="font-sans text-2xl sm:text-3xl font-bold text-luxury-gold">
                    <AnimatedCounter target={activeCategoriesCount} />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-white/75 mt-0.5">
                    {dict.home.statsCategories}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-lg bg-navy-secondary/70 border border-white/10 hover:border-luxury-gold/40 transition-colors space-y-3"
                >
                  <Icon className="w-6 h-6 text-luxury-gold" />
                  <h3 className="font-sans text-xl font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>
      </section>

      {/* G. About JDS Properties */}
      <section className="py-16 bg-surface-white">
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="group rounded-lg overflow-hidden border border-border-subtle shadow-sm aspect-[4/3] bg-surface-grey">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/about-estate.jpg"
              alt="JDS Properties Maharashtra"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
            />
          </div>

          <div className="space-y-5">
            <div className="h-0.5 w-12 bg-luxury-gold" />
            <h2 className="font-sans text-3xl font-bold text-navy-primary">
              {aboutHeading}
            </h2>
            <p className="text-sm sm:text-base text-ink-dark leading-relaxed">
              {aboutSummary}
            </p>
            <p className="text-sm text-ink-muted leading-relaxed">
              {dict.about.introParagraph2}
            </p>
            <Link
              href={`/${locale}/about-us`}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 shadow-xs hover:shadow-md"
            >
              <span>{dict.home.learnMore}</span>
              <ArrowRight className="w-4 h-4 text-luxury-gold transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </RevealOnScroll>
      </section>

      {/* H. Our Services with Viewport & Hover Icon Animations */}
      <section className="py-16 bg-surface-grey border-y border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <RevealOnScroll className="text-center max-w-2xl mx-auto">
            <div className="h-0.5 w-12 bg-luxury-gold mx-auto mb-3" />
            <h2 className="font-sans text-3xl font-bold text-navy-primary">
              {dict.home.servicesTitle}
            </h2>
            <p className="text-sm text-ink-muted mt-1">{dict.home.servicesSubtitle}</p>
          </RevealOnScroll>

          <AnimatedServicesGrid items={serviceItems} />
        </div>
      </section>

      {/* I. Enquiry CTA + J. Contact Section */}
      <section id="home-contact" className="py-16 bg-surface-white">
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="h-0.5 w-12 bg-luxury-gold" />
            <h2 className="font-sans text-3xl font-bold text-navy-primary">
              {ctaHeadline}
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {dict.home.ctaSubtext}
            </p>

            <div className="p-6 rounded-lg bg-surface-grey border border-border-subtle space-y-4">
              <h3 className="font-sans text-xl font-bold text-navy-primary">
                {dict.home.contactTitle}
              </h3>
              <p className="text-xs text-ink-muted">{dict.home.contactSubtitle}</p>

              <div className="space-y-3 text-sm text-ink-dark">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />
                  <span>{settings.office_address || dict.brand.location}</span>
                </div>
                {settings.contact_phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-luxury-gold shrink-0" />
                    <a href={`tel:${settings.contact_phone}`} className="hover:text-navy-primary font-medium transition-colors">
                      {settings.contact_phone}
                    </a>
                  </div>
                )}
                {settings.contact_email && (
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-luxury-gold shrink-0" />
                    <a href={`mailto:${settings.contact_email}`} className="hover:text-navy-primary font-medium transition-colors">
                      {settings.contact_email}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-lg border border-border-subtle shadow-sm p-6 sm:p-8">
            <EnquiryForm locale={locale} dict={dict} />
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}

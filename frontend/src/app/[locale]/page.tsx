import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building,
  Building2,
  CheckCircle2,
  Compass,
  Handshake,
  Home,
  KeyRound,
  Landmark,
  Mail,
  MapPin,
  Mountain,
  Phone,
  ShieldCheck,
  Trees,
  Users,
} from "lucide-react";
import { getDictionary, resolveLocale } from "@/i18n/config";
import {
  getFeaturedProperties,
  getLatestProperties,
  getLocations,
  getPropertyCategories,
  getPublicSettings,
  getWebsitePage,
} from "@/lib/server-api";
import { buildLocalizedMetadata } from "@/lib/seo";
import { HeroSearchWidget } from "@/components/home/HeroSearchWidget";
import { PropertyCard } from "@/components/property/PropertyCard";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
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

  const [settings, categories, locations, featured, latest, pageData] = await Promise.all([
    getPublicSettings(locale),
    getPropertyCategories(locale),
    getLocations(locale),
    getFeaturedProperties(locale, 6),
    getLatestProperties(locale, 6),
    getWebsitePage("home", locale),
  ]);

  const cmsContent = (pageData?.content ?? {}) as Record<string, string>;
  const heroHeadline = cmsContent.hero_headline || dict.hero.headline;
  const heroSubtext = cmsContent.hero_subtext || dict.hero.supporting;
  const aboutHeading = cmsContent.about_heading || dict.home.aboutTitle;
  const aboutSummary = cmsContent.about_summary || dict.home.aboutLead;
  const ctaHeadline = cmsContent.cta_headline || dict.home.ctaHeadline;

  const categoryCards = [
    { label: dict.categories.flatsApartments, href: `/${locale}/buy-property?category=flat,apartment`, icon: Building },
    { label: dict.categories.villasBungalows, href: `/${locale}/buy-property?category=villa,bungalow`, icon: Home },
    { label: dict.categories.residential, href: `/${locale}/buy-property?category=residential`, icon: Building2 },
    { label: dict.categories.commercial, href: `/${locale}/buy-property?category=commercial`, icon: Briefcase },
    { label: dict.categories.agriculturalLand, href: `/${locale}/land-and-plots?category=agricultural-land`, icon: Trees },
    { label: dict.categories.naPlots, href: `/${locale}/land-and-plots?category=na-plot`, icon: MapPin },
    { label: dict.categories.farmhousePlots, href: `/${locale}/land-and-plots?category=farmhouse-plot`, icon: Mountain },
    { label: dict.categories.farmhouses, href: `/${locale}/land-and-plots?category=farmhouse`, icon: Landmark },
  ];

  const whyItems = [
    { title: dict.whyChoose.item1Title, desc: dict.whyChoose.item1Desc, icon: Building2 },
    { title: dict.whyChoose.item2Title, desc: dict.whyChoose.item2Desc, icon: ShieldCheck },
    { title: dict.whyChoose.item3Title, desc: dict.whyChoose.item3Desc, icon: Users },
    { title: dict.whyChoose.item4Title, desc: dict.whyChoose.item4Desc, icon: Award },
    { title: dict.whyChoose.item5Title, desc: dict.whyChoose.item5Desc, icon: Handshake },
    { title: dict.whyChoose.item6Title, desc: dict.whyChoose.item6Desc, icon: Compass },
  ];

  const serviceItems = [
    { title: dict.services.s1Title, desc: dict.services.s1Desc, icon: Home, href: `/${locale}/buy-property` },
    { title: dict.services.s2Title, desc: dict.services.s2Desc, icon: Handshake, href: `/${locale}/sell-property` },
    { title: dict.services.s3Title, desc: dict.services.s3Desc, icon: KeyRound, href: `/${locale}/rent-property` },
    { title: dict.services.s4Title, desc: dict.services.s4Desc, icon: MapPin, href: `/${locale}/land-and-plots` },
    { title: dict.services.s5Title, desc: dict.services.s5Desc, icon: Trees, href: `/${locale}/land-and-plots?category=farmhouse,farmhouse-plot` },
    { title: dict.services.s6Title, desc: dict.services.s6Desc, icon: CheckCircle2, href: `/${locale}/contact-us` },
  ];

  return (
    <div>
      {/* A. Hero Section + B. Property Search Widget */}
      <section className="relative bg-navy-primary text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero-property.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-navy-secondary/80"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 lg:pt-24 lg:pb-20 space-y-10">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-luxury-gold/60 bg-navy-primary/90 text-xs font-medium text-luxury-gold tracking-wide">
              <span>{dict.hero.badge}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-white">
              {heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              {heroSubtext}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/${locale}/buy-property`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-luxury-gold hover:bg-luxury-gold-hover text-navy-secondary font-semibold text-sm transition-colors"
              >
                <span>{dict.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#home-contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-white/10 border border-white/40 hover:border-luxury-gold text-white font-semibold text-sm transition-colors"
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

      {/* C. Featured Properties */}
      <section className="py-16 bg-surface-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="h-0.5 w-12 bg-luxury-gold mb-3" />
              <h2 className="font-serif text-3xl font-bold text-navy-primary">
                {dict.home.featuredTitle}
              </h2>
              <p className="text-sm text-ink-muted mt-1">{dict.home.featuredSubtitle}</p>
            </div>
            <Link
              href={`/${locale}/buy-property`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-primary hover:text-luxury-gold-hover transition-colors"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((property) => (
                <PropertyCard key={property.id} property={property} locale={locale} dict={dict} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border-subtle bg-surface-grey/60 p-8 text-center text-sm text-ink-muted">
              {dict.property.noResults}
            </div>
          )}
        </div>
      </section>

      {/* D. Latest Properties */}
      <section className="py-16 bg-surface-grey border-y border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="h-0.5 w-12 bg-luxury-gold mb-3" />
              <h2 className="font-serif text-3xl font-bold text-navy-primary">
                {dict.home.latestTitle}
              </h2>
              <p className="text-sm text-ink-muted mt-1">{dict.home.latestSubtitle}</p>
            </div>
            <Link
              href={`/${locale}/buy-property`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-primary hover:text-luxury-gold-hover transition-colors"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {latest.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latest.map((property) => (
                <PropertyCard key={property.id} property={property} locale={locale} dict={dict} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border-subtle bg-white p-8 text-center text-sm text-ink-muted">
              {dict.property.noResults}
            </div>
          )}
        </div>
      </section>

      {/* E. Property Categories */}
      <section className="py-16 bg-surface-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <div className="h-0.5 w-12 bg-luxury-gold mx-auto mb-3" />
            <h2 className="font-serif text-3xl font-bold text-navy-primary">
              {dict.home.categoriesTitle}
            </h2>
            <p className="text-sm text-ink-muted mt-1">{dict.home.categoriesSubtitle}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
            {categoryCards.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className="group p-6 rounded-lg border border-border-subtle bg-white hover:border-luxury-gold hover:shadow-md transition-all flex flex-col items-center text-center gap-3"
                >
                  <div className="w-12 h-12 rounded-full bg-surface-grey group-hover:bg-navy-primary flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5 text-navy-primary group-hover:text-luxury-gold transition-colors" />
                  </div>
                  <span className="font-semibold text-sm text-navy-primary">
                    {cat.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. Why Choose JDS Properties? */}
      <section className="py-16 bg-navy-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <div className="h-0.5 w-12 bg-luxury-gold mb-3" />
            <h2 className="font-serif text-3xl font-bold text-white">
              {dict.home.whyTitle}
            </h2>
            <p className="text-sm text-white/75 mt-1">{dict.home.whySubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-lg bg-navy-secondary/70 border border-white/10 space-y-3"
                >
                  <Icon className="w-6 h-6 text-luxury-gold" />
                  <h3 className="font-serif text-xl font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. About JDS Properties */}
      <section className="py-16 bg-surface-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="rounded-lg overflow-hidden border border-border-subtle shadow-sm aspect-[4/3] bg-surface-grey">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/about-estate.jpg"
              alt="JDS Properties Maharashtra"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-5">
            <div className="h-0.5 w-12 bg-luxury-gold" />
            <h2 className="font-serif text-3xl font-bold text-navy-primary">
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
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold transition-colors"
            >
              <span>{dict.home.learnMore}</span>
              <ArrowRight className="w-4 h-4 text-luxury-gold" />
            </Link>
          </div>
        </div>
      </section>

      {/* H. Our Services */}
      <section className="py-16 bg-surface-grey border-y border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <div className="h-0.5 w-12 bg-luxury-gold mx-auto mb-3" />
            <h2 className="font-serif text-3xl font-bold text-navy-primary">
              {dict.home.servicesTitle}
            </h2>
            <p className="text-sm text-ink-muted mt-1">{dict.home.servicesSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {serviceItems.map((srv) => {
              const Icon = srv.icon;
              return (
                <Link
                  key={srv.title}
                  href={srv.href}
                  className="group p-6 rounded-lg bg-white border border-border-subtle hover:border-luxury-gold hover:shadow-sm transition-all space-y-3"
                >
                  <div className="w-10 h-10 rounded-md bg-navy-primary/5 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-navy-primary group-hover:text-luxury-gold-hover transition-colors" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-navy-primary">
                    {srv.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{srv.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* I. Enquiry CTA + J. Contact Section */}
      <section id="home-contact" className="py-16 bg-surface-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="h-0.5 w-12 bg-luxury-gold" />
            <h2 className="font-serif text-3xl font-bold text-navy-primary">
              {ctaHeadline}
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {dict.home.ctaSubtext}
            </p>

            <div className="p-6 rounded-lg bg-surface-grey border border-border-subtle space-y-4">
              <h3 className="font-serif text-xl font-bold text-navy-primary">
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
                    <a href={`tel:${settings.contact_phone}`} className="hover:text-navy-primary font-medium">
                      {settings.contact_phone}
                    </a>
                  </div>
                )}
                {settings.contact_email && (
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-luxury-gold shrink-0" />
                    <a href={`mailto:${settings.contact_email}`} className="hover:text-navy-primary font-medium">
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
        </div>
      </section>
    </div>
  );
}

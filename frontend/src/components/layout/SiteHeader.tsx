"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import type { Locale, PublicSettings } from "@/types";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
  settings: PublicSettings;
}

export function SiteHeader({ locale, dict, settings }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: `/${locale}`, label: dict.nav.home, exact: true },
    { href: `/${locale}/about-us`, label: dict.nav.about },
    { href: `/${locale}/buy-property`, label: dict.nav.buy },
    { href: `/${locale}/sell-property`, label: dict.nav.sell },
    { href: `/${locale}/rent-property`, label: dict.nav.rent },
    { href: `/${locale}/land-and-plots`, label: dict.nav.land },
    { href: `/${locale}/contact-us`, label: dict.nav.contact },
  ];

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href || pathname === `${href}/`;
    return pathname.startsWith(href);
  };

  const phone = settings.contact_phone?.trim();
  const companyName =
    locale === "en" ? settings.company_name?.trim() || dict.brand.name : dict.brand.name;
  const displayTagline =
    locale === "en" ? settings.tagline || dict.brand.tagline : dict.brand.tagline;
  const displayAddress =
    locale !== "en" &&
    (!settings.office_address || settings.office_address.includes("Update full office address"))
      ? dict.brand.location
      : settings.office_address || dict.brand.location;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-border-subtle">
      {/* Top Luxury Utility Strip */}
      <div className="bg-navy-primary text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <span className="text-luxury-gold font-medium tracking-wide truncate">
              {displayTagline}
            </span>
            <span className="hidden md:inline text-white/40">|</span>
            <span className="hidden md:inline text-white/80 truncate">
              {displayAddress}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {phone ? (
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="hidden sm:inline-flex items-center gap-1.5 text-white hover:text-luxury-gold transition-colors font-medium"
              >
                <Phone className="w-3.5 h-3.5 text-luxury-gold" />
                <span>{phone}</span>
              </a>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-white/70">
                <Phone className="w-3.5 h-3.5 text-luxury-gold" />
                <span>{dict.brand.location}</span>
              </span>
            )}
            <Suspense fallback={<div className="w-20 h-6" />}>
              <LanguageSwitcher
                locale={locale}
                labels={dict.languages}
                enabledLocales={settings.enabled_languages}
                variant="light"
              />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <Link href={`/${locale}`} className="flex items-center gap-3 shrink-0 group">
          {settings.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logo_url}
              alt={companyName}
              className="h-10 w-auto object-contain"
            />
          ) : (
            <div className="w-10 h-10 rounded-md bg-navy-primary flex items-center justify-center border border-luxury-gold/60 group-hover:border-luxury-gold transition-colors">
              <span className="font-serif text-lg font-bold text-luxury-gold tracking-wider">
                JDS
              </span>
            </div>
          )}
          <div className="leading-tight">
            <div className="font-serif text-xl font-bold text-navy-primary tracking-tight">
              {companyName}
            </div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-ink-muted hidden sm:block">
              Real Estate Advisory
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Main Navigation">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors relative py-1 ${
                  active
                    ? "text-navy-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-luxury-gold"
                    : "text-ink-dark hover:text-navy-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={`/${locale}/contact-us#enquiry-form`}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-navy-primary text-white text-sm font-semibold hover:bg-navy-secondary border border-navy-primary hover:border-luxury-gold/60 transition-all shadow-xs"
          >
            {dict.nav.enquireNow}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-md text-navy-primary hover:bg-surface-grey transition-colors"
            aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border-subtle bg-white px-4 py-4 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-navy-primary text-white"
                    : "text-ink-dark hover:bg-surface-grey"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-border-subtle flex flex-col gap-2">
            {phone && (
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-border-subtle text-navy-primary text-sm font-semibold"
              >
                <Phone className="w-4 h-4 text-luxury-gold" />
                <span>{phone}</span>
              </a>
            )}
            <Link
              href={`/${locale}/contact-us#enquiry-form`}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center px-4 py-2.5 rounded-md bg-luxury-gold text-navy-primary text-sm font-semibold"
            >
              {dict.nav.enquireNow}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import type { Locale, PublicSettings } from "@/types";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
  settings: PublicSettings;
}

export function SiteFooter({ locale, dict, settings }: SiteFooterProps) {
  const companyName =
    locale === "en" ? settings.company_name?.trim() || dict.brand.name : dict.brand.name;
  const tagline =
    locale === "en" ? settings.tagline?.trim() || dict.brand.tagline : dict.brand.tagline;
  const phone = settings.contact_phone?.trim();
  const email = settings.contact_email?.trim();
  const address =
    locale !== "en" &&
    (!settings.office_address || settings.office_address.includes("Update full office address"))
      ? dict.brand.location
      : settings.office_address?.trim() || dict.brand.location;
  const footerAbout =
    locale === "en" ? settings.footer_about_text || dict.home.aboutLead : dict.home.aboutLead;
  const hours = settings.business_hours?.trim();
  const logoSrc = settings.logo_url?.trim() || "/images/jds-logo.png";

  const socialLinks = [
    { label: "Facebook", url: settings.facebook_url?.trim() },
    { label: "Instagram", url: settings.instagram_url?.trim() },
    { label: "YouTube", url: settings.youtube_url?.trim() },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-secondary text-white border-t-4 border-luxury-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1: Official Logo & Company Introduction */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}`}
              className="bg-white rounded-md p-1.5 inline-flex items-center justify-center border border-luxury-gold/50 shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoSrc}
                alt={companyName}
                width={56}
                height={56}
                className="h-13 w-13 object-contain"
              />
            </Link>
            <div>
              <h3 className="font-serif text-2xl font-bold text-white tracking-tight">
                {companyName}
              </h3>
              <p className="text-xs text-luxury-gold font-medium mt-0.5">{tagline}</p>
            </div>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            {footerAbout}
          </p>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-luxury-gold pb-2 mb-4 border-b border-white/10">
            {dict.footer.quickLinks}
          </h4>
          <ul className="space-y-2.5 text-sm text-white/85">
            <li>
              <Link href={`/${locale}`} className="hover:text-luxury-gold transition-colors">
                {dict.nav.home}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/about-us`} className="hover:text-luxury-gold transition-colors">
                {dict.nav.about}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/buy-property`} className="hover:text-luxury-gold transition-colors">
                {dict.nav.buy}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/sell-property`} className="hover:text-luxury-gold transition-colors">
                {dict.nav.sell}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/rent-property`} className="hover:text-luxury-gold transition-colors">
                {dict.nav.rent}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/contact-us`} className="hover:text-luxury-gold transition-colors">
                {dict.nav.contact}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Property Categories */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-luxury-gold pb-2 mb-4 border-b border-white/10">
            {dict.footer.categories}
          </h4>
          <ul className="space-y-2.5 text-sm text-white/85">
            <li>
              <Link href={`/${locale}/buy-property?category=flat,apartment`} className="hover:text-luxury-gold transition-colors">
                {dict.categories.flatsApartments}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/buy-property?category=villa,bungalow`} className="hover:text-luxury-gold transition-colors">
                {dict.categories.villasBungalows}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/buy-property?category=commercial`} className="hover:text-luxury-gold transition-colors">
                {dict.categories.commercial}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/land-and-plots?category=agricultural-land`} className="hover:text-luxury-gold transition-colors">
                {dict.categories.agriculturalLand}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/land-and-plots?category=na-plot`} className="hover:text-luxury-gold transition-colors">
                {dict.categories.naPlots}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/land-and-plots?category=farmhouse,farmhouse-plot`} className="hover:text-luxury-gold transition-colors">
                {dict.categories.farmhouses}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact Information & Socials */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-luxury-gold pb-2 mb-4 border-b border-white/10">
            {dict.footer.contactInfo}
          </h4>
          <div className="flex items-start gap-2.5 text-sm text-white/85">
            <MapPin className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />
            <span>{address}</span>
          </div>
          {phone && (
            <div className="flex items-center gap-2.5 text-sm text-white/85">
              <Phone className="w-4 h-4 text-luxury-gold shrink-0" />
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:text-luxury-gold transition-colors">
                {phone}
              </a>
            </div>
          )}
          {email && (
            <div className="flex items-center gap-2.5 text-sm text-white/85">
              <Mail className="w-4 h-4 text-luxury-gold shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-luxury-gold transition-colors">
                {email}
              </a>
            </div>
          )}
          {hours && (
            <div className="flex items-center gap-2.5 text-sm text-white/85">
              <Clock className="w-4 h-4 text-luxury-gold shrink-0" />
              <span>{hours}</span>
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="pt-3">
              <div className="text-xs uppercase tracking-wider text-white/60 mb-2">
                {dict.footer.followUs}
              </div>
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded border border-white/20 text-xs text-white/85 hover:border-luxury-gold hover:text-luxury-gold transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-navy-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
          <div>
            &copy; {year} {companyName}. {dict.footer.rights}
          </div>
          <div className="flex items-center gap-5">
            <Link href={`/${locale}/privacy-policy`} className="hover:text-luxury-gold transition-colors">
              {dict.footer.privacy}
            </Link>
            <Link href={`/${locale}/terms-and-conditions`} className="hover:text-luxury-gold transition-colors">
              {dict.footer.terms}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

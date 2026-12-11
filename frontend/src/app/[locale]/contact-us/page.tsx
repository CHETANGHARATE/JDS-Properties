import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getDictionary, resolveLocale } from "@/i18n/config";
import { getPublicSettings, getWebsitePage } from "@/lib/server-api";
import { buildBreadcrumbJsonLd, buildLocalizedMetadata, getSiteUrl } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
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
  const pageData = await getWebsitePage("contact_us", locale);

  return buildLocalizedMetadata({
    locale,
    pathWithoutLocale: "/contact-us",
    title: pageData?.seo_title || `${dict.nav.contact} | ${dict.brand.name}`,
    description: pageData?.seo_description || dict.home.contactSubtitle,
  });
}

export default async function ContactUsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = resolveLocale(rawLocale);
  const dict = getDictionary(locale);
  const [settings, pageData] = await Promise.all([
    getPublicSettings(locale),
    getWebsitePage("contact_us", locale),
  ]);

  const cms = (pageData?.content ?? {}) as Record<string, string>;
  const headline = cms.headline || dict.home.contactTitle;
  const subtext = cms.subtext || dict.home.contactSubtitle;
  const base = getSiteUrl();

  const phone = settings.contact_phone?.trim();
  const whatsapp = settings.whatsapp_number?.trim();
  const email = settings.contact_email?.trim();
  const address = settings.office_address?.trim() || dict.brand.location;
  const hours = settings.business_hours?.trim();

  return (
    <div className="bg-surface-grey min-h-screen">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.nav.home, url: `${base}/${locale}` },
          { name: dict.nav.contact, url: `${base}/${locale}/contact-us` },
        ])}
      />

      <section className="bg-navy-primary text-white py-12 border-b-4 border-luxury-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <h1 className="font-sans text-3xl sm:text-4xl font-bold">{headline}</h1>
          <p className="text-sm text-white/80 max-w-2xl">{subtext}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <Breadcrumbs
          items={[
            { label: dict.nav.home, href: `/${locale}` },
            { label: dict.nav.contact },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Office Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-5">
              <h2 className="font-sans text-2xl font-bold text-navy-primary">
                {dict.footer.contactInfo}
              </h2>

              <div className="space-y-4 text-sm text-ink-dark">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-ink-muted uppercase">Office</div>
                    <div>{address}</div>
                  </div>
                </div>

                {phone ? (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-ink-muted uppercase">Phone</div>
                      <a href={`tel:${phone.replace(/\s+/g, "")}`} className="font-semibold text-navy-primary">
                        {phone}
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 text-ink-muted">
                    <Phone className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
                    <span className="text-xs">{dict.forms.contactNotConfigured}</span>
                  </div>
                )}

                {whatsapp && (
                  <div className="flex items-start gap-3">
                    <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-ink-muted uppercase">WhatsApp</div>
                      <a
                        href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-navy-primary"
                      >
                        {whatsapp}
                      </a>
                    </div>
                  </div>
                )}

                {email && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-ink-muted uppercase">Email</div>
                      <a href={`mailto:${email}`} className="font-semibold text-navy-primary">
                        {email}
                      </a>
                    </div>
                  </div>
                )}

                {hours && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-ink-muted uppercase">Hours</div>
                      <div>{hours}</div>
                    </div>
                  </div>
                )}

                {settings.google_maps_url && (
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy-primary text-white text-xs font-semibold"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5 text-luxury-gold" />
                  </a>
                )}
              </div>
            </div>

            {/* Find Us on Map */}
            <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
              <div>
                <div className="h-0.5 w-10 bg-luxury-gold mb-2" />
                <h2 className="font-sans text-xl font-bold text-navy-primary">
                  Find Us on Map
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">Nashik, Maharashtra, India</p>
              </div>
              <div className="rounded-lg overflow-hidden border border-border-subtle bg-surface-grey">
                <iframe
                  title="JDS Properties Location Map — Nashik, Maharashtra, India"
                  src="https://maps.google.com/maps?q=Nashik,%20Maharashtra,%20India&t=&z=12&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-[300px] lg:h-[400px] border-0 block"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          {/* General Property Enquiry Form */}
          <div
            id="enquiry-form"
            className="lg:col-span-7 bg-white rounded-lg border border-border-subtle shadow-sm p-6 sm:p-8 space-y-4"
          >
            <div>
              <div className="h-0.5 w-12 bg-luxury-gold mb-2" />
              <h2 className="font-sans text-2xl font-bold text-navy-primary">
                {dict.home.ctaHeadline}
              </h2>
              <p className="text-sm text-ink-muted mt-1">{dict.home.ctaSubtext}</p>
            </div>
            <EnquiryForm locale={locale} dict={dict} />
          </div>
        </div>
      </div>
    </div>
  );
}

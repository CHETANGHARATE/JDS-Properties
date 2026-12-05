import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getDictionary, isValidLocale } from "@/i18n/config";
import { getPublicSettings } from "@/lib/server-api";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Locale } from "@/types";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const settings = await getPublicSettings(typedLocale);

  return (
    <div lang={typedLocale} className="min-h-screen flex flex-col bg-surface-white text-ink-dark">
      <JsonLd data={buildOrganizationJsonLd(settings)} />
      <JsonLd data={buildWebSiteJsonLd(typedLocale)} />
      <SiteHeader locale={typedLocale} dict={dict} settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={typedLocale} dict={dict} settings={settings} />
    </div>
  );
}

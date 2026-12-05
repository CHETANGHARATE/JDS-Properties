"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Globe } from "lucide-react";
import type { Locale } from "@/types";
import { SUPPORTED_LOCALES } from "@/i18n/config";

interface LanguageSwitcherProps {
  locale: Locale;
  labels: Record<Locale, string>;
  enabledLocales?: Locale[];
  alternateSlugs?: Record<Locale, string>;
  variant?: "light" | "dark";
}

export function LanguageSwitcher({
  locale,
  labels,
  enabledLocales,
  alternateSlugs,
  variant = "dark",
}: LanguageSwitcherProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const available = (enabledLocales?.length ? enabledLocales : SUPPORTED_LOCALES) as Locale[];

  const handleChange = (targetLocale: Locale) => {
    if (targetLocale === locale) return;

    document.cookie = `jds_locale=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;

    if (alternateSlugs && pathname.includes("/property/")) {
      const targetSlug = alternateSlugs[targetLocale] || alternateSlugs.en;
      router.push(`/${targetLocale}/property/${targetSlug}`);
      return;
    }

    const segments = pathname.split("/");
    if (segments.length > 1 && SUPPORTED_LOCALES.includes(segments[1] as Locale)) {
      segments[1] = targetLocale;
    } else {
      segments.splice(1, 0, targetLocale);
    }

    const nextPath = segments.join("/") || `/${targetLocale}`;
    const qs = searchParams.toString();
    router.push(qs ? `${nextPath}?${qs}` : nextPath);
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <Globe
        className={`w-4 h-4 ${variant === "light" ? "text-luxury-gold" : "text-luxury-gold"}`}
        aria-hidden="true"
      />
      <label htmlFor="jds-lang-select" className="sr-only">
        Language
      </label>
      <select
        id="jds-lang-select"
        value={locale}
        onChange={(e) => handleChange(e.target.value as Locale)}
        className={`text-xs sm:text-sm font-medium rounded-md px-2 py-1 border focus:outline-none focus:ring-2 focus:ring-luxury-gold cursor-pointer transition-colors ${
          variant === "light"
            ? "bg-navy-secondary/80 text-white border-white/20 hover:border-luxury-gold"
            : "bg-white text-navy-primary border-border-subtle hover:border-navy-primary"
        }`}
      >
        {available.map((loc) => (
          <option key={loc} value={loc} className="text-navy-primary bg-white">
            {labels[loc] ?? loc.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}

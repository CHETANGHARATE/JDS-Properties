import type { Locale } from "@/types";
import en from "./dictionaries/en.json";
import mr from "./dictionaries/mr.json";
import hi from "./dictionaries/hi.json";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "mr", "hi"] as const;
export const DEFAULT_LOCALE: Locale = "en";

export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = {
  en,
  mr: mr as Dictionary,
  hi: hi as Dictionary,
};

export function isValidLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}

export function resolveLocale(value?: string | null): Locale {
  if (value && isValidLocale(value)) {
    return value;
  }
  return DEFAULT_LOCALE;
}

/**
 * Deep-merges localized dictionary with English fallback so no key ever renders empty or raw.
 */
function mergeWithFallback<T extends Record<string, unknown>>(fallback: T, target: Partial<T>): T {
  const result: Record<string, unknown> = { ...fallback };
  for (const key of Object.keys(fallback)) {
    const fbVal = fallback[key];
    const tgtVal = target?.[key];
    if (tgtVal === undefined || tgtVal === null || tgtVal === "") {
      result[key] = fbVal;
    } else if (
      typeof fbVal === "object" &&
      fbVal !== null &&
      !Array.isArray(fbVal) &&
      typeof tgtVal === "object" &&
      tgtVal !== null &&
      !Array.isArray(tgtVal)
    ) {
      result[key] = mergeWithFallback(
        fbVal as Record<string, unknown>,
        tgtVal as Record<string, unknown>
      );
    } else {
      result[key] = tgtVal;
    }
  }
  return result as T;
}

export function getDictionary(locale: Locale): Dictionary {
  if (locale === "en") {
    return en;
  }
  return mergeWithFallback(en, dictionaries[locale] ?? en);
}

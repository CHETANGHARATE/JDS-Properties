import { describe, expect, it } from "vitest";
import { getDictionary, SUPPORTED_LOCALES } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";

function collectLeafValues(obj: Record<string, unknown>, prefix = ""): Array<[string, unknown]> {
  const entries: Array<[string, unknown]> = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      entries.push(...collectLeafValues(v as Record<string, unknown>, path));
    } else {
      entries.push([path, v]);
    }
  }
  return entries;
}

describe("Multilingual Dictionaries & Fallback", () => {
  it("provides complete non-empty translations for en, mr, and hi", () => {
    const enLeafs = collectLeafValues(getDictionary("en") as unknown as Record<string, unknown>);

    for (const locale of SUPPORTED_LOCALES) {
      const dict = getDictionary(locale) as unknown as Record<string, unknown>;
      const leafs = new Map(collectLeafValues(dict));

      for (const [key] of enLeafs) {
        const val = leafs.get(key);
        expect(val, `Missing or empty translation for ${locale}.${key}`).toBeTruthy();
      }
    }
  });

  it("builds hreflang alternates and canonical URLs across all 3 locales", () => {
    const meta = buildLocalizedMetadata({
      locale: "mr",
      pathWithoutLocale: "/buy-property",
      title: "Buy Property | JDS Properties",
      description: "Test description",
    });

    expect(meta.alternates?.canonical).toContain("/mr/buy-property");
    expect(meta.alternates?.languages).toMatchObject({
      en: expect.stringContaining("/en/buy-property"),
      mr: expect.stringContaining("/mr/buy-property"),
      hi: expect.stringContaining("/hi/buy-property"),
      "x-default": expect.stringContaining("/en/buy-property"),
    });
  });

  it("uses localized property alternate_slugs in hreflang metadata", () => {
    const meta = buildLocalizedMetadata({
      locale: "hi",
      pathWithoutLocale: "/property/flat-hi-jds-0001",
      title: "2 BHK Flat",
      description: "Desc",
      alternateSlugs: {
        en: "flat-en-jds-0001",
        mr: "flat-mr-jds-0001",
        hi: "flat-hi-jds-0001",
      },
    });

    expect(meta.alternates?.languages).toMatchObject({
      en: expect.stringContaining("/en/property/flat-en-jds-0001"),
      mr: expect.stringContaining("/mr/property/flat-mr-jds-0001"),
      hi: expect.stringContaining("/hi/property/flat-hi-jds-0001"),
    });
  });
});

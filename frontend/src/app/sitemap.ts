import type { MetadataRoute } from "next";
import { SUPPORTED_LOCALES } from "@/i18n/config";
import { getProperties } from "@/lib/server-api";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const staticPaths = [
    "",
    "/about-us",
    "/buy-property",
    "/sell-property",
    "/rent-property",
    "/land-and-plots",
    "/contact-us",
    "/privacy-policy",
    "/terms-and-conditions",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of SUPPORTED_LOCALES) {
    for (const path of staticPaths) {
      entries.push({
        url: `${base}/${locale}${path}`,
        changeFrequency: path === "" || path.includes("property") ? "daily" : "monthly",
        priority: path === "" ? 1.0 : 0.8,
      });
    }
  }

  // Include published properties in all 3 locales
  const propertiesRes = await getProperties("en", { per_page: 100 });
  for (const prop of propertiesRes.data) {
    for (const locale of SUPPORTED_LOCALES) {
      const slug = prop.alternate_slugs?.[locale] || prop.slug;
      entries.push({
        url: `${base}/${locale}/property/${slug}`,
        lastModified: prop.updated_at ? new Date(prop.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }
  }

  return entries;
}

import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/en/", "/mr/", "/hi/"],
        disallow: ["/admin/", "/api/", "/sanctum/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}

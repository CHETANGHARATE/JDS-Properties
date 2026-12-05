import type {
  ApiResponse,
  LocationItem,
  PaginatedResponse,
  PropertyCategory,
  PropertyItem,
  PublicSettings,
  WebsitePageData,
  Locale,
} from "@/types";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

async function fetchJson<T>(path: string, locale: Locale = "en"): Promise<T | null> {
  try {
    const separator = path.includes("?") ? "&" : "?";
    const url = `${BACKEND_URL}/api/v1${path}${separator}locale=${locale}`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "X-Locale": locale,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getPublicSettings(locale: Locale = "en"): Promise<PublicSettings> {
  const res = await fetchJson<ApiResponse<PublicSettings>>("/settings/public", locale);
  return res?.data ?? {
    company_name: "JDS Properties",
    tagline: "Building Trust, Creating Opportunities.",
    office_address: "Maharashtra, India",
    default_language: "en",
    enabled_languages: ["en", "mr", "hi"],
  };
}

export async function getWebsitePage(pageKey: string, locale: Locale = "en"): Promise<WebsitePageData | null> {
  const res = await fetchJson<ApiResponse<WebsitePageData>>(`/pages/${pageKey}`, locale);
  return res?.data ?? null;
}

export async function getPropertyCategories(locale: Locale = "en"): Promise<PropertyCategory[]> {
  const res = await fetchJson<ApiResponse<PropertyCategory[]>>("/property-categories", locale);
  return res?.data ?? [];
}

export async function getLocations(locale: Locale = "en"): Promise<LocationItem[]> {
  const res = await fetchJson<ApiResponse<LocationItem[]>>("/locations", locale);
  return res?.data ?? [];
}

export async function getFeaturedProperties(locale: Locale = "en", limit = 6): Promise<PropertyItem[]> {
  const res = await fetchJson<ApiResponse<PropertyItem[]>>(`/featured-properties?limit=${limit}`, locale);
  return res?.data ?? [];
}

export async function getLatestProperties(locale: Locale = "en", limit = 6): Promise<PropertyItem[]> {
  const res = await fetchJson<ApiResponse<PropertyItem[]>>(`/latest-properties?limit=${limit}`, locale);
  return res?.data ?? [];
}

export async function getProperties(
  locale: Locale = "en",
  params: Record<string, string | number | undefined> = {}
): Promise<PaginatedResponse<PropertyItem>> {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      qs.set(key, String(value));
    }
  });
  const query = qs.toString();
  const path = query ? `/properties?${query}` : "/properties";
  const res = await fetchJson<PaginatedResponse<PropertyItem>>(path, locale);
  return (
    res ?? {
      success: false,
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 12, total: 0 },
    }
  );
}

export async function getPropertyBySlug(
  slug: string,
  locale: Locale = "en"
): Promise<{ property: PropertyItem; similar: PropertyItem[] } | null> {
  const res = await fetchJson<{
    success: boolean;
    data: PropertyItem;
    similar_properties?: PropertyItem[];
  }>(`/properties/${encodeURIComponent(slug)}`, locale);

  if (!res?.data) {
    return null;
  }

  return {
    property: res.data,
    similar: res.similar_properties ?? [],
  };
}

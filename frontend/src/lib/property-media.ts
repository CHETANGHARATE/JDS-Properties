import type { PropertyImageItem, PropertyItem } from "@/types";

export const DEMO_PROPERTY_CODES = new Set([
  "JDS-0001",
  "JDS-0002",
  "JDS-0003",
  "JDS-0004",
  "JDS-0005",
  "JDS-0006",
  "JDS-0007",
  "JDS-0008",
  "JDS-0009",
  "JDS-0010",
  "JDS-0011",
  "JDS-0012",
]);

const DEMO_IMAGE_BY_CODE: Record<string, { primary: string; secondary: string[] }> = {
  "JDS-0001": {
    primary: "/images/properties/jds-0001.jpg",
    secondary: ["/images/categories/residential-apartments.jpg", "/images/hero/hero-penthouse.jpg"],
  },
  "JDS-0002": {
    primary: "/images/properties/jds-0002.jpg",
    secondary: ["/images/hero/hero-villa.jpg", "/images/categories/luxury-villas.jpg"],
  },
  "JDS-0003": {
    primary: "/images/properties/jds-0003.jpg",
    secondary: ["/images/hero/hero-commercial.jpg", "/images/categories/commercial-properties.jpg"],
  },
  "JDS-0004": {
    primary: "/images/properties/jds-0004.jpg",
    secondary: ["/images/categories/residential-plots.jpg", "/images/hero/hero-land.jpg"],
  },
  "JDS-0005": {
    primary: "/images/properties/jds-0005.jpg",
    secondary: ["/images/categories/agricultural-land.jpg", "/images/hero/hero-land.jpg"],
  },
  "JDS-0006": {
    primary: "/images/properties/jds-0006.jpg",
    secondary: ["/images/categories/residential-apartments.jpg", "/images/hero/hero-property.jpg"],
  },
  "JDS-0007": {
    primary: "/images/properties/jds-0007.jpg",
    secondary: ["/images/hero/hero-penthouse.jpg", "/images/categories/residential-apartments.jpg"],
  },
  "JDS-0008": {
    primary: "/images/properties/jds-0008.jpg",
    secondary: ["/images/categories/luxury-villas.jpg", "/images/hero/hero-villa.jpg"],
  },
  "JDS-0009": {
    primary: "/images/properties/jds-0009.jpg",
    secondary: ["/images/categories/commercial-properties.jpg", "/images/hero/hero-commercial.jpg"],
  },
  "JDS-0010": {
    primary: "/images/properties/jds-0010.jpg",
    secondary: ["/images/categories/independent-houses.jpg", "/images/about-estate.jpg"],
  },
  "JDS-0011": {
    primary: "/images/properties/jds-0011.jpg",
    secondary: ["/images/hero/hero-land.jpg", "/images/categories/independent-houses.jpg"],
  },
  "JDS-0012": {
    primary: "/images/properties/jds-0012.jpg",
    secondary: ["/images/categories/residential-plots.jpg", "/images/hero/hero-land.jpg"],
  },
};

const CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  flat: "/images/categories/residential-apartments.jpg",
  apartment: "/images/categories/residential-apartments.jpg",
  villa: "/images/categories/luxury-villas.jpg",
  bungalow: "/images/categories/independent-houses.jpg",
  residential: "/images/categories/independent-houses.jpg",
  commercial: "/images/categories/commercial-properties.jpg",
  "na-plot": "/images/categories/residential-plots.jpg",
  "farmhouse-plot": "/images/categories/residential-plots.jpg",
  "agricultural-land": "/images/categories/agricultural-land.jpg",
  farmhouse: "/images/properties/jds-0011.jpg",
};

export function isSampleListing(propertyCode: string): boolean {
  return DEMO_PROPERTY_CODES.has(propertyCode.toUpperCase());
}

/**
 * Resolves the primary card image for a property.
 * Always prioritizes real admin-uploaded images from the API; falls back cleanly
 * to distinct HD showcase images for seeded sample properties or by category.
 */
export function resolvePropertyCardImage(property: PropertyItem): string {
  const uploaded = property.primary_image?.thumbnail_url || property.primary_image?.url;
  if (uploaded) {
    return uploaded;
  }

  const mapped = DEMO_IMAGE_BY_CODE[property.property_code.toUpperCase()];
  if (mapped) {
    return mapped.primary;
  }

  const categorySlug = property.category?.slug ?? "";
  return CATEGORY_FALLBACK_IMAGE[categorySlug] || "/images/about-estate.jpg";
}

/**
 * Resolves the ordered gallery image list for a property detail page.
 * Preserves all admin-uploaded images when present; otherwise returns curated showcase frames.
 */
export function resolvePropertyGalleryImages(property: PropertyItem): PropertyImageItem[] {
  if (property.images && property.images.length > 0) {
    return property.images;
  }

  const mapped = DEMO_IMAGE_BY_CODE[property.property_code.toUpperCase()];
  const primary = mapped?.primary || resolvePropertyCardImage(property);
  const paths = mapped ? [mapped.primary, ...mapped.secondary] : [primary];

  return paths.map((src, index) => ({
    id: index + 1,
    url: src,
    thumbnail_url: src,
    alt_text: `${property.title} — View ${index + 1}`,
    is_primary: index === 0,
    sort_order: index + 1,
  }));
}

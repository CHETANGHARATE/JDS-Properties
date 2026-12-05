export type Locale = "en" | "mr" | "hi";

export interface PublicSettings {
  company_name?: string;
  tagline?: string;
  logo_url?: string;
  favicon_url?: string;
  contact_phone?: string;
  whatsapp_number?: string;
  contact_email?: string;
  office_address?: string;
  business_hours?: string;
  google_maps_url?: string;
  facebook_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  default_language?: Locale;
  enabled_languages?: Locale[];
  default_seo_title?: string;
  default_seo_description?: string;
  footer_about_text?: string;
}

export interface PropertyCategory {
  id: number;
  slug: string;
  category_group: "residential" | "commercial" | "land";
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  name: string;
  localized_slug: string;
  description: string;
  properties_count?: number;
  translations?: Record<string, { name: string; slug?: string; description?: string }>;
}

export interface LocationItem {
  id: number;
  name: string;
  area_locality: string | null;
  city: string;
  district: string | null;
  state: string;
  pin_code: string | null;
  slug: string;
  is_active: boolean;
  properties_count?: number;
}

export interface AmenityItem {
  id: number;
  slug: string;
  icon: string | null;
  category_group: string;
  name: string;
  translations?: Record<string, { name: string }>;
}

export interface PropertyImageItem {
  id: number;
  url: string;
  thumbnail_url: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface PropertyItem {
  id: number;
  property_code: string;
  listing_type: "sale" | "rent";
  property_category_id: number;
  property_subcategory: string | null;
  location_id: number | null;
  category: PropertyCategory | null;
  location: LocationItem | null;
  locale: Locale;
  title: string;
  slug: string;
  description: string;
  seo_title: string;
  seo_description: string;
  alternate_slugs: Record<Locale, string>;
  price: number | null;
  price_unit: string | null;
  price_formatted: string;
  is_price_negotiable: boolean;
  address: string | null;
  area_locality: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  pin_code: string | null;
  google_maps_url: string | null;
  latitude: number | null;
  longitude: number | null;
  property_area: number | null;
  property_area_unit: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  balconies: number | null;
  furnishing_status: string | null;
  floor_number: string | null;
  total_floors: number | null;
  facing: string | null;
  parking: string | null;
  land_area: number | null;
  land_area_unit: string | null;
  road_access: string | null;
  land_type: string | null;
  water_availability: string | null;
  electricity_availability: string | null;
  land_documents_info: string | null;
  primary_image: PropertyImageItem | null;
  images: PropertyImageItem[];
  video_url: string | null;
  amenities: AmenityItem[];
  availability_status: string;
  status: "draft" | "published" | "unpublished" | "sold" | "rented";
  is_featured: boolean;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  translations?: Record<
    string,
    {
      title: string;
      slug?: string;
      description?: string;
      seo_title?: string;
      seo_description?: string;
    }
  >;
}

export interface WebsitePageData {
  id: number;
  page_key: string;
  is_active: boolean;
  locale: Locale;
  title: string;
  content: Record<string, unknown>;
  seo_title: string;
  seo_description: string;
  translations?: Record<
    string,
    {
      title: string;
      content_json: Record<string, unknown>;
      seo_title?: string;
      seo_description?: string;
    }
  >;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

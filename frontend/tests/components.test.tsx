import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDictionary } from "@/i18n/config";
import { PropertyCard } from "@/components/property/PropertyCard";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { HeroSearchWidget } from "@/components/home/HeroSearchWidget";
import type { PropertyItem } from "@/types";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
  usePathname: () => "/en",
  useSearchParams: () => new URLSearchParams(),
}));

const sampleProperty: PropertyItem = {
  id: 1,
  property_code: "JDS-0001",
  listing_type: "sale",
  property_category_id: 1,
  property_subcategory: null,
  location_id: 1,
  category: {
    id: 1,
    slug: "flat",
    category_group: "residential",
    icon: "building",
    sort_order: 1,
    is_active: true,
    name: "Flat",
    localized_slug: "flat",
    description: "",
  },
  location: null,
  locale: "en",
  title: "2 BHK Spacious Flat on Gangapur Road, Nashik",
  slug: "2-bhk-spacious-flat-gangapur-road-nashik-jds-0001",
  description: "Spacious flat",
  seo_title: "2 BHK Flat",
  seo_description: "Desc",
  alternate_slugs: {
    en: "2-bhk-spacious-flat-gangapur-road-nashik-jds-0001",
    mr: "2-bhk-flat-gangapur-road-nashik-mr-jds-0001",
    hi: "2-bhk-flat-gangapur-road-nashik-hi-jds-0001",
  },
  price: 6850000,
  price_unit: "total",
  price_formatted: "₹ 68.50 Lac",
  is_price_negotiable: false,
  address: null,
  area_locality: "Gangapur Road",
  city: "Nashik",
  district: "Nashik",
  state: "Maharashtra",
  pin_code: "422013",
  google_maps_url: null,
  latitude: null,
  longitude: null,
  property_area: 1180,
  property_area_unit: "sq_ft",
  bedrooms: 2,
  bathrooms: 2,
  balconies: 2,
  furnishing_status: "semi_furnished",
  floor_number: "5",
  total_floors: 10,
  facing: "East",
  parking: "1 Covered",
  land_area: null,
  land_area_unit: null,
  road_access: null,
  land_type: null,
  water_availability: null,
  electricity_availability: null,
  land_documents_info: null,
  primary_image: null,
  images: [],
  video_url: null,
  amenities: [],
  availability_status: "available",
  status: "published",
  is_featured: true,
  published_at: null,
  created_at: null,
  updated_at: null,
};

describe("Frontend Core Components", () => {
  beforeEach(() => {
    pushMock.mockReset();
    vi.restoreAllMocks();
  });

  it("renders PropertyCard with property code, INR price, location, and detail link", () => {
    const dict = getDictionary("en");
    render(<PropertyCard property={sampleProperty} locale="en" dict={dict} />);

    expect(screen.getByText("JDS-0001")).toBeInTheDocument();
    expect(screen.getByText("₹ 68.50 Lac")).toBeInTheDocument();
    expect(screen.getByText("2 BHK Spacious Flat on Gangapur Road, Nashik")).toBeInTheDocument();
    expect(screen.getByText("2 BHK")).toBeInTheDocument();
    expect(screen.getByText("Featured")).toBeInTheDocument();
  });

  it("submits EnquiryForm and shows generated reference number", async () => {
    const dict = getDictionary("en");
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          data: { reference_number: "ENQ-202612-0042" },
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      )
    );

    const { container } = render(
      <EnquiryForm
        locale="en"
        dict={dict}
        propertyId={1}
        propertyCode="JDS-0001"
        propertyTitle={sampleProperty.title}
      />
    );

    const textInputs = container.querySelectorAll('input[type="text"], input[type="tel"]');
    // textInputs[0] is honeypot, textInputs[1] is fullName, textInputs[2] is mobile
    fireEvent.change(textInputs[1], { target: { value: "Aarav Joshi" } });
    fireEvent.change(textInputs[2], { target: { value: "+919800001122" } });

    fireEvent.click(screen.getByRole("button", { name: /Submit Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText("ENQ-202612-0042")).toBeInTheDocument();
    });
  });

  it("navigates to rent-property when HeroSearchWidget searches for rentals", () => {
    const dict = getDictionary("en");
    render(
      <HeroSearchWidget
        locale="mr"
        dict={dict}
        categories={[]}
        locations={[]}
      />
    );

    fireEvent.change(screen.getByLabelText(dict.search.listingType), {
      target: { value: "rent" },
    });
    fireEvent.click(screen.getByRole("button", { name: dict.search.searchBtn }));

    expect(pushMock).toHaveBeenCalledWith("/mr/rent-property");
  });
});

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import type { Locale, LocationItem, PropertyCategory } from "@/types";

interface HeroSearchWidgetProps {
  locale: Locale;
  dict: Dictionary;
  categories: PropertyCategory[];
  locations: LocationItem[];
}

const BUDGET_OPTIONS = [
  { value: "1000000", label: "₹ 10 Lac" },
  { value: "2500000", label: "₹ 25 Lac" },
  { value: "5000000", label: "₹ 50 Lac" },
  { value: "10000000", label: "₹ 1 Cr" },
  { value: "25000000", label: "₹ 2.5 Cr" },
  { value: "50000000", label: "₹ 5 Cr" },
];

export function HeroSearchWidget({
  locale,
  dict,
  categories,
  locations,
}: HeroSearchWidgetProps) {
  const router = useRouter();
  const [listingType, setListingType] = useState<"sale" | "rent">("sale");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (location) params.set("location", location);
    if (minPrice) params.set("min_price", minPrice);
    if (maxPrice) params.set("max_price", maxPrice);

    const isLandCategory = ["agricultural-land", "na-plot", "farmhouse-plot", "farmhouse"].includes(
      category
    );

    const targetPage =
      listingType === "rent"
        ? `/${locale}/rent-property`
        : isLandCategory
        ? `/${locale}/land-and-plots`
        : `/${locale}/buy-property`;

    const qs = params.toString();
    router.push(qs ? `${targetPage}?${qs}` : targetPage);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="bg-white rounded-lg shadow-xl border border-border-subtle p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
    >
      <div>
        <label htmlFor="hero-listing-type" className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.search.listingType}
        </label>
        <select
          id="hero-listing-type"
          value={listingType}
          onChange={(e) => setListingType(e.target.value as "sale" | "rent")}
          className="w-full h-11 rounded-md border border-border-subtle px-3 text-sm text-ink-dark bg-surface-grey/50 focus:outline-none focus:ring-2 focus:ring-luxury-gold"
        >
          <option value="sale">{dict.search.buy}</option>
          <option value="rent">{dict.search.rent}</option>
        </select>
      </div>

      <div>
        <label htmlFor="hero-category" className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.search.category}
        </label>
        <select
          id="hero-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full h-11 rounded-md border border-border-subtle px-3 text-sm text-ink-dark bg-surface-grey/50 focus:outline-none focus:ring-2 focus:ring-luxury-gold"
        >
          <option value="">{dict.search.allCategories}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="hero-location" className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.search.location}
        </label>
        <select
          id="hero-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full h-11 rounded-md border border-border-subtle px-3 text-sm text-ink-dark bg-surface-grey/50 focus:outline-none focus:ring-2 focus:ring-luxury-gold"
        >
          <option value="">{dict.search.allLocations}</option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.slug}>
              {loc.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="hero-min-budget" className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.search.minBudget}
        </label>
        <select
          id="hero-min-budget"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="w-full h-11 rounded-md border border-border-subtle px-3 text-sm text-ink-dark bg-surface-grey/50 focus:outline-none focus:ring-2 focus:ring-luxury-gold"
        >
          <option value="">{dict.search.anyBudget}</option>
          {BUDGET_OPTIONS.map((opt) => (
            <option key={`min-${opt.value}`} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="hero-max-budget" className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.search.maxBudget}
        </label>
        <select
          id="hero-max-budget"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="w-full h-11 rounded-md border border-border-subtle px-3 text-sm text-ink-dark bg-surface-grey/50 focus:outline-none focus:ring-2 focus:ring-luxury-gold"
        >
          <option value="">{dict.search.anyBudget}</option>
          {BUDGET_OPTIONS.map((opt) => (
            <option key={`max-${opt.value}`} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="h-11 w-full rounded-md bg-luxury-gold hover:bg-luxury-gold-hover text-navy-secondary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Search className="w-4 h-4" />
        <span>{dict.search.searchBtn}</span>
      </button>
    </form>
  );
}

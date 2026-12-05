"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import type { Dictionary } from "@/i18n/config";
import type {
  LocationItem,
  PaginatedResponse,
  PropertyCategory,
  PropertyItem,
  Locale,
} from "@/types";
import { PropertyCard } from "./PropertyCard";

export type ListingExplorerMode = "buy" | "rent" | "land";

interface PropertyListingExplorerProps {
  mode: ListingExplorerMode;
  locale: Locale;
  dict: Dictionary;
  categories: PropertyCategory[];
  locations: LocationItem[];
  initialResult: PaginatedResponse<PropertyItem>;
}

const LAND_SLUGS = ["agricultural-land", "na-plot", "farmhouse-plot", "farmhouse"];

export function PropertyListingExplorer({
  mode,
  locale,
  dict,
  categories,
  locations,
  initialResult,
}: PropertyListingExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("min_price") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max_price") || "");
  const [bedrooms, setBedrooms] = useState(searchParams.get("bedrooms") || "");
  const [bathrooms, setBathrooms] = useState(searchParams.get("bathrooms") || "");
  const [minArea, setMinArea] = useState(searchParams.get("min_area") || "");
  const [maxArea, setMaxArea] = useState(searchParams.get("max_area") || "");
  const [areaUnit, setAreaUnit] = useState(searchParams.get("area_unit") || "");
  const [furnishing, setFurnishing] = useState(searchParams.get("furnishing") || "");
  const [availability, setAvailability] = useState(searchParams.get("availability") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "latest");
  const [page, setPage] = useState(Number(searchParams.get("page") || "1"));

  const [result, setResult] = useState<PaginatedResponse<PropertyItem>>(initialResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const visibleCategories =
    mode === "land"
      ? categories.filter((c) => c.category_group === "land" || LAND_SLUGS.includes(c.slug))
      : categories;

  const buildQueryParams = (targetPage: number) => {
    const qs = new URLSearchParams();
    if (mode === "buy") qs.set("listing_type", "sale");
    if (mode === "rent") qs.set("listing_type", "rent");
    if (mode === "land") {
      qs.set("category_group", "land");
    }

    if (category) qs.set("category", category);
    if (location) qs.set("location", location);
    if (minPrice) qs.set("min_price", minPrice);
    if (maxPrice) qs.set("max_price", maxPrice);
    if (bedrooms) qs.set("bedrooms", bedrooms);
    if (bathrooms) qs.set("bathrooms", bathrooms);
    if (minArea) qs.set("min_area", minArea);
    if (maxArea) qs.set("max_area", maxArea);
    if (areaUnit) qs.set("area_unit", areaUnit);
    if (furnishing) qs.set("furnishing", furnishing);
    if (availability) qs.set("availability", availability);
    if (search.trim()) qs.set("search", search.trim());
    if (sort && sort !== "latest") qs.set("sort", sort);
    if (targetPage > 1) qs.set("page", String(targetPage));
    return qs;
  };

  const fetchFiltered = async (targetPage = 1) => {
    setLoading(true);
    setError(null);
    setPage(targetPage);

    const apiParams = buildQueryParams(targetPage);
    apiParams.set("locale", locale);
    apiParams.set("per_page", "9");

    // Reflect filter state cleanly in browser URL without listing_type/category_group internal params
    const urlParams = new URLSearchParams();
    for (const [k, v] of apiParams.entries()) {
      if (!["listing_type", "category_group", "locale", "per_page"].includes(k)) {
        urlParams.set(k, v);
      }
    }
    const urlQs = urlParams.toString();
    const basePath =
      mode === "rent"
        ? `/${locale}/rent-property`
        : mode === "land"
        ? `/${locale}/land-and-plots`
        : `/${locale}/buy-property`;
    router.replace(urlQs ? `${basePath}?${urlQs}` : basePath, { scroll: false });

    try {
      const data = await apiRequest<PaginatedResponse<PropertyItem>>(
        `/properties?${apiParams.toString()}`,
        { locale }
      );
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load properties.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasInteracted) return;
    const timer = setTimeout(() => {
      void fetchFiltered(1);
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setHasInteracted(true);
    void fetchFiltered(1);
  };

  const handleReset = () => {
    setLocation("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
    setBathrooms("");
    setMinArea("");
    setMaxArea("");
    setAreaUnit("");
    setFurnishing("");
    setAvailability("");
    setSearch("");
    setSort("latest");
    setHasInteracted(true);
    setTimeout(() => {
      void fetchFiltered(1);
    }, 0);
  };

  return (
    <div className="space-y-8">
      {/* Filter Panel */}
      <form
        onSubmit={handleApply}
        className="bg-white rounded-lg border border-border-subtle p-5 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-subtle">
          <div className="flex items-center gap-2 text-sm font-semibold text-navy-primary">
            <SlidersHorizontal className="w-4 h-4 text-luxury-gold" />
            <span>{dict.search.searchBtn}</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-navy-primary cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{dict.search.resetFilters}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              {dict.search.searchBtn}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={dict.search.locationPlaceholder}
                className="w-full h-10 rounded-md border border-border-subtle pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              {dict.search.location}
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
            >
              <option value="">{dict.search.allLocations}</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.slug}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Property / Land Category */}
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              {dict.search.category}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
            >
              <option value="">{dict.search.allCategories}</option>
              {visibleCategories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price / Rent Range */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                {dict.search.minBudget}
              </label>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min ₹"
                className="w-full h-10 rounded-md border border-border-subtle px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                {dict.search.maxBudget}
              </label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max ₹"
                className="w-full h-10 rounded-md border border-border-subtle px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
              />
            </div>
          </div>

          {/* Mode-specific filters */}
          {mode === "buy" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  {dict.property.bedrooms}
                </label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                >
                  <option value="">{dict.search.anyBudget}</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  {dict.property.bathrooms}
                </label>
                <select
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                >
                  <option value="">{dict.search.anyBudget}</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  Min {dict.property.area} (sq.ft)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minArea}
                  onChange={(e) => setMinArea(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                />
              </div>
            </>
          )}

          {mode === "rent" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  {dict.property.bedrooms}
                </label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                >
                  <option value="">{dict.search.anyBudget}</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  {dict.property.furnishing}
                </label>
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                >
                  <option value="">{dict.search.anyBudget}</option>
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi_furnished">Semi-Furnished</option>
                  <option value="fully_furnished">Fully Furnished</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  {dict.property.availability}
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                >
                  <option value="">{dict.search.anyBudget}</option>
                  <option value="available">Available</option>
                  <option value="immediate">Immediate</option>
                </select>
              </div>
            </>
          )}

          {mode === "land" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  Min {dict.property.landArea}
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={minArea}
                  onChange={(e) => setMinArea(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  Max {dict.property.landArea}
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={maxArea}
                  onChange={(e) => setMaxArea(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  Area Unit
                </label>
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value)}
                  className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
                >
                  <option value="">{dict.search.anyBudget}</option>
                  <option value="sq_ft">Sq.Ft</option>
                  <option value="guntha">Guntha</option>
                  <option value="acre">Acre</option>
                  <option value="hectare">Hectare</option>
                </select>
              </div>
            </>
          )}

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full h-10 rounded-md bg-navy-primary hover:bg-navy-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-luxury-gold" />
              <span>{dict.search.searchBtn}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Result Count & Sort Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          {dict.property.showingResults}:{" "}
          <span className="font-semibold text-navy-primary">{result.meta.total}</span>
        </p>

        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => {
              setHasInteracted(true);
              setSort(e.target.value);
            }}
            aria-label="Sort properties"
            className="h-9 rounded-md border border-border-subtle px-3 text-xs sm:text-sm bg-white text-navy-primary focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          >
            <option value="latest">{dict.property.sortLatest}</option>
            <option value="price_asc">{dict.property.sortPriceAsc}</option>
            <option value="price_desc">{dict.property.sortPriceDesc}</option>
          </select>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-lg border border-border-subtle bg-white overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-surface-grey" />
              <div className="p-5 space-y-3">
                <div className="h-5 w-1/3 bg-surface-grey rounded" />
                <div className="h-6 w-3/4 bg-surface-grey rounded" />
                <div className="h-4 w-1/2 bg-surface-grey rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => void fetchFiltered(page)}
            className="px-4 py-2 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && result.data.length === 0 && (
        <div className="rounded-lg border border-border-subtle bg-surface-grey/50 p-12 text-center space-y-3">
          <h3 className="font-serif text-2xl font-bold text-navy-primary">
            {dict.property.noResults}
          </h3>
          <p className="text-sm text-ink-muted max-w-md mx-auto">{dict.property.noResultsHint}</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-luxury-gold" />
            <span>{dict.search.resetFilters}</span>
          </button>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && result.data.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {result.data.map((property) => (
            <PropertyCard key={property.id} property={property} locale={locale} dict={dict} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {result.meta.last_page > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => {
              setHasInteracted(true);
              void fetchFiltered(page - 1);
            }}
            className="h-9 px-3 rounded-md border border-border-subtle bg-white text-sm text-navy-primary disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs sm:text-sm font-medium text-ink-dark px-3">
            {result.meta.current_page} / {result.meta.last_page}
          </span>
          <button
            type="button"
            disabled={page >= result.meta.last_page || loading}
            onClick={() => {
              setHasInteracted(true);
              void fetchFiltered(page + 1);
            }}
            className="h-9 px-3 rounded-md border border-border-subtle bg-white text-sm text-navy-primary disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

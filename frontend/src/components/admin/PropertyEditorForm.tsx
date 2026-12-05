"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Save, Star, Trash2, Upload } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import type {
  AmenityItem,
  LocationItem,
  PropertyCategory,
  PropertyImageItem,
  PropertyItem,
} from "@/types";

interface PropertyEditorFormProps {
  existingProperty?: PropertyItem;
}

type LangKey = "en" | "mr" | "hi";

interface TranslationFields {
  title: string;
  slug: string;
  description: string;
  seo_title: string;
  seo_description: string;
}

const EMPTY_TRANS: TranslationFields = {
  title: "",
  slug: "",
  description: "",
  seo_title: "",
  seo_description: "",
};

export function PropertyEditorForm({ existingProperty }: PropertyEditorFormProps) {
  const router = useRouter();
  const isEdit = Boolean(existingProperty);

  const [categories, setCategories] = useState<PropertyCategory[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [amenities, setAmenities] = useState<AmenityItem[]>([]);

  const [activeLang, setActiveLang] = useState<LangKey>("en");
  const [listingType, setListingType] = useState<"sale" | "rent">(
    existingProperty?.listing_type ?? "sale"
  );
  const [categoryId, setCategoryId] = useState<number>(
    existingProperty?.property_category_id ?? 0
  );
  const [locationId, setLocationId] = useState<string>(
    existingProperty?.location_id ? String(existingProperty.location_id) : ""
  );
  const [price, setPrice] = useState(
    existingProperty?.price !== null && existingProperty?.price !== undefined
      ? String(existingProperty.price)
      : ""
  );
  const [priceUnit, setPriceUnit] = useState(existingProperty?.price_unit ?? "total");
  const [isNegotiable, setIsNegotiable] = useState(existingProperty?.is_price_negotiable ?? false);
  const [status, setStatus] = useState<PropertyItem["status"]>(
    existingProperty?.status ?? "draft"
  );
  const [isFeatured, setIsFeatured] = useState(existingProperty?.is_featured ?? false);
  const [availabilityStatus, setAvailabilityStatus] = useState(
    existingProperty?.availability_status ?? "available"
  );
  const [videoUrl, setVideoUrl] = useState(existingProperty?.video_url ?? "");

  // Location fields
  const [address, setAddress] = useState(existingProperty?.address ?? "");
  const [areaLocality, setAreaLocality] = useState(existingProperty?.area_locality ?? "");
  const [city, setCity] = useState(existingProperty?.city ?? "");
  const [district, setDistrict] = useState(existingProperty?.district ?? "");
  const [stateVal, setStateVal] = useState(existingProperty?.state ?? "Maharashtra");
  const [pinCode, setPinCode] = useState(existingProperty?.pin_code ?? "");
  const [googleMapsUrl, setGoogleMapsUrl] = useState(existingProperty?.google_maps_url ?? "");

  // Built specs
  const [propertyArea, setPropertyArea] = useState(
    existingProperty?.property_area ? String(existingProperty.property_area) : ""
  );
  const [propertyAreaUnit, setPropertyAreaUnit] = useState(
    existingProperty?.property_area_unit ?? "sq_ft"
  );
  const [bedrooms, setBedrooms] = useState(
    existingProperty?.bedrooms !== null && existingProperty?.bedrooms !== undefined
      ? String(existingProperty.bedrooms)
      : ""
  );
  const [bathrooms, setBathrooms] = useState(
    existingProperty?.bathrooms !== null && existingProperty?.bathrooms !== undefined
      ? String(existingProperty.bathrooms)
      : ""
  );
  const [balconies, setBalconies] = useState(
    existingProperty?.balconies !== null && existingProperty?.balconies !== undefined
      ? String(existingProperty.balconies)
      : ""
  );
  const [furnishingStatus, setFurnishingStatus] = useState(
    existingProperty?.furnishing_status ?? ""
  );
  const [floorNumber, setFloorNumber] = useState(existingProperty?.floor_number ?? "");
  const [totalFloors, setTotalFloors] = useState(
    existingProperty?.total_floors ? String(existingProperty.total_floors) : ""
  );
  const [facing, setFacing] = useState(existingProperty?.facing ?? "");
  const [parking, setParking] = useState(existingProperty?.parking ?? "");

  // Land specs
  const [landArea, setLandArea] = useState(
    existingProperty?.land_area ? String(existingProperty.land_area) : ""
  );
  const [landAreaUnit, setLandAreaUnit] = useState(existingProperty?.land_area_unit ?? "acre");
  const [roadAccess, setRoadAccess] = useState(existingProperty?.road_access ?? "");
  const [landType, setLandType] = useState(existingProperty?.land_type ?? "");
  const [waterAvailability, setWaterAvailability] = useState(
    existingProperty?.water_availability ?? ""
  );
  const [electricityAvailability, setElectricityAvailability] = useState(
    existingProperty?.electricity_availability ?? ""
  );
  const [landDocumentsInfo, setLandDocumentsInfo] = useState(
    existingProperty?.land_documents_info ?? ""
  );

  const [selectedAmenities, setSelectedAmenities] = useState<number[]>(
    existingProperty?.amenities.map((a) => a.id) ?? []
  );

  const [translations, setTranslations] = useState<Record<LangKey, TranslationFields>>({
    en: {
      title: existingProperty?.translations?.en?.title ?? existingProperty?.title ?? "",
      slug: existingProperty?.translations?.en?.slug ?? "",
      description:
        existingProperty?.translations?.en?.description ?? existingProperty?.description ?? "",
      seo_title: existingProperty?.translations?.en?.seo_title ?? "",
      seo_description: existingProperty?.translations?.en?.seo_description ?? "",
    },
    mr: {
      title: existingProperty?.translations?.mr?.title ?? "",
      slug: existingProperty?.translations?.mr?.slug ?? "",
      description: existingProperty?.translations?.mr?.description ?? "",
      seo_title: existingProperty?.translations?.mr?.seo_title ?? "",
      seo_description: existingProperty?.translations?.mr?.seo_description ?? "",
    },
    hi: {
      title: existingProperty?.translations?.hi?.title ?? "",
      slug: existingProperty?.translations?.hi?.slug ?? "",
      description: existingProperty?.translations?.hi?.description ?? "",
      seo_title: existingProperty?.translations?.hi?.seo_title ?? "",
      seo_description: existingProperty?.translations?.hi?.seo_description ?? "",
    },
  });

  const [images, setImages] = useState<PropertyImageItem[]>(existingProperty?.images ?? []);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ data: PropertyCategory[] }>("/admin/categories"),
      apiRequest<{ data: LocationItem[] }>("/admin/locations"),
      apiRequest<{ data: AmenityItem[] }>("/admin/amenities"),
    ])
      .then(([catRes, locRes, amRes]) => {
        setCategories(catRes.data);
        setLocations(locRes.data);
        setAmenities(amRes.data);
        if (!categoryId && catRes.data[0]) {
          setCategoryId(catRes.data[0].id);
        }
      })
      .catch(() => {});
  }, [categoryId]);

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const isLandCategory = selectedCategory?.category_group === "land";

  const updateTransField = (field: keyof TranslationFields, value: string) => {
    setTranslations((prev) => ({
      ...prev,
      [activeLang]: {
        ...prev[activeLang],
        [field]: value,
      },
    }));
  };

  const handleLocationSelect = (val: string) => {
    setLocationId(val);
    const loc = locations.find((l) => String(l.id) === val);
    if (loc) {
      if (!areaLocality) setAreaLocality(loc.area_locality || "");
      if (!city) setCity(loc.city);
      if (!district) setDistrict(loc.district || "");
      if (!pinCode) setPinCode(loc.pin_code || "");
    }
  };

  const toggleAmenity = (id: number) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (targetStatus?: PropertyItem["status"]) => {
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    const payloadStatus = targetStatus ?? status;

    const cleanTranslations: Record<string, Partial<TranslationFields>> = {
      en: translations.en,
    };
    if (translations.mr.title.trim()) cleanTranslations.mr = translations.mr;
    if (translations.hi.title.trim()) cleanTranslations.hi = translations.hi;

    const body = {
      listing_type: listingType,
      property_category_id: categoryId,
      location_id: locationId ? Number(locationId) : null,
      price: price ? Number(price) : null,
      price_unit: priceUnit,
      is_price_negotiable: isNegotiable,
      address: address || null,
      area_locality: areaLocality || null,
      city: city || null,
      district: district || null,
      state: stateVal || "Maharashtra",
      pin_code: pinCode || null,
      google_maps_url: googleMapsUrl || null,
      property_area: propertyArea ? Number(propertyArea) : null,
      property_area_unit: propertyArea ? propertyAreaUnit : null,
      bedrooms: bedrooms !== "" ? Number(bedrooms) : null,
      bathrooms: bathrooms !== "" ? Number(bathrooms) : null,
      balconies: balconies !== "" ? Number(balconies) : null,
      furnishing_status: furnishingStatus || null,
      floor_number: floorNumber || null,
      total_floors: totalFloors !== "" ? Number(totalFloors) : null,
      facing: facing || null,
      parking: parking || null,
      land_area: landArea ? Number(landArea) : null,
      land_area_unit: landArea ? landAreaUnit : null,
      road_access: roadAccess || null,
      land_type: landType || null,
      water_availability: waterAvailability || null,
      electricity_availability: electricityAvailability || null,
      land_documents_info: landDocumentsInfo || null,
      availability_status: availabilityStatus,
      status: payloadStatus,
      is_featured: isFeatured,
      video_url: videoUrl || null,
      amenity_ids: selectedAmenities,
      translations: cleanTranslations,
    };

    try {
      if (isEdit && existingProperty) {
        const res = await apiRequest<{ data: PropertyItem; message: string }>(
          `/admin/properties/${existingProperty.id}`,
          {
            method: "PUT",
            body: JSON.stringify(body),
          }
        );
        setStatus(res.data.status);
        setSuccessMsg(res.message);
      } else {
        const res = await apiRequest<{ data: PropertyItem; message: string }>("/admin/properties", {
          method: "POST",
          body: JSON.stringify(body),
        });
        router.replace(`/admin/properties/${res.data.id}/edit`);
      }
    } catch (err) {
      const apiErr = err as ApiRequestError;
      const details = apiErr.errors
        ? Object.values(apiErr.errors).flat().join(" ")
        : "";
      setError(`${apiErr.message || "Save failed."} ${details}`.trim());
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || !files.length || !existingProperty) return;
    setUploadingImages(true);
    setError(null);

    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("images[]", f));
      const res = await apiRequest<{ data: PropertyImageItem[] }>(
        `/admin/properties/${existingProperty.id}/images`,
        { method: "POST", body: fd }
      );
      setImages((prev) => [...prev, ...res.data]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSetPrimary = async (imageId: number) => {
    if (!existingProperty) return;
    const res = await apiRequest<{ data: PropertyImageItem[] }>(
      `/admin/properties/${existingProperty.id}/images/reorder`,
      {
        method: "PATCH",
        body: JSON.stringify({
          image_ids: images.map((i) => i.id),
          primary_image_id: imageId,
        }),
      }
    );
    setImages(res.data);
  };

  const handleMoveImage = async (index: number, direction: -1 | 1) => {
    if (!existingProperty) return;
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setImages(reordered);

    await apiRequest(`/admin/properties/${existingProperty.id}/images/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ image_ids: reordered.map((i) => i.id) }),
    });
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!existingProperty) return;
    await apiRequest(`/admin/properties/${existingProperty.id}/images/${imageId}`, {
      method: "DELETE",
    });
    setImages((prev) => prev.filter((i) => i.id !== imageId));
  };

  const currentTrans = translations[activeLang] ?? EMPTY_TRANS;

  return (
    <div className="space-y-6 max-w-5xl">
      {error && (
        <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      {/* Basic Info */}
      <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <h2 className="font-serif text-lg font-bold text-navy-primary">
            Basic Information {existingProperty ? `(${existingProperty.property_code})` : ""}
          </h2>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-primary cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <span>Featured Listing</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Listing Type *
            </label>
            <select
              value={listingType}
              onChange={(e) => {
                const v = e.target.value as "sale" | "rent";
                setListingType(v);
                setPriceUnit(v === "rent" ? "per_month" : "total");
              }}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
            >
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Property Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PropertyItem["status"])}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Price (INR)
            </label>
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Price Unit
            </label>
            <select
              value={priceUnit}
              onChange={(e) => setPriceUnit(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
            >
              <option value="total">Total Price</option>
              <option value="per_month">Per Month</option>
              <option value="per_acre">Per Acre</option>
              <option value="per_sq_ft">Per Sq.Ft</option>
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-dark cursor-pointer">
              <input
                type="checkbox"
                checked={isNegotiable}
                onChange={(e) => setIsNegotiable(e.target.checked)}
              />
              <span>Price Negotiable</span>
            </label>
          </div>
        </div>
      </div>

      {/* 3-Language Content Tabs */}
      <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
          <h2 className="font-serif text-lg font-bold text-navy-primary">
            Multilingual Title, Description & SEO
          </h2>
          <div className="inline-flex rounded-md border border-border-subtle overflow-hidden text-xs font-semibold">
            {(
              [
                { key: "en", label: "English (Required)" },
                { key: "mr", label: "मराठी (Marathi)" },
                { key: "hi", label: "हिन्दी (Hindi)" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveLang(tab.key)}
                className={`px-3 py-1.5 cursor-pointer ${
                  activeLang === tab.key
                    ? "bg-navy-primary text-luxury-gold"
                    : "bg-white text-ink-dark hover:bg-surface-grey"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Property Title ({activeLang.toUpperCase()}) {activeLang === "en" ? "*" : ""}
            </label>
            <input
              type="text"
              value={currentTrans.title}
              onChange={(e) => updateTransField("title", e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              URL Slug (auto-generated if blank)
            </label>
            <input
              type="text"
              value={currentTrans.slug}
              onChange={(e) => updateTransField("slug", e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Description ({activeLang.toUpperCase()})
            </label>
            <textarea
              rows={4}
              value={currentTrans.description}
              onChange={(e) => updateTransField("description", e.target.value)}
              className="w-full rounded-md border border-border-subtle p-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              SEO Title
            </label>
            <input
              type="text"
              value={currentTrans.seo_title}
              onChange={(e) => updateTransField("seo_title", e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              SEO Description
            </label>
            <input
              type="text"
              value={currentTrans.seo_description}
              onChange={(e) => updateTransField("seo_description", e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold text-navy-primary border-b border-border-subtle pb-2">
          Location Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Preset Location
            </label>
            <select
              value={locationId}
              onChange={(e) => handleLocationSelect(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
            >
              <option value="">-- Select Location --</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Area / Locality
            </label>
            <input
              type="text"
              value={areaLocality}
              onChange={(e) => setAreaLocality(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">District</label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">State</label>
            <input
              type="text"
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">PIN Code</label>
            <input
              type="text"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-navy-primary mb-1">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Google Maps URL
            </label>
            <input
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Category-Conditional Specifications */}
      {!isLandCategory ? (
        <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-navy-primary border-b border-border-subtle pb-2">
            Property Specifications
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">Area</label>
              <input
                type="number"
                min={0}
                value={propertyArea}
                onChange={(e) => setPropertyArea(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Area Unit
              </label>
              <select
                value={propertyAreaUnit}
                onChange={(e) => setPropertyAreaUnit(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
              >
                <option value="sq_ft">Sq.Ft</option>
                <option value="sq_m">Sq.M</option>
                <option value="sq_yd">Sq.Yd</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">Bedrooms</label>
              <input
                type="number"
                min={0}
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Bathrooms
              </label>
              <input
                type="number"
                min={0}
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Balconies
              </label>
              <input
                type="number"
                min={0}
                value={balconies}
                onChange={(e) => setBalconies(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Furnishing
              </label>
              <select
                value={furnishingStatus}
                onChange={(e) => setFurnishingStatus(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
              >
                <option value="">-- Select --</option>
                <option value="unfurnished">Unfurnished</option>
                <option value="semi_furnished">Semi-Furnished</option>
                <option value="fully_furnished">Fully Furnished</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">Floor</label>
              <input
                type="text"
                value={floorNumber}
                onChange={(e) => setFloorNumber(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Total Floors
              </label>
              <input
                type="number"
                min={0}
                value={totalFloors}
                onChange={(e) => setTotalFloors(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">Facing</label>
              <input
                type="text"
                value={facing}
                onChange={(e) => setFacing(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">Parking</label>
              <input
                type="text"
                value={parking}
                onChange={(e) => setParking(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Availability
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
              >
                <option value="available">Available</option>
                <option value="immediate">Immediate</option>
                <option value="under_offer">Under Offer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Video URL
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-navy-primary border-b border-border-subtle pb-2">
            Land & Plot Specifications
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Land Area
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Land Area Unit
              </label>
              <select
                value={landAreaUnit}
                onChange={(e) => setLandAreaUnit(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
              >
                <option value="sq_ft">Sq.Ft</option>
                <option value="guntha">Guntha</option>
                <option value="acre">Acre</option>
                <option value="hectare">Hectare</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Land Type
              </label>
              <input
                type="text"
                value={landType}
                onChange={(e) => setLandType(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Road Access
              </label>
              <input
                type="text"
                value={roadAccess}
                onChange={(e) => setRoadAccess(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Water Availability
              </label>
              <input
                type="text"
                value={waterAvailability}
                onChange={(e) => setWaterAvailability(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Electricity Availability
              </label>
              <input
                type="text"
                value={electricityAvailability}
                onChange={(e) => setElectricityAvailability(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                Land Documents Information (7/12, NA Order, Clear Title)
              </label>
              <textarea
                rows={2}
                value={landDocumentsInfo}
                onChange={(e) => setLandDocumentsInfo(e.target.value)}
                className="w-full rounded-md border border-border-subtle p-3 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Amenities */}
      <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-3">
        <h2 className="font-serif text-lg font-bold text-navy-primary">Amenities</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {amenities.map((amenity) => (
            <label
              key={amenity.id}
              className="flex items-center gap-2 text-xs text-ink-dark cursor-pointer p-2 rounded border border-border-subtle hover:bg-surface-grey"
            >
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity.id)}
                onChange={() => toggleAmenity(amenity.id)}
              />
              <span>{amenity.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Image Gallery Manager (Available after property is created) */}
      <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-bold text-navy-primary">
            Image Gallery Manager
          </h2>
          {isEdit ? (
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy-primary text-white text-xs font-semibold cursor-pointer hover:bg-navy-hover transition-colors">
              <Upload className="w-4 h-4 text-luxury-gold" />
              <span>{uploadingImages ? "Uploading..." : "Upload Images"}</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleImageUpload(e.target.files)}
                className="hidden"
              />
            </label>
          ) : (
            <span className="text-xs text-ink-muted">
              Save the property first to upload and organize gallery images.
            </span>
          )}
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {images.map((img, idx) => (
              <div
                key={img.id}
                className={`rounded-md border overflow-hidden ${
                  img.is_primary ? "border-luxury-gold ring-2 ring-luxury-gold/40" : "border-border-subtle"
                }`}
              >
                <div className="aspect-[4/3] bg-surface-grey">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.thumbnail_url || img.url}
                    alt={img.alt_text || "Property"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 flex items-center justify-between gap-1 bg-white text-xs">
                  <button
                    type="button"
                    onClick={() => void handleSetPrimary(img.id)}
                    title="Set as Primary"
                    className={`p-1 rounded cursor-pointer ${
                      img.is_primary ? "text-luxury-gold" : "text-ink-muted hover:text-navy-primary"
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleMoveImage(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-ink-muted hover:text-navy-primary disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleMoveImage(idx, 1)}
                      disabled={idx === images.length - 1}
                      className="p-1 text-ink-muted hover:text-navy-primary disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteImage(img.id)}
                      className="p-1 text-red-600 hover:text-red-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save Action Bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave("draft")}
          className="px-5 py-2.5 rounded-md border border-navy-primary text-navy-primary text-sm font-semibold hover:bg-surface-grey cursor-pointer"
        >
          Save as Draft
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave("published")}
          className="px-6 py-2.5 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4 text-luxury-gold" />
          <span>{saving ? "Saving..." : isEdit ? "Update & Publish" : "Save & Publish"}</span>
        </button>
      </div>
    </div>
  );
}

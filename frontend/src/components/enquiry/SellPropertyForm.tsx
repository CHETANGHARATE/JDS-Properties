"use client";

import { useState } from "react";
import { CheckCircle2, Send, Upload } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import type { Dictionary } from "@/i18n/config";
import type { Locale, PropertyCategory } from "@/types";

interface SellPropertyFormProps {
  locale: Locale;
  dict: Dictionary;
  categories: PropertyCategory[];
}

export function SellPropertyForm({ locale, dict, categories }: SellPropertyFormProps) {
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [categoryInput, setCategoryInput] = useState(categories[0]?.name || "Residential");
  const [locationInput, setLocationInput] = useState("");
  const [areaInput, setAreaInput] = useState("");
  const [expectedPrice, setExpectedPrice] = useState("");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append("website", website);
      formData.append("full_name", fullName);
      formData.append("mobile_number", mobileNumber);
      if (email) formData.append("email", email);
      formData.append("property_category_input", categoryInput);
      formData.append("preferred_location", locationInput);
      formData.append("property_area_input", areaInput);
      if (expectedPrice) formData.append("expected_price", expectedPrice);
      if (message) formData.append("message", message);
      if (imageFile) formData.append("image", imageFile);
      formData.append("preferred_language", locale);
      if (typeof window !== "undefined") {
        formData.append("source_page", window.location.pathname);
      }

      const res = await apiRequest<{
        success: boolean;
        data: { reference_number: string };
      }>("/sell-property-enquiries", {
        method: "POST",
        locale,
        skipCsrf: true,
        body: formData,
      });

      setReferenceNumber(res.data.reference_number);
      setFullName("");
      setMobileNumber("");
      setEmail("");
      setLocationInput("");
      setAreaInput("");
      setExpectedPrice("");
      setMessage("");
      setImageFile(null);
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setErrorMsg(apiErr.message || "Unable to submit property details.");
    } finally {
      setSubmitting(false);
    }
  };

  if (referenceNumber) {
    return (
      <div className="rounded-lg border border-luxury-gold bg-surface-grey/60 p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <h3 className="font-serif text-2xl font-bold text-navy-primary">
          {dict.forms.successTitle}
        </h3>
        <p className="text-sm text-ink-muted">
          {dict.forms.referenceLabel}:{" "}
          <span className="font-bold text-navy-primary">{referenceNumber}</span>
        </p>
        <p className="text-xs text-ink-muted">{dict.forms.sellNote}</p>
        <button
          type="button"
          onClick={() => setReferenceNumber(null)}
          className="text-xs font-semibold text-navy-primary underline cursor-pointer"
        >
          {dict.property.sendEnquiry}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {errorMsg && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-navy-primary mb-1">
            {dict.forms.fullName} *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-primary mb-1">
            {dict.forms.mobile} *
          </label>
          <input
            type="tel"
            required
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="+91"
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-primary mb-1">
            {dict.forms.email}
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-primary mb-1">
            {dict.forms.sellCategory} *
          </label>
          <select
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-primary mb-1">
            {dict.forms.sellLocation} *
          </label>
          <input
            type="text"
            required
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-primary mb-1">
            {dict.forms.sellArea} *
          </label>
          <input
            type="text"
            required
            value={areaInput}
            onChange={(e) => setAreaInput(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-navy-primary mb-1">
            {dict.forms.sellPrice}
          </label>
          <input
            type="number"
            min={0}
            value={expectedPrice}
            onChange={(e) => setExpectedPrice(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.forms.message}
        </label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-md border border-border-subtle p-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.forms.sellImage}
        </label>
        <label className="flex items-center gap-3 px-4 py-3 rounded-md border border-dashed border-border-subtle bg-surface-grey/50 hover:border-luxury-gold cursor-pointer text-xs text-ink-muted">
          <Upload className="w-4 h-4 text-navy-primary shrink-0" />
          <span className="truncate">{imageFile ? imageFile.name : dict.forms.sellImage}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full h-11 rounded-md bg-navy-primary hover:bg-navy-secondary text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Send className="w-4 h-4 text-luxury-gold" />
        <span>{submitting ? dict.forms.submitting : dict.forms.submitEnquiry}</span>
      </button>

      <p className="text-[11px] text-ink-muted text-center">{dict.forms.sellNote}</p>
    </form>
  );
}

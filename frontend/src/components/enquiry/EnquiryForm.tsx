"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import type { Dictionary } from "@/i18n/config";
import type { Locale } from "@/types";

interface EnquiryFormProps {
  locale: Locale;
  dict: Dictionary;
  defaultEnquiryType?: string;
  propertyId?: number;
  propertyCode?: string;
  propertyTitle?: string;
  propertyUrl?: string;
  compact?: boolean;
}

export function EnquiryForm({
  locale,
  dict,
  defaultEnquiryType = "general_enquiry",
  propertyId,
  propertyCode,
  propertyTitle,
  propertyUrl,
  compact = false,
}: EnquiryFormProps) {
  const enquiryTypeOptions = [
    { value: "buy_property", label: dict.nav.buy },
    { value: "sell_property", label: dict.nav.sell },
    { value: "rent_property", label: dict.nav.rent },
    { value: "agricultural_land", label: dict.categories.agriculturalLand },
    { value: "na_plot", label: dict.categories.naPlots },
    { value: "farmhouse_plot", label: dict.categories.farmhousePlots },
    { value: "villa_bungalow", label: dict.categories.villasBungalows },
    { value: "commercial_property", label: dict.categories.commercial },
    { value: "site_visit_request", label: dict.property.scheduleVisit },
    { value: "general_enquiry", label: dict.nav.enquireNow },
  ];
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [enquiryType, setEnquiryType] = useState(defaultEnquiryType);
  const [preferredContactMethod, setPreferredContactMethod] = useState("call");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);

  const showLocationBudget =
    !propertyId &&
    [
      "buy_property",
      "rent_property",
      "agricultural_land",
      "na_plot",
      "farmhouse_plot",
      "villa_bungalow",
      "commercial_property",
    ].includes(enquiryType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setFieldErrors({});

    try {
      const res = await apiRequest<{
        success: boolean;
        data: { reference_number: string };
      }>("/enquiries", {
        method: "POST",
        locale,
        skipCsrf: true,
        body: JSON.stringify({
          website,
          full_name: fullName,
          mobile_number: mobileNumber,
          email: email || undefined,
          enquiry_type: enquiryType,
          property_id: propertyId,
          property_code: propertyCode,
          property_title: propertyTitle,
          property_url: propertyUrl,
          preferred_contact_method: preferredContactMethod,
          preferred_location: preferredLocation || undefined,
          budget_max: budgetMax ? Number(budgetMax) : undefined,
          message: message || undefined,
          source_page: typeof window !== "undefined" ? window.location.pathname : undefined,
          preferred_language: locale,
        }),
      });

      setReferenceNumber(res.data.reference_number);
      setFullName("");
      setMobileNumber("");
      setEmail("");
      setPreferredLocation("");
      setBudgetMax("");
      setMessage("");
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setErrorMsg(apiErr.message || "Unable to submit enquiry. Please check your details.");
      if (apiErr.errors) {
        setFieldErrors(apiErr.errors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (referenceNumber) {
    return (
      <div className="rounded-lg border border-luxury-gold bg-surface-grey/60 p-6 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h4 className="font-serif text-xl font-bold text-navy-primary">
          {dict.forms.successTitle}
        </h4>
        <p className="text-sm text-ink-muted">
          {dict.forms.referenceLabel}:{" "}
          <span className="font-bold text-navy-primary">{referenceNumber}</span>
        </p>
        <button
          type="button"
          onClick={() => setReferenceNumber(null)}
          className="text-xs font-semibold text-navy-primary underline hover:text-luxury-gold-hover cursor-pointer"
        >
          {dict.property.sendEnquiry}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot anti-spam field */}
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

      <div className={compact ? "space-y-3" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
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
          {fieldErrors.full_name && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.full_name[0]}</p>
          )}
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
          {fieldErrors.mobile_number && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.mobile_number[0]}</p>
          )}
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
            {dict.forms.preferredContact}
          </label>
          <select
            value={preferredContactMethod}
            onChange={(e) => setPreferredContactMethod(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          >
            <option value="call">{dict.forms.contactCall}</option>
            <option value="whatsapp">{dict.forms.contactWhatsapp}</option>
            <option value="email">{dict.forms.contactEmail}</option>
          </select>
        </div>

        {!propertyId && (
          <div className={compact ? "" : "sm:col-span-2"}>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              {dict.forms.enquiryType} *
            </label>
            <select
              value={enquiryType}
              onChange={(e) => setEnquiryType(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-luxury-gold"
            >
              {enquiryTypeOptions.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {showLocationBudget && (
          <>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                {dict.forms.preferredLocation}
              </label>
              <input
                type="text"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">
                {dict.forms.budget}
              </label>
              <input
                type="number"
                min={0}
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
              />
            </div>
          </>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.forms.message}
        </label>
        <textarea
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-md border border-border-subtle p-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full h-11 rounded-md bg-navy-primary hover:bg-navy-secondary text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Send className="w-4 h-4 text-luxury-gold" />
        <span>{submitting ? dict.forms.submitting : dict.forms.submitEnquiry}</span>
      </button>

      <p className="text-[11px] text-ink-muted text-center">{dict.forms.requiredNote}</p>
    </form>
  );
}

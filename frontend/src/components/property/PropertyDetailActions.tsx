"use client";

import { useState } from "react";
import { Calendar, MessageCircle, Phone, Send } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import type { Locale, PublicSettings } from "@/types";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";

interface PropertyDetailActionsProps {
  locale: Locale;
  dict: Dictionary;
  settings: PublicSettings;
  propertyId: number;
  propertyCode: string;
  propertyTitle: string;
  propertyUrl: string;
  listingType: "sale" | "rent";
}

export function PropertyDetailActions({
  locale,
  dict,
  settings,
  propertyId,
  propertyCode,
  propertyTitle,
  propertyUrl,
  listingType,
}: PropertyDetailActionsProps) {
  const [selectedType, setSelectedType] = useState<string>(
    listingType === "rent" ? "rent_property" : "buy_property"
  );

  const phone = settings.contact_phone?.trim();
  const whatsapp = settings.whatsapp_number?.trim();
  const whatsappHref = whatsapp
    ? `https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `Hello JDS Properties, I am interested in ${propertyCode} (${propertyTitle}) - ${propertyUrl}`
      )}`
    : null;

  const focusEnquiryForm = (type: string) => {
    setSelectedType(type);
    const el = document.getElementById("property-enquiry-box");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="space-y-5">
      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        {phone ? (
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="h-10 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Phone className="w-4 h-4 text-luxury-gold" />
            <span>{dict.property.callNow}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => focusEnquiryForm(listingType === "rent" ? "rent_property" : "buy_property")}
            className="h-10 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Phone className="w-4 h-4 text-luxury-gold" />
            <span>{dict.property.callNow}</span>
          </button>
        )}

        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="h-10 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{dict.property.whatsappEnquiry}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => focusEnquiryForm(listingType === "rent" ? "rent_property" : "buy_property")}
            className="h-10 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{dict.property.whatsappEnquiry}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => focusEnquiryForm("site_visit_request")}
          className="h-10 rounded-md bg-luxury-gold hover:bg-luxury-gold-hover text-navy-secondary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>{dict.property.scheduleVisit}</span>
        </button>

        <button
          type="button"
          onClick={() => focusEnquiryForm(listingType === "rent" ? "rent_property" : "buy_property")}
          className="h-10 rounded-md bg-white border border-navy-primary text-navy-primary hover:bg-surface-grey text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4 text-luxury-gold" />
          <span>{dict.property.sendEnquiry}</span>
        </button>
      </div>

      {/* Embedded Property Enquiry Form */}
      <div
        id="property-enquiry-box"
        className="bg-white rounded-lg border border-border-subtle p-5 shadow-xs space-y-4"
      >
        <div className="border-b border-border-subtle pb-3">
          <h3 className="font-serif text-xl font-bold text-navy-primary">
            {selectedType === "site_visit_request"
              ? dict.property.scheduleVisit
              : dict.property.sendEnquiry}
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            {propertyCode} — {propertyTitle}
          </p>
        </div>

        <EnquiryForm
          key={selectedType}
          locale={locale}
          dict={dict}
          defaultEnquiryType={selectedType}
          propertyId={propertyId}
          propertyCode={propertyCode}
          propertyTitle={propertyTitle}
          propertyUrl={propertyUrl}
          compact
        />
      </div>
    </div>
  );
}

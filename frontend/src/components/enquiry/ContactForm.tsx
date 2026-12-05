"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import type { Dictionary } from "@/i18n/config";
import type { Locale } from "@/types";

export function ContactForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await apiRequest<{
        success: boolean;
        data: { reference_number: string };
      }>("/contact", {
        method: "POST",
        locale,
        skipCsrf: true,
        body: JSON.stringify({
          website,
          full_name: fullName,
          mobile_number: mobileNumber,
          email: email || undefined,
          subject: subject || undefined,
          message,
          preferred_language: locale,
          source_page: typeof window !== "undefined" ? window.location.pathname : undefined,
        }),
      });

      setReferenceNumber(res.data.reference_number);
      setFullName("");
      setMobileNumber("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setErrorMsg(apiErr.message || "Unable to send your message.");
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
            {dict.forms.subject}
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-primary mb-1">
          {dict.forms.message} *
        </label>
        <textarea
          rows={4}
          required
          minLength={5}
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
    </form>
  );
}

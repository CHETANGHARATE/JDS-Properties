"use client";

import { useEffect, useState } from "react";
import { Mail, Save, Send } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import type { EmailSettingsData, WebsiteSettingRow } from "@/types/admin";

export default function AdminSettingsPage() {
  const { hasPermission } = useAdminAuth();
  const [tab, setTab] = useState<"site" | "smtp">("site");
  const [siteValues, setSiteValues] = useState<Record<string, string>>({});
  const [enabledLangs, setEnabledLangs] = useState<string[]>(["en", "mr", "hi"]);

  const [emailCfg, setEmailCfg] = useState<EmailSettingsData | null>(null);
  const [smtpPassword, setSmtpPassword] = useState("");
  const [recipientsText, setRecipientsText] = useState("");
  const [testRecipient, setTestRecipient] = useState("");

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ data: WebsiteSettingRow[] }>("/admin/settings")
      .then((res) => {
        const map: Record<string, string> = {};
        for (const row of res.data) {
          if (row.setting_key === "enabled_languages" && Array.isArray(row.value)) {
            setEnabledLangs(row.value);
          } else {
            map[row.setting_key] = String(row.value ?? "");
          }
        }
        setSiteValues(map);
      })
      .catch(() => {});

    if (hasPermission("email_settings.manage")) {
      apiRequest<{ data: EmailSettingsData }>("/admin/email-settings")
        .then((res) => {
          setEmailCfg(res.data);
          setRecipientsText((res.data.admin_recipients ?? []).join(", "));
        })
        .catch(() => {});
    }
  }, [hasPermission]);

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      await apiRequest("/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          settings: {
            ...siteValues,
            enabled_languages: enabledLangs,
          },
        }),
      });
      setFeedback("Website settings saved successfully.");
    } catch (err) {
      setError((err as ApiRequestError).message || "Failed to save settings.");
    }
  };

  const handleSaveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailCfg) return;
    setFeedback(null);
    setError(null);

    const recipients = recipientsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await apiRequest<{ data: EmailSettingsData; message: string }>(
        "/admin/email-settings",
        {
          method: "PUT",
          body: JSON.stringify({
            mailer: emailCfg.mailer,
            host: emailCfg.host,
            port: Number(emailCfg.port || 587),
            username: emailCfg.username,
            ...(smtpPassword ? { password: smtpPassword } : {}),
            encryption: emailCfg.encryption || "tls",
            from_address: emailCfg.from_address,
            from_name: emailCfg.from_name,
            admin_recipients: recipients,
            send_customer_ack: emailCfg.send_customer_ack,
            is_active: emailCfg.is_active,
          }),
        }
      );
      setEmailCfg(res.data);
      setSmtpPassword("");
      setFeedback(res.message);
    } catch (err) {
      setError((err as ApiRequestError).message || "Failed to save SMTP configuration.");
    }
  };

  const handleTestEmail = async () => {
    if (!testRecipient) return;
    setFeedback(null);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>("/admin/email-settings/test", {
        method: "POST",
        body: JSON.stringify({ recipient: testRecipient }),
      });
      setFeedback(res.message);
    } catch (err) {
      setError((err as ApiRequestError).message || "Test email failed.");
    }
  };

  const toggleLang = (loc: string) => {
    setEnabledLangs((prev) => {
      if (prev.includes(loc)) {
        return prev.length > 1 ? prev.filter((l) => l !== loc) : prev;
      }
      return [...prev, loc];
    });
  };

  const siteFields = [
    { key: "company_name", label: "Company Name" },
    { key: "tagline", label: "Tagline" },
    { key: "logo_url", label: "Logo URL" },
    { key: "favicon_url", label: "Favicon URL" },
    { key: "contact_phone", label: "Contact Phone Number" },
    { key: "whatsapp_number", label: "WhatsApp Number (with country code)" },
    { key: "contact_email", label: "Public Contact Email" },
    { key: "business_hours", label: "Business Hours" },
    { key: "office_address", label: "Office Address" },
    { key: "google_maps_url", label: "Google Maps URL" },
    { key: "facebook_url", label: "Facebook URL" },
    { key: "instagram_url", label: "Instagram URL" },
    { key: "youtube_url", label: "YouTube URL" },
    { key: "default_seo_title", label: "Default SEO Title" },
    { key: "default_seo_description", label: "Default SEO Description" },
    { key: "footer_about_text", label: "Footer Introduction Text" },
  ];

  return (
    <AdminShell title="Website & Email Settings">
      <div className="max-w-4xl space-y-6">
        <div className="inline-flex rounded-md border border-border-subtle bg-white overflow-hidden text-sm font-semibold">
          <button
            type="button"
            onClick={() => setTab("site")}
            className={`px-4 py-2.5 cursor-pointer ${
              tab === "site" ? "bg-navy-primary text-luxury-gold" : "text-ink-dark"
            }`}
          >
            Company, Contact & Languages
          </button>
          {hasPermission("email_settings.manage") && (
            <button
              type="button"
              onClick={() => setTab("smtp")}
              className={`px-4 py-2.5 cursor-pointer ${
                tab === "smtp" ? "bg-navy-primary text-luxury-gold" : "text-ink-dark"
              }`}
            >
              SMTP & Email Notifications
            </button>
          )}
        </div>

        {feedback && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {feedback}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {tab === "site" && (
          <form
            onSubmit={handleSaveSite}
            className="bg-white rounded-lg border border-border-subtle p-6 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {siteFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-navy-primary mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={siteValues[field.key] ?? ""}
                    onChange={(e) =>
                      setSiteValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  Default Language
                </label>
                <select
                  value={siteValues.default_language ?? "en"}
                  onChange={(e) =>
                    setSiteValues((prev) => ({ ...prev, default_language: e.target.value }))
                  }
                  className="w-full h-10 rounded border border-border-subtle px-3 text-sm bg-white"
                >
                  <option value="en">English (en)</option>
                  <option value="mr">Marathi (mr)</option>
                  <option value="hi">Hindi (hi)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-primary mb-1">
                  Enabled Languages
                </label>
                <div className="flex gap-4 pt-2 text-sm">
                  {(["en", "mr", "hi"] as const).map((loc) => (
                    <label key={loc} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enabledLangs.includes(loc)}
                        onChange={() => toggleLang(loc)}
                      />
                      <span className="uppercase">{loc}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4 text-luxury-gold" />
              <span>Save Website Settings</span>
            </button>
          </form>
        )}

        {tab === "smtp" && emailCfg && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveSmtp}
              className="bg-white rounded-lg border border-border-subtle p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <h2 className="font-serif text-lg font-bold text-navy-primary">
                  SMTP Configuration (Password Encrypted at Rest)
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailCfg.is_active}
                    onChange={(e) => setEmailCfg({ ...emailCfg, is_active: e.target.checked })}
                  />
                  <span>Enable DB SMTP Override</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">SMTP Host</label>
                  <input
                    type="text"
                    value={emailCfg.host ?? ""}
                    onChange={(e) => setEmailCfg({ ...emailCfg, host: e.target.value })}
                    placeholder="smtp.example.com"
                    className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Port & Encryption</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={emailCfg.port}
                      onChange={(e) => setEmailCfg({ ...emailCfg, port: Number(e.target.value) })}
                      className="h-10 rounded border border-border-subtle px-3 text-sm"
                    />
                    <select
                      value={emailCfg.encryption ?? "tls"}
                      onChange={(e) =>
                        setEmailCfg({
                          ...emailCfg,
                          encryption: e.target.value as "tls" | "ssl" | "none",
                        })
                      }
                      className="h-10 rounded border border-border-subtle px-3 text-sm bg-white"
                    >
                      <option value="tls">TLS</option>
                      <option value="ssl">SSL</option>
                      <option value="none">None</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SMTP Username</label>
                  <input
                    type="text"
                    value={emailCfg.username ?? ""}
                    onChange={(e) => setEmailCfg({ ...emailCfg, username: e.target.value })}
                    className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    SMTP Password {emailCfg.has_password ? "(Configured — leave blank to keep)" : ""}
                  </label>
                  <input
                    type="password"
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    placeholder={emailCfg.has_password ? "••••••••" : "Enter SMTP password"}
                    className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">From Address</label>
                  <input
                    type="email"
                    value={emailCfg.from_address ?? ""}
                    onChange={(e) => setEmailCfg({ ...emailCfg, from_address: e.target.value })}
                    className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">From Name</label>
                  <input
                    type="text"
                    value={emailCfg.from_name ?? ""}
                    onChange={(e) => setEmailCfg({ ...emailCfg, from_name: e.target.value })}
                    className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Admin Notification Recipients (comma-separated emails)
                  </label>
                  <input
                    type="text"
                    value={recipientsText}
                    onChange={(e) => setRecipientsText(e.target.value)}
                    placeholder="leads@company.com, manager@company.com"
                    className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailCfg.send_customer_ack}
                  onChange={(e) =>
                    setEmailCfg({ ...emailCfg, send_customer_ack: e.target.checked })
                  }
                />
                <span>Send automatic acknowledgement email to visitors</span>
              </label>

              <div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4 text-luxury-gold" />
                  <span>Save SMTP Configuration</span>
                </button>
              </div>
            </form>

            {/* Test SMTP */}
            <div className="bg-white rounded-lg border border-border-subtle p-6 flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[220px]">
                <label className="block text-xs font-semibold mb-1">
                  Send Test Email To
                </label>
                <input
                  type="email"
                  value={testRecipient}
                  onChange={(e) => setTestRecipient(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleTestEmail()}
                className="h-10 px-5 rounded-md bg-luxury-gold text-navy-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Send Test Email</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

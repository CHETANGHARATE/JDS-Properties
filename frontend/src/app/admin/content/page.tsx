"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import type { WebsitePageData } from "@/types";

type LangKey = "en" | "mr" | "hi";

export default function AdminContentPage() {
  const [pages, setPages] = useState<WebsitePageData[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("home");
  const [activeLang, setActiveLang] = useState<LangKey>("en");
  const [translations, setTranslations] = useState<
    Record<
      LangKey,
      { title: string; seo_title: string; seo_description: string; contentJsonText: string }
    >
  >({
    en: { title: "", seo_title: "", seo_description: "", contentJsonText: "{}" },
    mr: { title: "", seo_title: "", seo_description: "", contentJsonText: "{}" },
    hi: { title: "", seo_title: "", seo_description: "", contentJsonText: "{}" },
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hydratePage = (page: WebsitePageData) => {
    const next = { ...translations };
    (["en", "mr", "hi"] as LangKey[]).forEach((loc) => {
      const tr = page.translations?.[loc];
      next[loc] = {
        title: tr?.title ?? "",
        seo_title: tr?.seo_title ?? "",
        seo_description: tr?.seo_description ?? "",
        contentJsonText: JSON.stringify(tr?.content_json ?? {}, null, 2),
      };
    });
    setTranslations(next);
  };

  useEffect(() => {
    apiRequest<{ data: WebsitePageData[] }>("/admin/pages").then((res) => {
      setPages(res.data);
      const first = res.data.find((p) => p.page_key === "home") ?? res.data[0];
      if (first) {
        setSelectedKey(first.page_key);
        hydratePage(first);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectPage = (pageKey: string) => {
    setSelectedKey(pageKey);
    setFeedback(null);
    setError(null);
    const found = pages.find((p) => p.page_key === pageKey);
    if (found) hydratePage(found);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);

    try {
      const payload: Record<string, unknown> = {};
      for (const loc of ["en", "mr", "hi"] as LangKey[]) {
        const entry = translations[loc];
        if (loc !== "en" && !entry.title.trim()) continue;
        payload[loc] = {
          title: entry.title,
          seo_title: entry.seo_title || null,
          seo_description: entry.seo_description || null,
          content_json: JSON.parse(entry.contentJsonText || "{}"),
        };
      }

      const res = await apiRequest<{ data: WebsitePageData; message: string }>(
        `/admin/pages/${selectedKey}`,
        {
          method: "PUT",
          body: JSON.stringify({ translations: payload }),
        }
      );

      setPages((prev) => prev.map((p) => (p.page_key === selectedKey ? res.data : p)));
      setFeedback(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON or save error.");
    } finally {
      setSaving(false);
    }
  };

  const current = translations[activeLang];

  return (
    <AdminShell title="Website Content & Translations">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-3 bg-white rounded-lg border border-border-subtle p-3 space-y-1">
          {pages.map((p) => (
            <button
              key={p.page_key}
              type="button"
              onClick={() => handleSelectPage(p.page_key)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium capitalize cursor-pointer ${
                selectedKey === p.page_key
                  ? "bg-navy-primary text-luxury-gold"
                  : "text-ink-dark hover:bg-surface-grey"
              }`}
            >
              {p.page_key.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSave}
          className="lg:col-span-9 bg-white rounded-lg border border-border-subtle p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <h2 className="font-serif text-xl font-bold text-navy-primary capitalize">
              Edit {selectedKey.replace(/_/g, " ")}
            </h2>
            <div className="inline-flex rounded-md border border-border-subtle overflow-hidden text-xs font-semibold">
              {(["en", "mr", "hi"] as LangKey[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setActiveLang(loc)}
                  className={`px-3 py-1.5 uppercase cursor-pointer ${
                    activeLang === loc
                      ? "bg-navy-primary text-luxury-gold"
                      : "bg-white text-ink-dark"
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="p-3 rounded bg-red-50 text-xs text-red-700">{error}</div>}
          {feedback && (
            <div className="p-3 rounded bg-emerald-50 text-xs text-emerald-700">{feedback}</div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">Page Title ({activeLang.toUpperCase()})</label>
            <input
              type="text"
              required={activeLang === "en"}
              value={current.title}
              onChange={(e) =>
                setTranslations((prev) => ({
                  ...prev,
                  [activeLang]: { ...prev[activeLang], title: e.target.value },
                }))
              }
              className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">SEO Title</label>
              <input
                type="text"
                value={current.seo_title}
                onChange={(e) =>
                  setTranslations((prev) => ({
                    ...prev,
                    [activeLang]: { ...prev[activeLang], seo_title: e.target.value },
                  }))
                }
                className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">SEO Description</label>
              <input
                type="text"
                value={current.seo_description}
                onChange={(e) =>
                  setTranslations((prev) => ({
                    ...prev,
                    [activeLang]: { ...prev[activeLang], seo_description: e.target.value },
                  }))
                }
                className="w-full h-10 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Structured Content (JSON)
            </label>
            <textarea
              rows={10}
              value={current.contentJsonText}
              onChange={(e) =>
                setTranslations((prev) => ({
                  ...prev,
                  [activeLang]: { ...prev[activeLang], contentJsonText: e.target.value },
                }))
              }
              className="w-full rounded border border-border-subtle p-3 text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4 text-luxury-gold" />
            <span>{saving ? "Saving..." : "Save Page Content"}</span>
          </button>
        </form>
      </div>
    </AdminShell>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import type { PropertyCategory } from "@/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<PropertyCategory[]>([]);
  const [slug, setSlug] = useState("");
  const [group, setGroup] = useState<"residential" | "commercial" | "land">("residential");
  const [nameEn, setNameEn] = useState("");
  const [nameMr, setNameMr] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await apiRequest<{ data: PropertyCategory[] }>("/admin/categories");
    setCategories(res.data);
  };

  useEffect(() => {
    let active = true;
    apiRequest<{ data: PropertyCategory[] }>("/admin/categories")
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest("/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          slug,
          category_group: group,
          translations: {
            en: { name: nameEn },
            mr: { name: nameMr || nameEn },
            hi: { name: nameHi || nameEn },
          },
        }),
      });
      setSlug("");
      setNameEn("");
      setNameMr("");
      setNameHi("");
      await load();
    } catch (err) {
      setError((err as ApiRequestError).message || "Failed to add category.");
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await apiRequest(`/admin/categories/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError((err as ApiRequestError).message || "Cannot delete category.");
    }
  };

  return (
    <AdminShell title="Property Categories">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white rounded-lg border border-border-subtle p-5 space-y-4"
        >
          <h2 className="font-serif text-lg font-bold text-navy-primary">Add Category</h2>
          {error && <div className="p-2.5 rounded bg-red-50 text-xs text-red-700">{error}</div>}
          <div>
            <label className="block text-xs font-semibold mb-1">Slug *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. penthouse"
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Group *</label>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value as "residential" | "commercial" | "land")}
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm bg-white"
            >
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="land">Land & Plots</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Name (English) *</label>
            <input
              type="text"
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Name (Marathi)</label>
            <input
              type="text"
              value={nameMr}
              onChange={(e) => setNameMr(e.target.value)}
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Name (Hindi)</label>
            <input
              type="text"
              value={nameHi}
              onChange={(e) => setNameHi(e.target.value)}
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full h-10 rounded bg-navy-primary hover:bg-navy-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-luxury-gold" />
            <span>Add Category</span>
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-lg border border-border-subtle overflow-hidden">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-surface-grey border-b border-border-subtle text-navy-primary">
              <tr>
                <th className="p-3.5">English / MR / HI</th>
                <th className="p-3.5">Slug</th>
                <th className="p-3.5">Group</th>
                <th className="p-3.5">Properties</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="p-3.5">
                    <div className="font-semibold text-navy-primary">{cat.name}</div>
                    <div className="text-xs text-ink-muted">
                      {cat.translations?.mr?.name} / {cat.translations?.hi?.name}
                    </div>
                  </td>
                  <td className="p-3.5 text-xs">{cat.slug}</td>
                  <td className="p-3.5 capitalize text-xs">{cat.category_group}</td>
                  <td className="p-3.5 text-xs font-semibold">{cat.properties_count ?? 0}</td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(cat.id)}
                      className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}

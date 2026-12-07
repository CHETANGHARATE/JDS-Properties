"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Edit, Eye, Plus, Search, Star, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { isSampleListing } from "@/lib/property-media";
import type { PaginatedResponse, PropertyItem } from "@/types";

export default function AdminPropertiesPage() {
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<PropertyItem[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [listingFilter, setListingFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<PropertyItem | null>(null);

  const loadProperties = useCallback(
    async (page = 1) => {
      setLoading(true);
      const qs = new URLSearchParams({ page: String(page), per_page: "15" });
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      if (listingFilter) qs.set("listing_type", listingFilter);

      try {
        const res = await apiRequest<PaginatedResponse<PropertyItem>>(
          `/admin/properties?${qs.toString()}`
        );
        setItems(res.data);
        setMeta(res.meta);
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter, listingFilter]
  );

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({ page: "1", per_page: "15" });
    if (search.trim()) qs.set("search", search.trim());
    if (statusFilter) qs.set("status", statusFilter);
    if (listingFilter) qs.set("listing_type", listingFilter);

    apiRequest<PaginatedResponse<PropertyItem>>(`/admin/properties?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setItems(res.data);
        setMeta(res.meta);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter, listingFilter]);

  const handleStatusChange = async (id: number, status: string) => {
    await apiRequest(`/admin/properties/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    void loadProperties(meta.current_page);
  };

  const handleToggleFeatured = async (id: number) => {
    await apiRequest(`/admin/properties/${id}/featured`, { method: "PATCH" });
    void loadProperties(meta.current_page);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await apiRequest(`/admin/properties/${deleteTarget.id}`, { method: "DELETE" });
    setDeleteTarget(null);
    void loadProperties(meta.current_page);
  };

  return (
    <AdminShell title="Property Management">
      <div className="space-y-6">
        {/* Toolbar */}
        <div className="bg-white rounded-lg border border-border-subtle p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-xs">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, title, city..."
                className="w-full h-10 rounded-md border border-border-subtle pl-9 pr-3 text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
            >
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
            </select>

            <select
              value={listingFilter}
              onChange={(e) => setListingFilter(e.target.value)}
              className="h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
            >
              <option value="">Buy & Rent</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>

          {hasPermission("properties.create") && (
            <Link
              href="/admin/properties/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4 text-luxury-gold" />
              <span>Add Property</span>
            </Link>
          )}
        </div>

        {/* Sample Listings Identification Banner */}
        {items.some((p) => isSampleListing(p.property_code)) && (
          <div className="rounded-md border border-luxury-gold/40 bg-luxury-gold/10 px-4 py-2.5 text-xs text-navy-primary flex flex-wrap items-center justify-between gap-2">
            <span>
              Listings marked with <strong>Sample</strong> are starter showcase entries (JDS-0001 to
              JDS-0012). You can edit, unpublish, or remove them anytime without affecting new
              listings.
            </span>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-lg border border-border-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-grey border-b border-border-subtle text-navy-primary font-semibold">
                <tr>
                  <th className="p-3.5">ID</th>
                  <th className="p-3.5">Property</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Featured</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-ink-muted">
                      Loading properties...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-ink-muted">
                      No properties found.
                    </td>
                  </tr>
                ) : (
                  items.map((prop) => (
                    <tr key={prop.id} className="hover:bg-surface-grey/40">
                      <td className="p-3.5 font-bold text-navy-primary whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <span>{prop.property_code}</span>
                          {isSampleListing(prop.property_code) && (
                            <span
                              className="px-1.5 py-0.5 rounded bg-luxury-gold/20 text-navy-secondary border border-luxury-gold/40 text-[10px] font-semibold uppercase tracking-wide"
                              title="Seeded sample listing — edit or delete anytime"
                            >
                              Sample
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <div className="font-semibold text-ink-dark truncate">{prop.title}</div>
                        <div className="text-xs text-ink-muted truncate">
                          {[prop.area_locality, prop.city].filter(Boolean).join(", ")}
                        </div>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <div>{prop.category?.name}</div>
                        <div className="text-[11px] uppercase text-ink-muted">
                          {prop.listing_type}
                        </div>
                      </td>
                      <td className="p-3.5 font-semibold text-navy-primary whitespace-nowrap">
                        {prop.price_formatted}
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          disabled={!hasPermission("properties.publish")}
                          onClick={() => void handleToggleFeatured(prop.id)}
                          className={`p-1.5 rounded cursor-pointer disabled:opacity-40 ${
                            prop.is_featured ? "text-luxury-gold" : "text-ink-muted/40"
                          }`}
                          title="Toggle Featured"
                        >
                          <Star className="w-4 h-4 fill-current" />
                        </button>
                      </td>
                      <td className="p-3.5">
                        {hasPermission("properties.publish") ? (
                          <select
                            value={prop.status}
                            onChange={(e) => void handleStatusChange(prop.id, e.target.value)}
                            className="h-8 rounded border border-border-subtle px-2 text-xs bg-white capitalize"
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="unpublished">Unpublished</option>
                            <option value="sold">Sold</option>
                            <option value="rented">Rented</option>
                          </select>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-surface-grey text-xs capitalize">
                            {prop.status}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap space-x-2">
                        {prop.status === "published" && (
                          <Link
                            href={`/en/property/${prop.slug}`}
                            target="_blank"
                            className="inline-flex p-1.5 rounded border border-border-subtle text-ink-muted hover:text-navy-primary"
                            title="View Public Listing"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/properties/${prop.id}/edit`}
                          className="inline-flex p-1.5 rounded border border-border-subtle text-navy-primary hover:bg-surface-grey"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        {hasPermission("properties.delete") && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prop)}
                            className="inline-flex p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {meta.last_page > 1 && (
          <div className="flex justify-center gap-2">
            <button
              type="button"
              disabled={meta.current_page <= 1}
              onClick={() => void loadProperties(meta.current_page - 1)}
              className="px-3 py-1.5 rounded border bg-white text-xs disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="text-xs self-center">
              Page {meta.current_page} of {meta.last_page}
            </span>
            <button
              type="button"
              disabled={meta.current_page >= meta.last_page}
              onClick={() => void loadProperties(meta.current_page + 1)}
              className="px-3 py-1.5 rounded border bg-white text-xs disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-navy-primary">
              Delete {deleteTarget.property_code}?
            </h3>
            <p className="text-xs text-ink-muted">
              Are you sure you want to delete &ldquo;{deleteTarget.title}&rdquo;? This property will be removed from listings.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded border text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                className="px-4 py-2 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

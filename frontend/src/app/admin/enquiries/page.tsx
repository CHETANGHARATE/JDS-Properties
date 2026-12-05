"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye, MessageCircle, Phone, Search } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import type { PaginatedResponse } from "@/types";
import type { EnquiryItem } from "@/types/admin";

const STATUS_OPTIONS = [
  "new",
  "assigned",
  "contacted",
  "follow_up_required",
  "site_visit_scheduled",
  "negotiation",
  "converted",
  "closed",
  "not_interested",
];

const TYPE_OPTIONS = [
  "buy_property",
  "sell_property",
  "rent_property",
  "agricultural_land",
  "na_plot",
  "farmhouse_plot",
  "villa_bungalow",
  "commercial_property",
  "site_visit_request",
  "general_enquiry",
];

export default function AdminEnquiriesPage() {
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<EnquiryItem[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);

  const buildFilterQuery = useCallback(
    (page?: number) => {
      const qs = new URLSearchParams();
      if (page) qs.set("page", String(page));
      qs.set("per_page", "15");
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      if (typeFilter) qs.set("enquiry_type", typeFilter);
      if (fromDate) qs.set("from", fromDate);
      if (toDate) qs.set("to", toDate);
      return qs.toString();
    },
    [search, statusFilter, typeFilter, fromDate, toDate]
  );

  const loadEnquiries = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const res = await apiRequest<PaginatedResponse<EnquiryItem>>(
          `/admin/enquiries?${buildFilterQuery(page)}`
        );
        setItems(res.data);
        setMeta(res.meta);
      } finally {
        setLoading(false);
      }
    },
    [buildFilterQuery]
  );

  useEffect(() => {
    let active = true;
    apiRequest<PaginatedResponse<EnquiryItem>>(`/admin/enquiries?${buildFilterQuery(1)}`)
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
  }, [buildFilterQuery]);

  const exportUrl = `/api/v1/admin/enquiries/export?${buildFilterQuery()}`;

  return (
    <AdminShell title="Enquiry CRM">
      <div className="space-y-6">
        {/* Filters & Export */}
        <div className="bg-white rounded-lg border border-border-subtle p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-navy-primary mb-1">Search</label>
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ref, name, mobile, email..."
                className="w-full h-10 rounded-md border border-border-subtle pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white capitalize"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white capitalize"
            >
              <option value="">All Types</option>
              {TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">From</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-primary mb-1">To</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full h-10 rounded-md border border-border-subtle px-2 text-xs"
              />
            </div>
          </div>

          {hasPermission("enquiries.export") && (
            <a
              href={exportUrl}
              className="h-10 px-4 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4 text-luxury-gold" />
              <span>Export CSV</span>
            </a>
          )}
        </div>

        {/* CRM Table */}
        <div className="bg-white rounded-lg border border-border-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-grey border-b border-border-subtle text-navy-primary font-semibold">
                <tr>
                  <th className="p-3.5">Ref #</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Type & Property</th>
                  <th className="p-3.5">Budget / Location</th>
                  <th className="p-3.5">Assigned To</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Lang / Date</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-ink-muted">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-ink-muted">
                      No matching enquiries found.
                    </td>
                  </tr>
                ) : (
                  items.map((enq) => (
                    <tr key={enq.id} className="hover:bg-surface-grey/40">
                      <td className="p-3.5 font-bold text-navy-primary whitespace-nowrap">
                        <Link href={`/admin/enquiries/${enq.id}`} className="hover:underline">
                          {enq.reference_number}
                        </Link>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-ink-dark">{enq.full_name}</div>
                        <div className="text-xs text-ink-muted">{enq.mobile_number}</div>
                        {enq.email && <div className="text-xs text-ink-muted">{enq.email}</div>}
                      </td>
                      <td className="p-3.5">
                        <div className="capitalize font-medium text-navy-primary">
                          {enq.enquiry_type.replace(/_/g, " ")}
                        </div>
                        {enq.property_code_snapshot && (
                          <div className="text-xs text-ink-muted truncate max-w-[180px]">
                            {enq.property_code_snapshot} — {enq.property_title_snapshot}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 text-xs">
                        <div>{enq.preferred_location || "—"}</div>
                        {(enq.budget_max || enq.expected_price) && (
                          <div className="font-semibold text-navy-primary">
                            ₹ {Number(enq.budget_max || enq.expected_price).toLocaleString("en-IN")}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 text-xs">
                        {enq.assignee?.name ?? <span className="text-ink-muted">Unassigned</span>}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded bg-surface-grey text-navy-primary text-xs font-semibold capitalize whitespace-nowrap">
                          {enq.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="p-3.5 text-xs text-ink-muted whitespace-nowrap">
                        <div className="font-semibold text-navy-primary uppercase">
                          {enq.preferred_language}
                        </div>
                        <div>{new Date(enq.created_at).toLocaleDateString()}</div>
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                        <a
                          href={`tel:${enq.mobile_number}`}
                          className="inline-flex p-1.5 rounded border border-border-subtle text-navy-primary hover:bg-surface-grey"
                          title="Call Customer"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={`https://wa.me/${enq.mobile_number.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex p-1.5 rounded border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          title="Open WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                        <Link
                          href={`/admin/enquiries/${enq.id}`}
                          className="inline-flex p-1.5 rounded bg-navy-primary text-white hover:bg-navy-hover transition-colors"
                          title="Manage Enquiry"
                        >
                          <Eye className="w-3.5 h-3.5 text-luxury-gold" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {meta.last_page > 1 && (
          <div className="flex justify-center gap-2">
            <button
              type="button"
              disabled={meta.current_page <= 1}
              onClick={() => void loadEnquiries(meta.current_page - 1)}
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
              onClick={() => void loadEnquiries(meta.current_page + 1)}
              className="px-3 py-1.5 rounded border bg-white text-xs disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

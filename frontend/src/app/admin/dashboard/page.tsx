"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  FileEdit,
  MessageSquare,
  PhoneCall,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import type { DashboardData } from "@/types/admin";

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ success: boolean; data: DashboardData }>("/admin/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load dashboard."))
      .finally(() => setLoading(false));
  }, []);

  const maxChartCount = Math.max(
    1,
    ...(data?.monthly_enquiry_chart.map((m) => m.count) ?? [1])
  );

  return (
    <AdminShell title="Dashboard Overview">
      {loading && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 rounded-lg bg-white border border-border-subtle" />
          ))}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-8">
          {/* 10 Live Database KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: "Total Properties", value: data.stats.total_properties, icon: Building2 },
              { label: "Published", value: data.stats.published_properties, icon: CheckCircle2 },
              { label: "Drafts", value: data.stats.draft_properties, icon: FileEdit },
              { label: "Sold", value: data.stats.sold_properties, icon: Sparkles },
              { label: "Rented", value: data.stats.rented_properties, icon: Building2 },
              { label: "Total Enquiries", value: data.stats.total_enquiries, icon: MessageSquare },
              { label: "New Enquiries", value: data.stats.new_enquiries, icon: TrendingUp },
              { label: "Contacted", value: data.stats.contacted_enquiries, icon: PhoneCall },
              { label: "Pending Follow-ups", value: data.stats.pending_followups, icon: CalendarClock },
              { label: "Converted Leads", value: data.stats.converted_leads, icon: CheckCircle2 },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="bg-white rounded-lg border border-border-subtle p-4 shadow-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="text-xs text-ink-muted font-medium">{kpi.label}</div>
                    <div className="text-2xl font-bold text-navy-primary mt-1">{kpi.value}</div>
                  </div>
                  <div className="p-2 rounded-md bg-surface-grey">
                    <Icon className="w-4 h-4 text-luxury-gold" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Monthly Enquiry Chart + Category & Source Breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white rounded-lg border border-border-subtle p-5 space-y-4">
              <h2 className="font-serif text-lg font-bold text-navy-primary">
                Monthly Enquiry Trend (Last 6 Months)
              </h2>
              <div className="h-52 flex items-end gap-3 pt-4 border-b border-border-subtle pb-2">
                {data.monthly_enquiry_chart.map((bar) => {
                  const pct = Math.round((bar.count / maxChartCount) * 100);
                  return (
                    <div key={bar.key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-xs font-semibold text-navy-primary">{bar.count}</span>
                      <div className="w-full max-w-[44px] bg-surface-grey rounded-t overflow-hidden flex items-end h-36">
                        <div
                          className="w-full bg-navy-primary border-t-2 border-luxury-gold transition-all"
                          style={{ height: `${Math.max(pct, bar.count > 0 ? 8 : 2)}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-ink-muted text-center">{bar.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-lg border border-border-subtle p-5 space-y-3">
              <h2 className="font-serif text-lg font-bold text-navy-primary">
                By Property Category
              </h2>
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {data.property_category_stats.map((item) => (
                  <div key={item.slug} className="flex items-center justify-between text-sm">
                    <span className="text-ink-dark truncate">{item.name}</span>
                    <span className="font-semibold text-navy-primary bg-surface-grey px-2 py-0.5 rounded text-xs">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-lg border border-border-subtle p-5 space-y-3">
              <h2 className="font-serif text-lg font-bold text-navy-primary">
                Enquiry Sources
              </h2>
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {data.enquiry_source_stats.length > 0 ? (
                  data.enquiry_source_stats.map((item) => (
                    <div key={item.type} className="flex items-center justify-between text-sm">
                      <span className="text-ink-dark truncate">{item.label}</span>
                      <span className="font-semibold text-navy-primary bg-surface-grey px-2 py-0.5 rounded text-xs">
                        {item.count}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-ink-muted">No enquiries recorded yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Recent Enquiries, Latest Properties & Follow-Up Reminders */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-lg border border-border-subtle p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-navy-primary">
                  Recent Enquiries
                </h2>
                <Link href="/admin/enquiries" className="text-xs font-semibold text-navy-primary hover:text-luxury-gold-hover">
                  View All →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-border-subtle text-ink-muted">
                    <tr>
                      <th className="py-2 pr-3">Ref</th>
                      <th className="py-2 pr-3">Customer</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {data.recent_enquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td className="py-2.5 pr-3 font-semibold text-navy-primary">
                          <Link href={`/admin/enquiries/${enq.id}`} className="hover:underline">
                            {enq.reference_number}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-ink-dark">{enq.full_name}</div>
                          <div className="text-xs text-ink-muted">{enq.mobile_number}</div>
                        </td>
                        <td className="py-2.5 pr-3 capitalize text-xs">
                          {enq.enquiry_type.replace(/_/g, " ")}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="px-2 py-0.5 rounded bg-surface-grey text-navy-primary text-xs font-medium capitalize">
                            {enq.status.replace(/_/g, " ")}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-lg border border-border-subtle p-5 space-y-3">
                <h2 className="font-serif text-lg font-bold text-navy-primary">
                  Follow-Up Reminders
                </h2>
                {data.followup_reminders.length > 0 ? (
                  <div className="space-y-2.5">
                    {data.followup_reminders.map((rem) => (
                      <Link
                        key={rem.id}
                        href={`/admin/enquiries/${rem.id}`}
                        className="block p-3 rounded-md bg-surface-grey/60 hover:border-luxury-gold border border-border-subtle transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-navy-primary">
                          <span>{rem.reference_number} — {rem.full_name}</span>
                          <span className="text-luxury-gold-hover">
                            {rem.follow_up_at ? new Date(rem.follow_up_at).toLocaleDateString() : ""}
                          </span>
                        </div>
                        <div className="text-xs text-ink-muted mt-0.5">{rem.mobile_number}</div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted">No pending follow-ups scheduled.</p>
                )}
              </div>

              <div className="bg-white rounded-lg border border-border-subtle p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-navy-primary">
                    Latest Properties
                  </h2>
                  <Link href="/admin/properties" className="text-xs font-semibold text-navy-primary hover:text-luxury-gold-hover">
                    Manage →
                  </Link>
                </div>
                <div className="space-y-2">
                  {data.latest_properties.map((prop) => (
                    <Link
                      key={prop.id}
                      href={`/admin/properties/${prop.id}/edit`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-md hover:bg-surface-grey text-xs"
                    >
                      <div className="truncate">
                        <span className="font-bold text-navy-primary mr-2">{prop.property_code}</span>
                        <span className="text-ink-dark">{prop.title}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-surface-grey text-navy-primary uppercase text-[10px] font-semibold shrink-0">
                        {prop.status}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

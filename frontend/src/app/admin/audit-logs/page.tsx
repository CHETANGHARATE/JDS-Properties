"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import type { PaginatedResponse } from "@/types";
import type { AuditLogItem } from "@/types/admin";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 });
  const [actionFilter, setActionFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(
    async (page = 1) => {
      setLoading(true);
      const qs = new URLSearchParams({ page: String(page), per_page: "25" });
      if (actionFilter.trim()) qs.set("action", actionFilter.trim());
      try {
        const res = await apiRequest<PaginatedResponse<AuditLogItem>>(
          `/admin/audit-logs?${qs.toString()}`
        );
        setLogs(res.data);
        setMeta(res.meta);
      } finally {
        setLoading(false);
      }
    },
    [actionFilter]
  );

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({ page: "1", per_page: "25" });
    if (actionFilter.trim()) qs.set("action", actionFilter.trim());
    apiRequest<PaginatedResponse<AuditLogItem>>(`/admin/audit-logs?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setLogs(res.data);
        setMeta(res.meta);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [actionFilter]);

  return (
    <AdminShell title="Audit Logs">
      <div className="space-y-5">
        <div className="bg-white rounded-lg border border-border-subtle p-4 flex items-center gap-3">
          <input
            type="text"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Filter by action (e.g. property, auth, enquiry)..."
            className="h-10 w-full max-w-sm rounded border border-border-subtle px-3 text-sm"
          />
        </div>

        <div className="bg-white rounded-lg border border-border-subtle overflow-hidden">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-surface-grey border-b border-border-subtle text-navy-primary">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Actor</th>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Entity</th>
                <th className="p-3.5">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-ink-muted">
                    Loading audit logs...
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-3.5 text-xs whitespace-nowrap text-ink-muted">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="p-3.5 text-xs">
                      {log.user ? `${log.user.name} (${log.user.email})` : "Guest / System"}
                    </td>
                    <td className="p-3.5 font-semibold text-navy-primary text-xs">{log.action}</td>
                    <td className="p-3.5 text-xs">
                      {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ""}
                    </td>
                    <td className="p-3.5 text-xs text-ink-muted">{log.ip_address || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta.last_page > 1 && (
          <div className="flex justify-center gap-2">
            <button
              type="button"
              disabled={meta.current_page <= 1}
              onClick={() => void loadLogs(meta.current_page - 1)}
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
              onClick={() => void loadLogs(meta.current_page + 1)}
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

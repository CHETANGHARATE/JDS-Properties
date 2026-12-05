"use client";

import { useEffect, useState } from "react";
import { Plus, Power, Trash2 } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import type { PaginatedResponse } from "@/types";
import type { AdminRoleSummary, AdminUser } from "@/types/admin";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<AdminRoleSummary[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    const [uRes, rRes] = await Promise.all([
      apiRequest<PaginatedResponse<AdminUser>>("/admin/users?per_page=50"),
      apiRequest<{ data: AdminRoleSummary[] }>("/admin/roles"),
    ]);
    setUsers(uRes.data);
    setRoles(rRes.data);
    if (!roleId && rRes.data[1]) {
      setRoleId(rRes.data[1].id);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<PaginatedResponse<AdminUser>>("/admin/users?per_page=50"),
      apiRequest<{ data: AdminRoleSummary[] }>("/admin/roles"),
    ])
      .then(([uRes, rRes]) => {
        if (!active) return;
        setUsers(uRes.data);
        setRoles(rRes.data);
        if (rRes.data[1]) {
          setRoleId((prev) => prev || rRes.data[1].id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      await apiRequest("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          phone: phone || null,
          password,
          password_confirmation: password,
          role_ids: [roleId],
          is_active: true,
        }),
      });
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setFeedback("Team user created successfully.");
      await load();
    } catch (err) {
      setError((err as ApiRequestError).message || "Failed to create user.");
    }
  };

  const handleToggleActive = async (id: number) => {
    setError(null);
    try {
      await apiRequest(`/admin/users/${id}/toggle-active`, { method: "PATCH" });
      await load();
    } catch (err) {
      setError((err as ApiRequestError).message || "Cannot change status.");
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await apiRequest(`/admin/users/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError((err as ApiRequestError).message || "Cannot delete user.");
    }
  };

  return (
    <AdminShell title="Team Users & Roles">
      <div className="space-y-8">
        {error && <div className="p-3 rounded bg-red-50 text-xs text-red-700">{error}</div>}
        {feedback && (
          <div className="p-3 rounded bg-emerald-50 text-xs text-emerald-700">{feedback}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreate}
            className="lg:col-span-4 bg-white rounded-lg border border-border-subtle p-5 space-y-3.5"
          >
            <h2 className="font-serif text-lg font-bold text-navy-primary">Add Team Member</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Role *</label>
              <select
                value={roleId}
                onChange={(e) => setRoleId(Number(e.target.value))}
                className="w-full h-9 rounded border border-border-subtle px-3 text-sm bg-white"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Password (min 10 chars, mixed case + number) *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded bg-navy-primary hover:bg-navy-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-luxury-gold" />
              <span>Create Team User</span>
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-lg border border-border-subtle overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-grey border-b border-border-subtle text-navy-primary">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Last Login</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3.5">
                      <div className="font-semibold text-navy-primary">{u.name}</div>
                      <div className="text-xs text-ink-muted">{u.email}</div>
                    </td>
                    <td className="p-3.5 text-xs">
                      {u.roles.map((r) => r.name).join(", ")}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          u.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-ink-muted">
                      {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Never"}
                    </td>
                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(u.id)}
                        className="p-1.5 rounded border border-border-subtle text-navy-primary hover:bg-surface-grey cursor-pointer"
                        title="Activate / Deactivate"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(u.id)}
                        className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete User"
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

        {/* Role Permissions Overview */}
        <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-navy-primary">
            System Roles & Permissions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map((role) => (
              <div key={role.id} className="p-4 rounded border border-border-subtle space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-navy-primary text-sm">{role.name}</span>
                  <span className="text-xs text-ink-muted">{role.users_count ?? 0} users</span>
                </div>
                <p className="text-xs text-ink-muted">{role.description}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {role.permissions?.slice(0, 8).map((p) => (
                    <span
                      key={p.id}
                      className="px-2 py-0.5 rounded bg-surface-grey text-[10px] text-navy-primary"
                    >
                      {p.slug}
                    </span>
                  ))}
                  {(role.permissions?.length ?? 0) > 8 && (
                    <span className="text-[10px] text-ink-muted">
                      +{(role.permissions?.length ?? 0) - 8} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

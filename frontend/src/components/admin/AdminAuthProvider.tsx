"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import type { AdminUser } from "@/types/admin";

interface AdminAuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  hasPermission: (permission: string) => boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const isPublicAuthRoute = PUBLIC_ADMIN_PATHS.some((p) => pathname.startsWith(p));

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<{ success: boolean; data: AdminUser }>("/admin/me");
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ success: boolean; data: AdminUser }>("/admin/me")
      .then((res) => {
        if (active) setUser(res.data);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loading && !user && !isPublicAuthRoute) {
      router.replace("/admin/login");
    }
  }, [loading, user, isPublicAuthRoute, router]);

  const hasPermission = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.roles.some((r) => r.slug === "super_admin")) return true;
      return user.permissions.includes(permission);
    },
    [user]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/admin/logout", { method: "POST" });
    } finally {
      setUser(null);
      router.push("/admin/login");
    }
  }, [router]);

  return (
    <AdminAuthContext.Provider value={{ user, loading, hasPermission, refreshUser, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}

import type { Locale } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

export async function ensureCsrfCookie(): Promise<void> {
  await fetch("/sanctum/csrf-cookie", {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
  });
}

export interface ApiRequestError extends Error {
  status?: number;
  errors?: Record<string, string[]>;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { locale?: Locale; skipCsrf?: boolean } = {}
): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const needsCsrf = !["GET", "HEAD", "OPTIONS"].includes(method) && !options.skipCsrf;

  if (needsCsrf && !getCookie("XSRF-TOKEN")) {
    await ensureCsrfCookie();
  }

  const xsrf = getCookie("XSRF-TOKEN");
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.locale ? { "X-Locale": options.locale } : {}),
    ...(xsrf ? { "X-XSRF-TOKEN": xsrf } : {}),
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    credentials: "include",
    headers,
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(payload?.message || "Request failed") as ApiRequestError;
    err.status = res.status;
    err.errors = payload?.errors;
    throw err;
  }

  return payload as T;
}

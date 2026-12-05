"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, LogIn } from "lucide-react";
import { apiRequest, ensureCsrfCookie, type ApiRequestError } from "@/lib/api-client";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { refreshUser } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await ensureCsrfCookie();
      await apiRequest("/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password, remember }),
      });
      await refreshUser();
      router.replace("/admin/dashboard");
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setError(apiErr.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-primary flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-2xl border-t-4 border-luxury-gold p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-md bg-navy-primary mx-auto flex items-center justify-center border border-luxury-gold">
            <Lock className="w-5 h-5 text-luxury-gold" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-navy-primary">
            JDS Properties — Admin CRM
          </h1>
          <p className="text-xs text-ink-muted">
            Sign in with your authorized team account
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-navy-primary mb-1">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-navy-primary mb-1">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-ink-dark cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-border-subtle"
              />
              <span>Remember me</span>
            </label>
            <Link
              href="/admin/forgot-password"
              className="text-navy-primary hover:text-luxury-gold-hover font-medium"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-md bg-navy-primary hover:bg-navy-secondary text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-luxury-gold" />
            <span>{loading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

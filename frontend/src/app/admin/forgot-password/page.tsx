"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { apiRequest, ensureCsrfCookie, type ApiRequestError } from "@/lib/api-client";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      await ensureCsrfCookie();
      const res = await apiRequest<{ success: boolean; message: string }>("/admin/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(res.message);
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setError(apiErr.message || "Unable to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-secondary flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl border-t-4 border-luxury-gold p-8 space-y-6">
        <div className="text-center space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/jds-logo.png"
            alt="JDS Properties"
            width={64}
            height={64}
            className="w-16 h-16 object-contain mx-auto"
          />
          <h1 className="font-serif text-2xl font-bold text-navy-primary">Reset Password</h1>
          <p className="text-xs text-ink-muted">
            Enter your admin email address to receive a password reset link.
          </p>
        </div>

        {message && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-md bg-navy-primary hover:bg-navy-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Mail className="w-4 h-4 text-luxury-gold" />
            <span>{loading ? "Sending..." : "Send Reset Link"}</span>
          </button>
        </form>

        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-primary hover:text-luxury-gold-hover"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}

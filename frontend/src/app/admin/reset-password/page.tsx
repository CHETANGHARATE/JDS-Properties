"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { KeyRound } from "lucide-react";
import { apiRequest, ensureCsrfCookie, type ApiRequestError } from "@/lib/api-client";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [token] = useState(searchParams.get("token") || "");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await ensureCsrfCookie();
      const res = await apiRequest<{ success: boolean; message: string }>("/admin/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token,
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });
      setSuccessMsg(res.message);
    } catch (err) {
      const apiErr = err as ApiRequestError;
      setError(apiErr.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-lg shadow-2xl border-t-4 border-luxury-gold p-8 space-y-6">
      <div className="text-center space-y-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/jds-logo.png"
          alt="JDS Properties"
          width={64}
          height={64}
          className="w-16 h-16 object-contain mx-auto"
        />
        <h1 className="font-serif text-2xl font-bold text-navy-primary">Set New Password</h1>
      </div>

      {successMsg ? (
        <div className="space-y-4">
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {successMsg}
          </div>
          <Link
            href="/admin/login"
            className="block w-full text-center py-2.5 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold transition-colors"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              New Password (min 10 chars, mixed case + number)
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-primary mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              required
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-md bg-navy-primary hover:bg-navy-hover text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-luxury-gold" />
            <span>{loading ? "Updating..." : "Reset Password"}</span>
          </button>
        </form>
      )}
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <div className="min-h-screen bg-navy-secondary flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-white text-sm">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}

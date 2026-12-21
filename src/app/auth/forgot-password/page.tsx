"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MastheadLogo } from "@/components/layout/MastheadLogo";
import { NEUTRAL_RESET_CONFIRMATION } from "@/lib/auth/password-validation";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setStatusMessage({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    setIsPending(true);
    setStatusMessage(null);

    try {
      const supabase = createClient();
      await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      });
    } catch {
      // Swallow provider errors so email existence cannot be enumerated
    } finally {
      setIsPending(false);
      setStatusMessage({
        type: "success",
        text: NEUTRAL_RESET_CONFIRMATION,
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10 sm:px-6">
      <div className="w-full max-w-md overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
        <div className="h-1.5 w-full bg-[#D71920]" />

        <div className="border-b border-[#E2E8F0] bg-white px-6 py-5 text-center">
          <Link href="/te" className="inline-flex justify-center">
            <MastheadLogo
              logoUrl={null}
              brandNameEn="TELANGANA COVERAGE"
              brandNameTe="తెలంగాణ కవరేజ్"
              locale="en"
              align="center"
              theme="light"
            />
          </Link>
          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 rounded border border-[#0B2D64]/20 bg-[#0B2D64] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FFD43B]" />
              ACCOUNT RECOVERY
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="border-l-4 border-[#D71920] pl-3">
            <h1 className="text-lg font-extrabold uppercase tracking-wide text-[#0B2D64]">
              Forgot Password
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Enter your registered newsroom email address to receive a password
              reset link.
            </p>
          </div>

          {statusMessage && (
            <div
              role={statusMessage.type === "error" ? "alert" : "status"}
              className={
                statusMessage.type === "success"
                  ? "mt-4 rounded border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800"
                  : "mt-4 rounded border border-[#D71920]/40 bg-[#D71920]/10 px-3.5 py-2.5 text-sm font-medium text-[#D71920]"
              }
            >
              {statusMessage.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#0B2D64]"
              >
                Email Address
              </label>
              <input
                id="forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] transition-colors focus:border-[#0B2D64] focus:outline-none focus:ring-2 focus:ring-[#0B2D64]/20"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded bg-[#D71920] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B01218] disabled:opacity-60"
            >
              {isPending ? "Sending link..." : "Send Reset Link"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#475569]">
            <Link href="/reporter/login" className="font-medium text-[#0B2D64] hover:text-[#D71920]">
              Reporter Sign In
            </Link>
            <Link href="/admin/login" className="font-medium text-[#0B2D64] hover:text-[#D71920]">
              Admin Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Telangana Coverage error boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F9] px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#E2E8F0] bg-tc-white text-center shadow-sm">
        <div className="bg-[#0B2D64] px-6 py-4 text-tc-white">
          <p className="text-lg font-extrabold tracking-tight">
            <span className="text-tc-red">TELANGANA</span> COVERAGE
          </p>
          <p className="text-xs text-zinc-300">Telangana&apos;s Independent News Portal</p>
        </div>

        <div className="p-8">
          <span className="inline-block rounded-full bg-tc-red/10 px-3 py-1 text-xs font-bold uppercase text-tc-red">
            Something Went Wrong
          </span>
          <h1 className="mt-3 text-2xl font-bold text-[#0B2D64]">
            Temporary Newsroom Error
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            We encountered an unexpected error loading this page. Please retry
            or return to the homepage.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-md bg-tc-red px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-tc-red-dark"
            >
              Try Again
            </button>
            <Link
              href="/te"
              className="rounded-md border border-[#0B2D64] bg-tc-white px-5 py-2.5 text-sm font-semibold text-[#0B2D64] transition-colors hover:bg-[#F1F5F9]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

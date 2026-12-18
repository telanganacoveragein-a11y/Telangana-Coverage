"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n/config";

interface HeaderSearchBarProps {
  locale: Locale;
  variant?: "light" | "red" | "navy";
}

export function HeaderSearchBar({
  locale,
  variant = "light",
}: HeaderSearchBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLight = variant === "light";
  const isNavy = variant === "navy";
  const placeholder = "వార్తలు వెతకండి...";

  return (
    <>
      {/* Desktop inline search */}
      <form
        action={`/${locale}/search`}
        method="get"
        role="search"
        className={
          isNavy
            ? "hidden shrink-0 items-center overflow-hidden rounded-full bg-white p-0.5 shadow-xs md:flex"
            : "hidden shrink-0 items-center md:flex"
        }
      >
        <label htmlFor={`header-desktop-search-${variant}`} className="sr-only">
          వార్తలు వెతకండి
        </label>
        <input
          id={`header-desktop-search-${variant}`}
          type="search"
          name="q"
          placeholder={placeholder}
          lang="te"
          className={
            isNavy
              ? "h-7 w-40 rounded-l-full bg-transparent px-3 text-xs text-[#121212] placeholder:text-zinc-500 focus:outline-none lg:w-52"
              : isLight
                ? "h-9 w-56 rounded-l border border-zinc-300 bg-[#F4F4F5] px-3 text-xs text-[#121212] placeholder:text-zinc-500 focus:border-[#D71920] focus:bg-white focus:outline-none lg:w-72"
                : "h-8 w-40 rounded-l border border-white/25 bg-tc-white px-2.5 text-xs text-tc-black placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white lg:w-52"
          }
        />
        <button
          type="submit"
          aria-label="Search"
          className={
            isNavy
              ? "inline-flex h-7 w-8 items-center justify-center rounded-full bg-[#D71920] text-white transition-colors hover:bg-[#0B2545] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0B2545]"
              : isLight
                ? "inline-flex h-9 items-center justify-center rounded-r border border-l-0 border-[#121212] bg-[#121212] px-3 text-white transition-colors hover:border-[#D71920] hover:bg-[#D71920] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D71920]"
                : "inline-flex h-8 items-center justify-center rounded-r border border-l-0 border-white/25 bg-tc-black px-2.5 text-tc-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
          }
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>

      {/* Mobile expandable search trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-expanded={mobileOpen}
        aria-controls="header-mobile-search-panel"
        aria-label={mobileOpen ? "Close search" : "Open search"}
        className={
          isLight
            ? "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-zinc-300 bg-white text-[#121212] transition-colors hover:border-[#D71920] hover:text-[#D71920] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D71920] md:hidden"
            : "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-white/25 bg-[#0A2463] text-white transition-colors hover:bg-[#D71920] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white md:hidden"
        }
      >
        {mobileOpen ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Search className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Mobile expandable search bar */}
      {mobileOpen && (
        <div
          id="header-mobile-search-panel"
          className={
            isLight
              ? "basis-full border-t border-tc-border pt-2.5 md:hidden"
              : "basis-full border-t border-white/20 pt-2 md:hidden"
          }
        >
          <form
            action={`/${locale}/search`}
            method="get"
            role="search"
            className="flex min-w-0 items-center gap-1.5"
          >
            <label htmlFor="header-mobile-search" className="sr-only">
              వార్తలు వెతకండి
            </label>
            <input
              id="header-mobile-search"
              type="search"
              name="q"
              autoFocus
              placeholder={placeholder}
              lang="te"
              className="h-10 min-w-0 flex-1 rounded border border-zinc-300 bg-white px-3 text-sm text-[#121212] placeholder:text-zinc-500 focus:border-[#D71920] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded bg-[#002B5B] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#D71920] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D71920]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>వెతకండి</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}

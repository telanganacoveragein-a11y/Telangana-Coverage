"use client";

import { ChevronDown, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HeaderSearchBar } from "@/components/layout/HeaderSearchBar";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils/cn";

export interface HeaderCategoryNavItem {
  slug: string;
  name_te: string;
  name_en: string;
}

export interface HeaderDistrictNavItem {
  slug: string;
  name_te: string;
  name_en: string;
}

interface HeaderCategoryNavProps {
  locale: Locale;
  categories: ReadonlyArray<HeaderCategoryNavItem>;
  districts?: ReadonlyArray<HeaderDistrictNavItem>;
}

const PRIMARY_LINKS = [
  { labelTe: "తెలంగాణ", slug: "telangana", isDistricts: false },
  { labelTe: "జిల్లాలు", slug: "districts", isDistricts: true },
  { labelTe: "రాజకీయాలు", slug: "politics", isDistricts: false },
  { labelTe: "క్రైమ్", slug: "crime", isDistricts: false },
  { labelTe: "ప్రభుత్వ వార్తలు", slug: "government-news", isDistricts: false },
] as const;

const SECONDARY_LINKS = [
  { labelTe: "విద్య", slug: "education" },
  { labelTe: "ఉద్యోగాలు", slug: "jobs" },
  { labelTe: "ఆరోగ్యం", slug: "health" },
  { labelTe: "వ్యవసాయం", slug: "agriculture" },
  { labelTe: "వ్యాపారం", slug: "business" },
  { labelTe: "క్రీడలు", slug: "sports" },
  { labelTe: "సినిమా", slug: "entertainment" },
] as const;

const HANDLED_SLUGS = new Set<string>([
  "telangana",
  "districts",
  "politics",
  "crime",
  "government-news",
  "education",
  "jobs",
  "health",
  "agriculture",
  "business",
  "sports",
  "entertainment",
  "cinema",
  "education-jobs",
  "government-jobs",
]);

const FALLBACK_MORE_CATEGORIES: ReadonlyArray<HeaderCategoryNavItem> = [
  { slug: "local-news", name_te: "స్థానిక వార్తలు", name_en: "Local News" },
  { slug: "hyderabad", name_te: "హైదరాబాద్", name_en: "Hyderabad" },
  { slug: "technology", name_te: "టెక్నాలజీ", name_en: "Technology" },
  { slug: "national", name_te: "జాతీయం", name_en: "National" },
  { slug: "international", name_te: "అంతర్జాతీయం", name_en: "International" },
];

export function HeaderCategoryNav({
  locale,
  categories,
  districts = [],
}: HeaderCategoryNavProps) {
  const pathname = usePathname() ?? "";
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMoreOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMoreOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreOpen]);

  const isHomeActive =
    pathname === `/${locale}` || pathname === `/${locale}/`;

  const remainingCategories = (() => {
    const fromDb = categories.filter((cat) => !HANDLED_SLUGS.has(cat.slug));
    if (fromDb.length > 0) return fromDb;
    return FALLBACK_MORE_CATEGORIES;
  })();

  const quickDistricts = districts.slice(0, 8);

  function isPathActive(href: string, slug: string, isDistricts = false) {
    if (isDistricts) {
      return (
        pathname.startsWith(`/${locale}/districts`) ||
        pathname.startsWith(`/${locale}/district/`)
      );
    }
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      pathname === `/${locale}/category/${slug}`
    );
  }

  return (
    <nav
      aria-label="Primary news navigation"
      className="hidden bg-[#002B5B] text-white md:sticky md:top-0 md:z-40 md:block md:shadow-md"
    >
      {/* Row 1: Primary Navy Bar + Active Red Home Tab + Search */}
      <div className="border-b border-[#0E3D75] bg-[#002B5B]">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center overflow-x-auto no-scrollbar">
            <Link
              href={`/${locale}`}
              prefetch={true}
              aria-current={isHomeActive ? "page" : undefined}
              lang="te"
              className={cn(
                "inline-flex min-h-[42px] shrink-0 items-center gap-1.5 px-3.5 py-2 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                isHomeActive
                  ? "bg-[#D71920] text-white"
                  : "bg-[#D71920]/90 text-white hover:bg-[#D71920]"
              )}
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>హోమ్</span>
            </Link>

            {PRIMARY_LINKS.map((item) => {
              const href = item.isDistricts
                ? `/${locale}/districts`
                : `/${locale}/categories/${item.slug}`;
              const active = isPathActive(href, item.slug, item.isDistricts);

              return (
                <Link
                  key={item.slug}
                  href={href}
                  prefetch={true}
                  lang="te"
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-[42px] shrink-0 items-center border-b-2 px-3.5 py-2 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                    active
                      ? "border-[#D71920] bg-[#0A2463] text-[#FACC15]"
                      : "border-transparent text-white hover:bg-[#0A2463] hover:text-[#FACC15]"
                  )}
                >
                  {item.labelTe}
                </Link>
              );
            })}
          </div>

          <HeaderSearchBar locale={locale} variant="navy" />
        </div>
      </div>

      {/* Row 2: Secondary Darker Navy Bar + మరిన్ని Dropdown */}
      <div className="border-b-2 border-[#D71920] bg-[#061E47]">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-0.5 py-0.5">
            {SECONDARY_LINKS.map((item) => {
              const href = `/${locale}/categories/${item.slug}`;
              const active = isPathActive(href, item.slug);

              return (
                <Link
                  key={item.slug}
                  href={href}
                  prefetch={true}
                  lang="te"
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-[36px] shrink-0 items-center rounded-xs px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white",
                    active
                      ? "bg-[#D71920] text-white"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {item.labelTe}
                </Link>
              );
            })}

            {/* మరిన్ని Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                lang="te"
                className={cn(
                  "inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xs px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white",
                  moreOpen
                    ? "bg-[#D71920] text-white"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                )}
              >
                <span>మరిన్ని</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    moreOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>

              {moreOpen && (
                <div className="absolute left-0 top-full z-50 mt-1 w-72 rounded border border-zinc-200 bg-white p-3 text-[#121212] shadow-xl">
                  <div className="space-y-3">
                    <div>
                      <p className="mb-1.5 border-b border-zinc-200 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-[#002B5B]">
                        ఇతర విభాగాలు
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {remainingCategories.map((cat) => (
                          <Link
                            key={cat.slug}
                            href={`/${locale}/categories/${cat.slug}`}
                            onClick={() => setMoreOpen(false)}
                            lang="te"
                            className="rounded px-2 py-1.5 text-xs font-semibold text-[#121212] transition-colors hover:bg-zinc-100 hover:text-[#D71920]"
                          >
                            {cat.name_te}
                          </Link>
                        ))}
                        <Link
                          href={`/${locale}/videos`}
                          onClick={() => setMoreOpen(false)}
                          lang="te"
                          className="rounded px-2 py-1.5 text-xs font-semibold text-[#121212] transition-colors hover:bg-zinc-100 hover:text-[#D71920]"
                        >
                          వీడియోలు
                        </Link>
                        <Link
                          href={`/${locale}/live`}
                          onClick={() => setMoreOpen(false)}
                          lang="te"
                          className="rounded px-2 py-1.5 text-xs font-bold text-[#D71920] transition-colors hover:bg-red-50"
                        >
                          ● లైవ్ టీవీ
                        </Link>
                      </div>
                    </div>

                    {quickDistricts.length > 0 && (
                      <div>
                        <div className="mb-1.5 flex items-center justify-between border-b border-zinc-200 pb-1">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#002B5B]">
                            ప్రధాన జిల్లాలు
                          </span>
                          <Link
                            href={`/${locale}/districts`}
                            onClick={() => setMoreOpen(false)}
                            lang="te"
                            className="text-[11px] font-bold text-[#D71920] hover:underline"
                          >
                            అన్ని 33 →
                          </Link>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {quickDistricts.map((dist) => (
                            <Link
                              key={dist.slug}
                              href={`/${locale}/districts/${dist.slug}`}
                              onClick={() => setMoreOpen(false)}
                              lang="te"
                              className="rounded border border-zinc-200 bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-medium text-[#121212] hover:border-[#D71920] hover:text-[#D71920]"
                            >
                              {dist.name_te}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/${locale}/videos`}
              className="rounded px-2.5 py-1 text-xs font-semibold text-blue-100 transition-colors hover:bg-white/10 hover:text-white"
              lang="te"
            >
              వీడియోలు
            </Link>
            <Link
              href={`/${locale}/live`}
              className="inline-flex items-center gap-1 rounded bg-[#D71920] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-[#A91218]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              <span>LIVE TV</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

"use client";

import { ChevronDown, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HeaderSearchBar } from "@/components/layout/HeaderSearchBar";
import type { Locale } from "@/i18n/config";
import { TELANGANA_DISTRICTS } from "@/lib/constants/telangana";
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

const PRIMARY_LINKS_AFTER_DISTRICTS = [
  { labelTe: "రాజకీయాలు", slug: "politics" },
  { labelTe: "క్రైమ్", slug: "crime" },
  { labelTe: "ప్రభుత్వ వార్తలు", slug: "government-news" },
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
  const [districtsOpen, setDistrictsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const districtsRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!districtsOpen && !moreOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (districtsRef.current && !districtsRef.current.contains(target)) {
        setDistrictsOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(target)) {
        setMoreOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDistrictsOpen(false);
        setMoreOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [districtsOpen, moreOpen]);

  const isHomeActive =
    pathname === `/${locale}` || pathname === `/${locale}/`;
  const isDistrictsActive =
    pathname.startsWith(`/${locale}/districts`) ||
    pathname.startsWith(`/${locale}/district/`);

  const allDistricts =
    districts.length > 0 ? districts : TELANGANA_DISTRICTS;

  const remainingCategories = (() => {
    const fromDb = categories.filter((cat) => !HANDLED_SLUGS.has(cat.slug));
    if (fromDb.length > 0) return fromDb;
    return FALLBACK_MORE_CATEGORIES;
  })();

  function isPathActive(href: string, slug: string) {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      pathname === `/${locale}/category/${slug}`
    );
  }

  return (
    <nav
      aria-label="Primary news navigation"
      className="hidden bg-[#0B2545] text-white md:sticky md:top-0 md:z-40 md:block md:shadow-md"
    >
      {/* Row 1: Red Home Button + Primary Categories + Districts 33 Dropdown + Search */}
      <div className="border-b border-white/15 bg-[#0B2545]">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-0.5">
            {/* Solid Red Home Icon Square Button */}
            <Link
              href={`/${locale}`}
              prefetch={true}
              aria-label="హోమ్"
              aria-current={isHomeActive ? "page" : undefined}
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center bg-[#D71920] text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>

            {/* హోమ్ */}
            <Link
              href={`/${locale}`}
              prefetch={true}
              aria-current={isHomeActive ? "page" : undefined}
              lang="te"
              className={cn(
                "inline-flex min-h-[42px] shrink-0 items-center px-3 py-2 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                isHomeActive
                  ? "bg-white/10 text-[#FACC15]"
                  : "text-white hover:bg-white/10 hover:text-[#FACC15]"
              )}
            >
              హోమ్
            </Link>

            {/* తెలంగాణ */}
            <Link
              href={`/${locale}/categories/telangana`}
              prefetch={true}
              lang="te"
              aria-current={
                isPathActive(`/${locale}/categories/telangana`, "telangana")
                  ? "page"
                  : undefined
              }
              className={cn(
                "inline-flex min-h-[42px] shrink-0 items-center gap-1 px-3 py-2 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                isPathActive(`/${locale}/categories/telangana`, "telangana")
                  ? "bg-white/10 text-[#FACC15]"
                  : "text-white hover:bg-white/10 hover:text-[#FACC15]"
              )}
            >
              <span>తెలంగాణ</span>
            </Link>

            {/* జిల్లాలు (33 Districts Dropdown) */}
            <div ref={districtsRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setDistrictsOpen((prev) => !prev);
                  setMoreOpen(false);
                }}
                aria-expanded={districtsOpen}
                aria-haspopup="true"
                lang="te"
                className={cn(
                  "inline-flex min-h-[42px] shrink-0 items-center gap-1 px-3 py-2 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                  districtsOpen || isDistrictsActive
                    ? "bg-white/10 text-[#FACC15]"
                    : "text-white hover:bg-white/10 hover:text-[#FACC15]"
                )}
              >
                <span>జిల్లాలు</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    districtsOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>

              {districtsOpen && (
                <div className="absolute left-0 top-full z-50 mt-0.5 w-[440px] max-w-[90vw] rounded border border-zinc-200 bg-white p-3 text-[#121212] shadow-2xl">
                  <div className="mb-2 flex items-center justify-between border-b border-zinc-200 pb-1.5">
                    <span
                      lang="te"
                      className="text-xs font-extrabold text-[#0B2545]"
                    >
                      తెలంగాణ 33 జిల్లాలు
                    </span>
                    <Link
                      href={`/${locale}/districts`}
                      onClick={() => setDistrictsOpen(false)}
                      lang="te"
                      className="text-xs font-bold text-[#D71920] hover:underline"
                    >
                      అన్ని జిల్లాలు →
                    </Link>
                  </div>
                  <div className="grid max-h-72 grid-cols-3 gap-1 overflow-y-auto pr-1">
                    {allDistricts.map((dist) => (
                      <Link
                        key={dist.slug}
                        href={`/${locale}/district/${dist.slug}`}
                        onClick={() => setDistrictsOpen(false)}
                        lang="te"
                        className="truncate rounded px-2 py-1 text-xs font-medium text-[#121212] transition-colors hover:bg-[#0B2545] hover:text-white"
                      >
                        {dist.name_te}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* రాజకీయాలు, క్రైమ్, ప్రభుత్వ వార్తలు */}
            {PRIMARY_LINKS_AFTER_DISTRICTS.map((item) => {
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
                    "inline-flex min-h-[42px] shrink-0 items-center px-3 py-2 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white",
                    active
                      ? "bg-white/10 text-[#FACC15]"
                      : "text-white hover:bg-white/10 hover:text-[#FACC15]"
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

      {/* Row 2: Secondary Navigation Bar + మరిన్ని Dropdown */}
      <div className="bg-[#081D38]">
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
            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen((prev) => !prev);
                  setDistrictsOpen(false);
                }}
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
                <div className="absolute left-0 top-full z-50 mt-0.5 w-72 rounded border border-zinc-200 bg-white p-3 text-[#121212] shadow-2xl">
                  <div className="space-y-3">
                    <div>
                      <p
                        lang="te"
                        className="mb-1.5 border-b border-zinc-200 pb-1 text-xs font-extrabold text-[#0B2545]"
                      >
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
              className="inline-flex items-center gap-1 rounded-full bg-[#D71920] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-[#B91C1C]"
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

"use client";

import { Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils/cn";

export interface HeaderCategoryNavItem {
  slug: string;
  name_te: string;
  name_en: string;
}

interface HeaderCategoryNavProps {
  locale: Locale;
  categories: ReadonlyArray<HeaderCategoryNavItem>;
}

export function HeaderCategoryNav({
  locale,
  categories,
}: HeaderCategoryNavProps) {
  const pathname = usePathname() ?? "";

  const isHomeActive =
    pathname === `/${locale}` || pathname === `/${locale}/`;
  const isVideosActive = pathname.startsWith(`/${locale}/videos`);
  const isLiveActive = pathname.startsWith(`/${locale}/live`);

  const baseItemClass =
    "inline-flex min-h-[42px] shrink-0 items-center px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FFD43B] sm:text-sm";
  const activeItemClass = "bg-[#D71920] text-white font-bold";
  const inactiveItemClass =
    "font-bold text-white hover:bg-[#D71920] hover:text-white";

  return (
    <nav
      aria-label="News categories"
      className="w-full max-w-full overflow-x-hidden border-b border-[#07214A] bg-[#0B2D64] text-white"
    >
      <div className="mx-auto flex w-full max-w-[72rem] items-center gap-0.5 overflow-x-auto px-3 sm:px-4 no-scrollbar scrollbar-hide">
        <Link
          href={`/${locale}`}
          prefetch={true}
          aria-current={isHomeActive ? "page" : undefined}
          className={cn(
            baseItemClass,
            "gap-1.5",
            isHomeActive ? activeItemClass : inactiveItemClass
          )}
        >
          <Home className="hidden h-4 w-4 shrink-0 sm:inline-block" aria-hidden="true" />
          <span>HOME</span>
        </Link>

        {categories.map((category) => {
          const isDistrictsCategory = category.slug === "districts";
          const href = isDistrictsCategory
            ? `/${locale}/districts`
            : `/${locale}/categories/${category.slug}`;

          const isActive = isDistrictsCategory
            ? pathname.startsWith(`/${locale}/districts`) ||
              pathname.startsWith(`/${locale}/district/`)
            : pathname === href ||
              pathname.startsWith(`${href}/`) ||
              pathname === `/${locale}/category/${category.slug}`;

          return (
            <Link
              key={category.slug}
              href={href}
              prefetch={true}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                baseItemClass,
                "uppercase tracking-wide",
                isActive ? activeItemClass : inactiveItemClass
              )}
            >
              {category.name_en.toUpperCase()}
            </Link>
          );
        })}

        <Link
          href={`/${locale}/videos`}
          prefetch={true}
          aria-current={isVideosActive ? "page" : undefined}
          className={cn(
            baseItemClass,
            "uppercase tracking-wide",
            isVideosActive ? activeItemClass : inactiveItemClass
          )}
        >
          VIDEOS
        </Link>

        <Link
          href={`/${locale}/live`}
          prefetch={true}
          aria-current={isLiveActive ? "page" : undefined}
          className={cn(
            baseItemClass,
            "inline-flex items-center gap-1.5 uppercase tracking-wide",
            isLiveActive ? activeItemClass : inactiveItemClass
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full animate-pulse",
              isLiveActive ? "bg-white" : "bg-[#FFD43B]"
            )}
          />
          <span>LIVE TV</span>
        </Link>
      </div>
    </nav>
  );
}

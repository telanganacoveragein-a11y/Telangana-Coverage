import Image from "next/image";
import Link from "next/link";
import { getActiveAdByPlacement } from "@/data/media-ads";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils/cn";
import {
  isExternalHttpUrl,
  optimizeCloudinaryImageUrl,
} from "@/lib/utils/media";
import type { AdPlacement } from "@/types/database";

interface AdSlotProps {
  placement: AdPlacement;
  locale: Locale;
  hideWhenEmpty?: boolean;
  className?: string;
}

const PLACEMENT_DIMENSIONS: Record<
  AdPlacement,
  {
    container: string;
    sizes: string;
    layout: "horizontal" | "card";
    labelEn: string;
  }
> = {
  header_banner: {
    container: "min-h-[60px] w-full max-w-4xl sm:min-h-[84px] md:min-h-[96px]",
    sizes: "(max-width: 768px) 100vw, 896px",
    layout: "horizontal",
    labelEn: "Top Leaderboard Slot (728×90)",
  },
  homepage_hero_top: {
    container: "min-h-[60px] w-full sm:min-h-[84px] md:min-h-[96px]",
    sizes: "(max-width: 1280px) 100vw, 1200px",
    layout: "horizontal",
    labelEn: "Homepage Top Leaderboard (970×90)",
  },
  homepage_sidebar: {
    container: "min-h-[112px] w-full sm:min-h-[220px]",
    sizes: "(max-width: 1024px) 100vw, 360px",
    layout: "card",
    labelEn: "Sidebar Ad Slot (300×250)",
  },
  homepage_in_feed: {
    container: "min-h-[64px] w-full sm:min-h-[112px]",
    sizes: "(max-width: 1024px) 100vw, 820px",
    layout: "horizontal",
    labelEn: "Homepage Mid-Feed Banner",
  },
  article_sidebar: {
    container: "min-h-[112px] w-full sm:min-h-[220px]",
    sizes: "(max-width: 1024px) 100vw, 360px",
    layout: "card",
    labelEn: "Article Sidebar Ad Slot (300×250)",
  },
  article_in_content: {
    container: "min-h-[64px] w-full sm:min-h-[104px]",
    sizes: "(max-width: 1024px) 100vw, 728px",
    layout: "horizontal",
    labelEn: "Article In-Content Ad Slot",
  },
  footer: {
    container: "min-h-[64px] w-full sm:min-h-[88px]",
    sizes: "(max-width: 1280px) 100vw, 1200px",
    layout: "horizontal",
    labelEn: "Footer Leaderboard Banner",
  },
  sidebar_top: {
    container: "min-h-[112px] w-full sm:min-h-[220px]",
    sizes: "(max-width: 1024px) 100vw, 360px",
    layout: "card",
    labelEn: "Sidebar Ad Slot (300×250)",
  },
  sidebar_bottom: {
    container: "min-h-[112px] w-full sm:min-h-[220px]",
    sizes: "(max-width: 1024px) 100vw, 360px",
    layout: "card",
    labelEn: "Sidebar Sponsor Slot (300×250)",
  },
  in_article: {
    container: "min-h-[64px] w-full sm:min-h-[104px]",
    sizes: "(max-width: 1024px) 100vw, 728px",
    layout: "horizontal",
    labelEn: "In-Article Sponsor Slot",
  },
  footer_banner: {
    container: "min-h-[64px] w-full sm:min-h-[88px]",
    sizes: "(max-width: 1280px) 100vw, 1200px",
    layout: "horizontal",
    labelEn: "Footer Leaderboard Banner",
  },
};

function isSafeTargetUrl(url: string | null | undefined): boolean {
  const trimmed = url?.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}

export async function AdSlot({
  placement,
  locale,
  hideWhenEmpty = false,
  className,
}: AdSlotProps) {
  let ad = null;
  try {
    ad = await getActiveAdByPlacement(placement);
  } catch (error) {
    console.error(`[AdSlot] Failed to load placement "${placement}":`, error);
  }
  const spec = PLACEMENT_DIMENSIONS[placement];
  const isHorizontal = spec.layout === "horizontal";

  if (!ad || !ad.image_url?.trim() || !isSafeTargetUrl(ad.target_url)) {
    if (hideWhenEmpty) {
      return null;
    }

    return (
      <aside
        aria-label="Advertisement"
        className={cn(
          "overflow-hidden rounded border border-[#E2E8F0] bg-[#F8FAFC]",
          spec.container,
          className
        )}
      >
        <div
          className={cn(
            "flex h-full w-full justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-4",
            isHorizontal
              ? "flex-row items-center"
              : "flex-row items-center sm:flex-col sm:justify-center sm:py-6 sm:text-center"
          )}
        >
          <div
            className={cn(
              "min-w-0",
              isHorizontal ? "space-y-0.5 sm:space-y-1" : "space-y-0.5 sm:space-y-1.5 sm:text-center"
            )}
          >
            <div
              className={cn(
                "flex flex-wrap items-center gap-1.5 sm:gap-2",
                !isHorizontal && "sm:justify-center"
              )}
            >
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#475569] sm:text-[10px]">
                ADVERTISEMENT
              </span>
              <span className="hidden text-[11px] text-[#475569] sm:inline">
                ({spec.labelEn})
              </span>
            </div>
            <p className="line-clamp-1 text-xs font-medium leading-snug text-[#0B2D64] sm:line-clamp-none sm:text-sm">
              Advertise on Telangana Coverage • Reach Readers Across All 33
              Districts
            </p>
          </div>

          <Link
            href={`/${locale}/contact`}
            className="inline-flex shrink-0 items-center justify-center rounded border border-[#D71920] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#D71920] transition-colors hover:border-[#D71920] hover:bg-[#D71920] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920] sm:px-3.5 sm:py-1.5 sm:text-xs"
          >
            <span className="sm:hidden">Ad Desk</span>
            <span className="hidden sm:inline">Contact Ad Desk</span>
          </Link>
        </div>
      </aside>
    );
  }

  const optimizedAdImageUrl = optimizeCloudinaryImageUrl(ad.image_url);

  return (
    <div className={cn("flex w-full flex-col items-center", className)}>
      <span className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
        ADVERTISEMENT
      </span>
      <a
        href={ad.target_url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className={cn(
          "flex w-full items-center justify-center overflow-hidden rounded border border-[#E2E8F0] bg-[#FAFAFA]",
          isHorizontal ? "px-2 py-2" : "p-2",
          placement === "header_banner" && "max-w-4xl"
        )}
      >
        <Image
          src={optimizedAdImageUrl}
          alt={ad.alt_text || ad.title}
          width={isHorizontal ? 1200 : 600}
          height={isHorizontal ? 300 : 500}
          unoptimized={isExternalHttpUrl(optimizedAdImageUrl)}
          sizes={spec.sizes}
          className={
            isHorizontal
              ? "mx-auto h-auto max-h-[110px] w-auto max-w-full object-contain sm:max-h-[150px] lg:max-h-[180px]"
              : "mx-auto h-auto max-h-[320px] w-full object-contain"
          }
        />
      </a>
    </div>
  );
}

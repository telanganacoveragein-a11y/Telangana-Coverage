import { BellRing, ChevronRight, Clock, Eye, TrendingUp } from "lucide-react";
import Link from "next/link";
import type { PublishedArticle } from "@/data/articles";
import { ResponsiveNewsImage } from "@/components/shared/ResponsiveNewsImage";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils/cn";
import { formatRelativeIstTime } from "@/lib/utils/date";
import { formatViewsLabel } from "@/lib/utils/views";
import {
  getCloudinaryVideoPosterUrl,
  isFallbackLogoUrl,
  isVideoMediaUrl,
} from "@/lib/utils/media";

interface TrendingWidgetProps {
  articles: PublishedArticle[];
  locale: Locale;
  title?: string;
  viewAllHref?: string;
  maxItems?: number;
  showRank?: boolean;
  headerVariant?: "red" | "navy";
  className?: string;
}

export function TrendingWidget({
  articles,
  locale,
  title,
  viewAllHref,
  maxItems = 6,
  showRank = true,
  headerVariant = "red",
  className,
}: TrendingWidgetProps) {
  if (!articles || articles.length === 0) {
    return null;
  }

  const resolvedTitle = title ?? "TRENDING";
  const resolvedHref = viewAllHref ?? `/${locale}/news`;

  return (
    <section
      aria-label={resolvedTitle}
      className={cn(
        "overflow-hidden rounded border border-[#E2E8F0] bg-white",
        className
      )}
    >
      {/* Solid Red / Brand Navy Header Bar */}
      <SectionHeader
        title={resolvedTitle}
        variant={headerVariant === "navy" ? "bar-navy" : "bar-red"}
        icon={
          headerVariant === "navy" ? (
            <BellRing className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <TrendingUp className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          )
        }
        viewAllHref={resolvedHref}
        viewAllLabel="VIEW ALL"
      />

      {/* Compact Horizontal Rows: 96x64px Thumbnail Left + 2-Line Headline Right */}
      <ol className="divide-y divide-[#E2E8F0]">
        {articles.slice(0, maxItems).map((article, index) => {
          const rank = index + 1;
          const href = `/${article.locale}/news/${article.slug}`;
          const categoryName =
            article.category?.name_te || article.category?.name_en || "వార్తలు";
          const timestamp = formatRelativeIstTime(article.publishedAt, "en");

          return (
            <li key={article.id} className="group flex items-start gap-3.5 px-3 py-3">
              <Link
                href={href}
                prefetch={true}
                className="relative h-16 w-24 shrink-0 overflow-hidden rounded-sm border border-[#E2E8F0] bg-white"
              >
                {(() => {
                  const rawUrl = article.featuredImageUrl;
                  const isVideo = isVideoMediaUrl(rawUrl);
                  const displaySrc = isVideo
                    ? getCloudinaryVideoPosterUrl(rawUrl)
                    : rawUrl;
                  const isFallback =
                    Boolean(article.isFallbackImage) ||
                    (!isVideo && (!displaySrc || isFallbackLogoUrl(displaySrc)));

                  if (isVideo && rawUrl && !displaySrc) {
                    return (
                      <video
                        muted
                        playsInline
                        preload="metadata"
                        src={rawUrl}
                        className="h-full w-full object-cover"
                      />
                    );
                  }
                  return (
                    <ResponsiveNewsImage
                      src={displaySrc}
                      alt={article.title}
                      sizes="96px"
                      isFallback={isFallback}
                      paddedClassName="bg-white p-1.5"
                      imageClassName="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  );
                })()}

                {showRank && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-xs bg-[#D71920] text-[10px] font-extrabold tabular-nums text-white"
                  >
                    {rank}
                  </span>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <h3 lang="te" className="tc-card-headline font-telugu font-telugu-heading line-clamp-2 pb-[0.1em] text-[16.5px] font-normal leading-[1.4] text-[#0B2D64]">
                  <Link href={href} prefetch={true} className="transition-colors hover:text-[#D71920]">
                    {article.title}
                  </Link>
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span lang="te" className="font-bold text-[#D71920]">{categoryName}</span>
                  <span className="text-[#94A3B8]">•</span>
                  <time
                    dateTime={article.publishedAt}
                    className="inline-flex shrink-0 items-center gap-1 text-[#475569]"
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                    <span>{timestamp}</span>
                  </time>
                  <span className="text-[#94A3B8]">•</span>
                  <span className="inline-flex items-center gap-1 tabular-nums text-[#475569]">
                    <Eye className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                    <span>{formatViewsLabel(article.viewCount)}</span>
                  </span>
                </div>
              </div>

              <Link
                href={href}
                prefetch={true}
                aria-hidden="true"
                tabIndex={-1}
                className="shrink-0 self-center text-[#94A3B8] transition-colors group-hover:text-[#D71920]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

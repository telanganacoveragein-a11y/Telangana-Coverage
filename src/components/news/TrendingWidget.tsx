import { Eye } from "lucide-react";
import Link from "next/link";
import type { PublishedArticle } from "@/data/articles";
import { ResponsiveNewsImage } from "@/components/shared/ResponsiveNewsImage";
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
      <div
        className={cn(
          "flex items-center justify-between px-3 py-2 text-white",
          headerVariant === "navy" ? "bg-[#0B2D64]" : "bg-[#D71920]"
        )}
      >
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-white sm:text-sm">
          {resolvedTitle}
        </h2>
        <Link
          href={resolvedHref}
          prefetch={true}
          className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-white transition-colors hover:text-[#FFD43B] hover:underline"
        >
          VIEW ALL
        </Link>
      </div>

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
                  <time dateTime={article.publishedAt} className="text-[#475569]">
                    {timestamp}
                  </time>
                  <span className="text-[#94A3B8]">•</span>
                  <span className="inline-flex items-center gap-1 tabular-nums text-[#475569]">
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    <span>{formatViewsLabel(article.viewCount)}</span>
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

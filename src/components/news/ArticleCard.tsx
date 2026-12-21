import { Clock, Eye } from "lucide-react";
import Link from "next/link";
import type { PublishedArticle } from "@/data/articles";
import { AuthorAvatar } from "@/components/shared/AuthorAvatar";
import { ResponsiveNewsImage } from "@/components/shared/ResponsiveNewsImage";
import { ShareButtons } from "@/components/shared/ShareButtons";
import { resolveArticleByline } from "@/lib/utils/author";
import { cn } from "@/lib/utils/cn";
import { formatRelativeIstTime } from "@/lib/utils/date";
import { stripDuplicateTitleFromExcerpt } from "@/lib/utils/share";
import { formatViewCount, formatViewsLabel } from "@/lib/utils/views";
import {
  getCloudinaryVideoPosterUrl,
  isFallbackLogoUrl,
  isVideoMediaUrl,
} from "@/lib/utils/media";

interface ArticleCardProps {
  article: PublishedArticle;
  variant?: "featured" | "horizontal" | "compact" | "grid";
  showShare?: boolean;
  className?: string;
}

export function ArticleCard({
  article,
  variant = "horizontal",
  showShare,
  className,
}: ArticleCardProps) {
  const href = `/${article.locale}/news/${article.slug}`;
  const shareUrl = href;
  const shouldShowShare = showShare ?? variant === "featured";
  const categorySlug = article.category?.slug || "news";
  const categoryName =
    article.category?.name_te || article.category?.name_en || "వార్తలు";
  const districtName = article.district
    ? article.district.name_te || article.district.name_en
    : null;
  const byline = resolveArticleByline(
    article.author,
    article.district,
    article.locale
  );
  const reporterName = byline.displayName;
  const rawMediaUrl = article.featuredImageUrl;
  const isVideoFeature = isVideoMediaUrl(rawMediaUrl);
  const featureThumbUrl = isVideoFeature
    ? getCloudinaryVideoPosterUrl(rawMediaUrl)
    : rawMediaUrl;
  const isFallback =
    Boolean(article.isFallbackImage) ||
    (!isVideoFeature &&
      (!featureThumbUrl || isFallbackLogoUrl(featureThumbUrl)));
  const hasRealPhoto = !isFallback && Boolean(featureThumbUrl);

  const timestamp = formatRelativeIstTime(article.publishedAt, "en");
  const cleanExcerpt = stripDuplicateTitleFromExcerpt(
    article.summary,
    article.title
  );

  if (variant === "featured") {
    return (
      <article
        className={cn(
          "group overflow-hidden rounded border border-[#E2E8F0] bg-white transition-colors hover:border-[#CBD5E1]",
          className
        )}
      >
        <Link href={href} prefetch={true} className="block">
          <div
            className={cn(
              "relative aspect-video w-full overflow-hidden border-b border-[#E2E8F0]",
              hasRealPhoto || (isVideoFeature && rawMediaUrl)
                ? "bg-[#F1F5F9]"
                : "bg-white"
            )}
          >
            {isVideoFeature && rawMediaUrl && !featureThumbUrl ? (
              <video
                muted
                playsInline
                preload="metadata"
                src={rawMediaUrl}
                className="h-full w-full object-cover"
              />
            ) : (
              <ResponsiveNewsImage
                src={featureThumbUrl}
                alt={article.title}
                sizes="(max-width: 1024px) 100vw, 66vw"
                priority
                isFallback={isFallback}
                paddedClassName="bg-white p-4 sm:p-8"
                imageClassName="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
              />
            )}
            {article.isBreaking && (
              <span className="absolute left-3 top-3 rounded bg-[#D71920] px-2.5 py-0.5 text-xs font-bold uppercase text-white">
                BREAKING
              </span>
            )}
          </div>
        </Link>

        <div className="p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <Link
              href={`/${article.locale}/categories/${categorySlug}`}
              lang="te"
              className="rounded bg-[#D71920] px-2 py-0.5 text-white transition-colors hover:bg-[#B01218]"
            >
              {categoryName}
            </Link>
            {districtName && article.district && (
              <Link
                href={`/${article.locale}/districts/${article.district.slug}`}
                lang="te"
                className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[#0B2D64] hover:text-[#D71920]"
              >
                {districtName}
              </Link>
            )}
          </div>

          <h1 lang="te" className="tc-card-headline font-telugu font-telugu-heading mt-2 break-words pb-[0.1em] text-[20px] font-normal leading-[1.4] tracking-tight text-[#0B2D64] md:text-[22px]">
            <Link href={href} prefetch={true} className="transition-colors hover:text-[#D71920]">
              {article.title}
            </Link>
          </h1>

          {cleanExcerpt && (
            <p lang="te" className="font-telugu mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-[#1E293B] md:text-[15.5px]">
              {cleanExcerpt}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2 text-xs text-[#475569]">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-[#475569]">
                <AuthorAvatar
                  name={reporterName}
                  avatarUrl={byline.avatarUrl}
                  initials={byline.initials}
                  size="xs"
                />
                <span className="truncate">{reporterName}</span>
              </span>
              <span>•</span>
              <time dateTime={article.publishedAt} className="inline-flex shrink-0 items-center gap-1">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                <span>{timestamp}</span>
              </time>
              <span>•</span>
              <span className="inline-flex shrink-0 items-center gap-1 tabular-nums text-[#475569]">
                <Eye className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                <span>{formatViewsLabel(article.viewCount)}</span>
              </span>
            </div>
            {shouldShowShare && (
              <ShareButtons
                title={article.title}
                url={shareUrl}
                locale={article.locale}
                variant="compact"
              />
            )}
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article
        className={cn(
          "group flex items-start gap-2.5 border-b border-[#E2E8F0] py-2.5 last:border-b-0",
          className
        )}
      >
        {(featureThumbUrl || (isVideoFeature && rawMediaUrl)) && (
          <Link
            href={href}
            prefetch={true}
            className={cn(
              "relative h-14 w-20 shrink-0 overflow-hidden rounded border border-[#E2E8F0]",
              hasRealPhoto || (isVideoFeature && rawMediaUrl)
                ? "bg-[#F1F5F9]"
                : "bg-white"
            )}
          >
            {isVideoFeature && rawMediaUrl && !featureThumbUrl ? (
              <video
                muted
                playsInline
                preload="metadata"
                src={rawMediaUrl}
                className="h-full w-full object-cover"
              />
            ) : (
              <ResponsiveNewsImage
                src={featureThumbUrl}
                alt={article.title}
                sizes="80px"
                isFallback={isFallback}
                paddedClassName="bg-white p-1.5"
                imageClassName="object-cover object-top transition-transform duration-300 group-hover:scale-105"
              />
            )}
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span lang="te" className="text-[#D71920]">{categoryName}</span>
            {districtName && (
              <>
                <span className="text-[#94A3B8]">•</span>
                <span lang="te" className="text-[#0B2D64]">{districtName}</span>
              </>
            )}
          </div>
          <h3 lang="te" className="tc-card-headline font-telugu font-telugu-heading mt-0.5 line-clamp-2 break-words pb-[0.12em] text-[16.5px] font-normal leading-[1.4] text-[#0B2D64]">
            <Link href={href} prefetch={true} className="transition-colors hover:text-[#D71920]">
              {article.title}
            </Link>
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[#475569]">
            <time dateTime={article.publishedAt} className="inline-flex shrink-0 items-center gap-1">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
              <span>{timestamp}</span>
            </time>
            <span>•</span>
            <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
              <Eye className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
              <span>{formatViewsLabel(article.viewCount)}</span>
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "grid") {
    return (
      <article
        className={cn(
          "group flex flex-row items-start gap-3 bg-white py-3 transition-colors sm:flex-col sm:items-stretch sm:gap-0 sm:overflow-hidden sm:rounded sm:border sm:border-[#E2E8F0] sm:py-0 sm:hover:border-[#CBD5E1]",
          className
        )}
      >
        <Link
          href={href}
          prefetch={true}
          className={cn(
            "relative aspect-[16/10] w-[116px] shrink-0 overflow-hidden rounded-sm border border-[#E2E8F0] sm:aspect-video sm:w-full sm:rounded-none sm:border-0 sm:border-b",
            hasRealPhoto || (isVideoFeature && rawMediaUrl)
              ? "bg-[#F1F5F9]"
              : "bg-white"
          )}
        >
          {isVideoFeature && rawMediaUrl && !featureThumbUrl ? (
            <video
              muted
              playsInline
              preload="metadata"
              src={rawMediaUrl}
              className="h-full w-full object-cover"
            />
          ) : (
            <ResponsiveNewsImage
              src={featureThumbUrl}
              alt={article.title}
              sizes="(max-width: 640px) 116px, (max-width: 1024px) 50vw, 280px"
              isFallback={isFallback}
              paddedClassName="bg-white p-2 sm:p-4"
              imageClassName="object-cover object-top transition-transform duration-300 group-hover:scale-105"
            />
          )}
          {article.isBreaking && (
            <span className="absolute left-1.5 top-1.5 rounded bg-[#D71920] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white sm:left-2 sm:top-2 sm:text-[10px]">
              BREAKING
            </span>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between p-0 sm:p-4">
          <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold sm:hidden">
            <Link
              href={`/${article.locale}/categories/${categorySlug}`}
              lang="te"
              className="text-[#D71920] hover:underline"
            >
              {categoryName}
            </Link>
            {districtName && article.district && (
              <>
                <span className="text-[#94A3B8]">•</span>
                <Link
                  href={`/${article.locale}/districts/${article.district.slug}`}
                  lang="te"
                  className="truncate text-[#0B2D64] hover:text-[#D71920]"
                >
                  {districtName}
                </Link>
              </>
            )}
          </div>

          <h3 lang="te" className="tc-card-headline font-telugu font-telugu-heading line-clamp-2 break-words pb-[0.1em] text-[16px] font-normal leading-[1.4] text-[#0B2D64] sm:text-[20px] md:text-[22px]">
            <Link href={href} prefetch={true} className="transition-colors hover:text-[#D71920]">
              {article.title}
            </Link>
          </h3>

          <div className="mt-2.5 hidden flex-wrap items-center justify-between gap-1.5 border-t border-[#E2E8F0] pt-2 text-[11px] sm:flex">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-bold">
              <Link
                href={`/${article.locale}/categories/${categorySlug}`}
                lang="te"
                className="rounded bg-[#D71920] px-1.5 py-0.5 text-white transition-colors hover:bg-[#B01218]"
              >
                {categoryName}
              </Link>
              {districtName && article.district && (
                <Link
                  href={`/${article.locale}/districts/${article.district.slug}`}
                  lang="te"
                  className="truncate rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[#0B2D64] hover:text-[#D71920]"
                >
                  {districtName}
                </Link>
              )}
            </div>
            <time
              dateTime={article.publishedAt}
              className="inline-flex shrink-0 items-center gap-1 text-[#475569]"
            >
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
              <span>{timestamp}</span>
            </time>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[#475569]">
            <div className="flex min-w-0 items-center gap-1.5">
              <AuthorAvatar
                name={reporterName}
                avatarUrl={byline.avatarUrl}
                initials={byline.initials}
                size="xs"
                className="hidden h-4 w-4 text-[8px] sm:inline-flex"
              />
              <span className="hidden truncate font-medium text-[#475569] sm:inline">
                {reporterName}
              </span>
              <time
                dateTime={article.publishedAt}
                className="inline-flex shrink-0 items-center gap-1 text-[#475569] sm:hidden"
              >
                <Clock className="h-3 w-3 shrink-0 text-[#64748B]" aria-hidden="true" />
                <span>{timestamp}</span>
              </time>
            </div>
            <span
              className="inline-flex shrink-0 items-center gap-1 tabular-nums text-[#475569]"
              title={formatViewsLabel(article.viewCount)}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>{formatViewCount(article.viewCount)}</span>
            </span>
          </div>
        </div>
      </article>
    );
  }

  // Horizontal card: Thumbnail-left / Headline-right on all viewports (mobile 390px+ through desktop)
  return (
    <article
      className={cn(
        "group flex flex-row items-stretch overflow-hidden rounded border border-[#E2E8F0] bg-white transition-colors hover:border-[#CBD5E1]",
        className
      )}
    >
      <Link
        href={href}
        prefetch={true}
        className={cn(
          "relative m-2 h-20 w-28 shrink-0 overflow-hidden rounded border border-[#E2E8F0] sm:m-0 sm:h-auto sm:min-h-[112px] sm:w-44 sm:rounded-none sm:border-0 sm:border-r",
          hasRealPhoto || (isVideoFeature && rawMediaUrl)
            ? "bg-[#F1F5F9]"
            : "bg-white"
        )}
      >
        {isVideoFeature && rawMediaUrl && !featureThumbUrl ? (
          <video
            muted
            playsInline
            preload="metadata"
            src={rawMediaUrl}
            className="h-full w-full object-cover"
          />
        ) : (
          <ResponsiveNewsImage
            src={featureThumbUrl}
            alt={article.title}
            sizes="(max-width: 640px) 112px, 176px"
            isFallback={isFallback}
            paddedClassName="bg-white p-2 sm:p-4"
            innerClassName="min-h-[64px] sm:min-h-[80px]"
            imageClassName="object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between p-3 sm:p-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <Link
              href={`/${article.locale}/categories/${categorySlug}`}
              lang="te"
              className="text-[#D71920] hover:underline"
            >
              {categoryName}
            </Link>
            {districtName && article.district && (
              <>
                <span className="text-[#94A3B8]">•</span>
                <Link
                  href={`/${article.locale}/districts/${article.district.slug}`}
                  lang="te"
                  className="text-[#0B2D64] hover:text-[#D71920]"
                >
                  {districtName}
                </Link>
              </>
            )}
          </div>

          <h2 lang="te" className="tc-card-headline font-telugu font-telugu-heading mt-1 line-clamp-2 break-words pb-[0.1em] text-[20px] font-normal leading-[1.4] text-[#0B2D64] md:text-[22px]">
            <Link href={href} prefetch={true} className="transition-colors hover:text-[#D71920]">
              {article.title}
            </Link>
          </h2>

          {cleanExcerpt && (
            <p lang="te" className="font-telugu mt-1.5 hidden line-clamp-2 text-[15px] leading-relaxed text-[#1E293B] sm:block md:text-[15.5px]">
              {cleanExcerpt}
            </p>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[#475569]">
              <AuthorAvatar
                name={reporterName}
                avatarUrl={byline.avatarUrl}
                initials={byline.initials}
                size="xs"
              />
              <span className="truncate">{reporterName}</span>
            </span>
            <span>•</span>
            <time dateTime={article.publishedAt} className="inline-flex shrink-0 items-center gap-1">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
              <span>{timestamp}</span>
            </time>
            <span>•</span>
            <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
              <Eye className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
              <span>{formatViewsLabel(article.viewCount)}</span>
            </span>
          </div>
          {shouldShowShare && (
            <ShareButtons
              title={article.title}
              url={shareUrl}
              locale={article.locale}
              variant="compact"
            />
          )}
        </div>
      </div>
    </article>
  );
}

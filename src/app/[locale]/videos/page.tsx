import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  VideoNewsModalGrid,
  type VideoModalItem,
} from "@/components/media/VideoNewsModalGrid";
import { AdSlot } from "@/components/shared/AdSlot";
import { Pagination } from "@/components/shared/Pagination";
import { YouTubeLineIcon } from "@/components/shared/social-icons";
import { getPaginatedVideos } from "@/data/media-ads";
import { isValidLocale } from "@/i18n/config";
import { buildPublicListingMetadata } from "@/lib/seo/metadata";
import { formatIstDateTime } from "@/lib/utils/date";
import { optimizeCloudinaryImageUrl } from "@/lib/utils/media";
import {
  extractYouTubeId,
  getYouTubeThumbnailUrl,
} from "@/lib/utils/youtube";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return { title: "Video Gallery | Telangana Coverage" };
  }

  return buildPublicListingMetadata({
    locale,
    path: "/videos",
    title:
      "Telangana Video News & Bulletins | వీడియో వార్తలు - Telangana Coverage",
    description:
      "Watch special Telugu video reports, district ground dispatches, interviews, and bulletins from Telangana Coverage.",
  });
}

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@TelanganaCoverage";

export default async function VideosPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ locale }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);

  if (!isValidLocale(locale)) {
    notFound();
  }

  const page = Math.max(
    1,
    Number.parseInt(resolvedSearchParams.page ?? "1", 10) || 1
  );
  const result = await getPaginatedVideos({ page, pageSize: 12 });

  return (
    <div className="mx-auto w-full max-w-[72rem] space-y-6 px-3 py-5 sm:space-y-8 sm:px-4 sm:py-7">
      <div className="flex flex-col gap-4 border-b-2 border-tc-red pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight text-[#0B2D64] sm:text-3xl">
            Video Gallery
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Special video reports, interviews, and district dispatches from
            Telangana Coverage.
          </p>
        </div>

        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] max-w-full shrink-0 items-center justify-center gap-2 rounded-md bg-tc-red px-4 py-2 text-center text-xs font-bold text-tc-white transition-colors hover:bg-tc-red-dark sm:text-sm"
        >
          <YouTubeLineIcon className="h-4 w-4 shrink-0" />
          <span>Watch &amp; Subscribe on YouTube (@TelanganaCoverage)</span>
        </a>
      </div>

      {result.videos.length > 0 ? (
        <>
          <VideoNewsModalGrid
            variant="gallery"
            videos={result.videos.map((video): VideoModalItem => {
              const videoId = extractYouTubeId(
                video.youtube_url || video.youtube_video_id
              );
              return {
                id: video.id,
                videoId,
                youtubeWatchUrl: videoId
                  ? `https://www.youtube.com/watch?v=${videoId}`
                  : null,
                thumbnailUrl:
                  optimizeCloudinaryImageUrl(video.thumbnail_url) ||
                  getYouTubeThumbnailUrl(videoId, "hqdefault"),
                title: video.title_te || video.title_en,
                description: video.description_te || video.description_en,
                publishedAtIso: video.published_at,
                publishedAtLabel: formatIstDateTime(video.published_at, "en"),
              };
            })}
          />

          <Pagination
            locale={locale}
            basePath={`/${locale}/videos`}
            currentPage={result.page}
            totalPages={result.totalPages}
          />
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-[#E2E8F0] bg-[#F1F5F9] p-10 text-center">
          <p className="text-base font-semibold text-[#0B2D64]">
            No videos published yet.
          </p>
          <p className="mt-1 text-sm text-[#475569]">
            Curated YouTube news bulletins will appear here once added from the
            admin desk.
          </p>
        </div>
      )}

      <AdSlot placement="footer_banner" locale={locale} />
    </div>
  );
}

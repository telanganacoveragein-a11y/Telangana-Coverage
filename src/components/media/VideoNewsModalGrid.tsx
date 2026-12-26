"use client";

import { ExternalLink, Play, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { isExternalHttpUrl } from "@/lib/utils/media";
import { getYouTubeThumbnailUrl } from "@/lib/utils/youtube";

export interface VideoModalItem {
  id: string;
  videoId: string | null;
  youtubeWatchUrl: string | null;
  thumbnailUrl: string | null;
  title: string;
  description?: string | null;
  publishedAtIso: string;
  publishedAtLabel: string;
}

interface VideoNewsModalGridProps {
  videos: VideoModalItem[];
  variant?: "home" | "gallery";
}

function VideoCardThumbnail({
  video,
  sizes,
}: {
  video: VideoModalItem;
  sizes: string;
}) {
  const hqThumb = video.videoId
    ? getYouTubeThumbnailUrl(video.videoId, "hqdefault")
    : null;
  const mqThumb = video.videoId
    ? getYouTubeThumbnailUrl(video.videoId, "mqdefault")
    : null;
  const candidates = [video.thumbnailUrl?.trim() || null, hqThumb, mqThumb].filter(
    (src, idx, arr): src is string => Boolean(src) && arr.indexOf(src) === idx
  );

  const [thumbIndex, setThumbIndex] = useState(0);
  const currentSrc = candidates[thumbIndex] ?? null;

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-[#07214A]">
      {currentSrc ? (
        <Image
          src={currentSrc}
          alt={video.title}
          width={640}
          height={360}
          unoptimized={isExternalHttpUrl(currentSrc)}
          sizes={sizes}
          onError={() => {
            setThumbIndex((prev) =>
              prev + 1 < candidates.length ? prev + 1 : candidates.length
            );
          }}
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex aspect-video w-full items-center justify-center bg-[#07214A]"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30"
      >
        <span className="flex h-9 w-12 items-center justify-center rounded-lg bg-[#D71920]/95 text-white shadow-md transition-colors group-hover:bg-[#D71920] sm:h-10 sm:w-14">
          <Play className="ml-0.5 h-5 w-5 fill-white" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

export function VideoNewsModalGrid({
  videos,
  variant = "home",
}: VideoNewsModalGridProps) {
  const modalInstanceId = useId();
  const [activeVideo, setActiveVideo] = useState<VideoModalItem | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!activeVideo) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveVideo(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [activeVideo]);

  function openVideo(video: VideoModalItem, trigger: HTMLButtonElement | null) {
    if (!video.videoId) return;
    window.dispatchEvent(
      new CustomEvent("tc:video-play", { detail: modalInstanceId })
    );
    lastTriggerRef.current = trigger;
    setActiveVideo(video);
  }

  function closeVideo() {
    setActiveVideo(null);
  }

  const isGallery = variant === "gallery";
  const gridClass = isGallery
    ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    : "-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0";
  const sizes = isGallery
    ? "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
    : "(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw";

  const activeEmbedUrl = activeVideo?.videoId
    ? `https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1&rel=0&playsinline=1&iv_load_policy=3`
    : null;
  const activeWatchUrl =
    activeVideo?.youtubeWatchUrl ||
    (activeVideo?.videoId
      ? `https://www.youtube.com/watch?v=${activeVideo.videoId}`
      : null);

  return (
    <>
      <div className={gridClass}>
        {videos.map((video) => {
          const isPlayable = Boolean(video.videoId);
          return (
            <article
              key={video.id}
              className={cn(
                "group overflow-hidden bg-white",
                isGallery
                  ? "flex flex-col rounded-lg border border-[#E2E8F0] shadow-xs"
                  : "flex w-[78vw] max-w-[300px] shrink-0 snap-start flex-col rounded border border-[#E2E8F0] sm:w-auto sm:max-w-none"
              )}
            >
              {isPlayable ? (
                <button
                  type="button"
                  onClick={(e) => openVideo(video, e.currentTarget)}
                  aria-label={`Play video: ${video.title}`}
                  className="flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D71920]"
                >
                  <VideoCardThumbnail video={video} sizes={sizes} />
                  <div
                    className={cn(
                      "flex flex-1 flex-col justify-between",
                      isGallery ? "p-4" : "p-3 sm:p-4"
                    )}
                  >
                    <div>
                      <h3
                        lang="te"
                        className={cn(
                          "font-telugu font-telugu-heading line-clamp-2 pb-[0.1em] font-normal leading-[1.4] text-[#0B2D64] transition-colors group-hover:text-[#D71920]",
                          isGallery
                            ? "text-[20px] md:text-[22px]"
                            : "tc-card-headline text-[16px] sm:text-[20px] md:text-[22px]"
                        )}
                      >
                        {video.title}
                      </h3>
                      {isGallery && video.description && (
                        <p
                          lang="te"
                          className="font-telugu mt-1.5 line-clamp-2 text-xs text-[#475569]"
                        >
                          {video.description}
                        </p>
                      )}
                    </div>
                    <time
                      dateTime={video.publishedAtIso}
                      className={cn(
                        "block text-[#475569]",
                        isGallery ? "mt-3 text-xs" : "mt-2 text-[11px]"
                      )}
                    >
                      {video.publishedAtLabel}
                    </time>
                  </div>
                </button>
              ) : (
                <div className="flex h-full w-full flex-col">
                  <VideoCardThumbnail video={video} sizes={sizes} />
                  <div
                    className={cn(
                      "flex flex-1 flex-col justify-between",
                      isGallery ? "p-4" : "p-3 sm:p-4"
                    )}
                  >
                    <div>
                      <h3
                        lang="te"
                        className={cn(
                          "font-telugu font-telugu-heading line-clamp-2 pb-[0.1em] font-normal leading-[1.4] text-[#0B2D64]",
                          isGallery
                            ? "text-[20px] md:text-[22px]"
                            : "tc-card-headline text-[16px] sm:text-[20px] md:text-[22px]"
                        )}
                      >
                        {video.title}
                      </h3>
                      {isGallery && video.description && (
                        <p
                          lang="te"
                          className="font-telugu mt-1.5 line-clamp-2 text-xs text-[#475569]"
                        >
                          {video.description}
                        </p>
                      )}
                    </div>
                    <time
                      dateTime={video.publishedAtIso}
                      className={cn(
                        "block text-[#475569]",
                        isGallery ? "mt-3 text-xs" : "mt-2 text-[11px]"
                      )}
                    >
                      {video.publishedAtLabel}
                    </time>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {activeVideo && activeEmbedUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeVideo();
            }
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 sm:p-6"
        >
          <div className="w-full max-w-4xl overflow-hidden rounded-sm bg-[#07214A] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
              <h2
                lang="te"
                className="font-telugu font-telugu-heading min-w-0 flex-1 text-[16px] font-normal leading-[1.4] text-white sm:text-[18px]"
              >
                {activeVideo.title}
              </h2>
              <div className="flex shrink-0 items-center gap-2">
                {activeWatchUrl && (
                  <a
                    href={activeWatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-sm border border-white/25 bg-[#D71920] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#B01218] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span className="hidden sm:inline">Watch on YouTube</span>
                    <span className="sm:hidden">YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeVideo}
                  aria-label="Close video"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-white/25 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="aspect-video w-full overflow-hidden bg-black p-0">
              <iframe
                key={activeVideo.id}
                src={activeEmbedUrl}
                title={activeVideo.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

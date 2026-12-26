"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useState } from "react";
import type { Locale } from "@/i18n/config";
import { isExternalHttpUrl } from "@/lib/utils/media";
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from "@/lib/utils/youtube";

interface YouTubeFacadePlayerProps {
  videoIdOrUrl: string;
  title: string;
  locale: Locale;
}

export function YouTubeFacadePlayer({
  videoIdOrUrl,
  title,
  locale: _locale,
}: YouTubeFacadePlayerProps) {
  void _locale;
  const instanceId = useId();
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbFallbackStep, setThumbFallbackStep] = useState(0);
  const resolvedTitle = title.trim() || "Telangana Coverage video";
  const embedUrl = getYouTubeEmbedUrl(videoIdOrUrl);
  const hqThumbnailUrl = getYouTubeThumbnailUrl(videoIdOrUrl, "hqdefault");
  const mqThumbnailUrl = getYouTubeThumbnailUrl(videoIdOrUrl, "mqdefault");
  const thumbnailUrl =
    thumbFallbackStep === 0
      ? hqThumbnailUrl
      : thumbFallbackStep === 1
        ? mqThumbnailUrl
        : null;

  useEffect(() => {
    if (!isPlaying) return;

    function handleOtherVideoPlay(event: Event) {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== instanceId) {
        setIsPlaying(false);
      }
    }

    window.addEventListener("tc:video-play", handleOtherVideoPlay);
    return () => {
      window.removeEventListener("tc:video-play", handleOtherVideoPlay);
    };
  }, [isPlaying, instanceId]);

  function handlePlay() {
    window.dispatchEvent(
      new CustomEvent("tc:video-play", { detail: instanceId })
    );
    setIsPlaying(true);
  }

  if (!embedUrl) {
    return (
      <div className="flex aspect-video w-full items-center justify-center bg-[#07214A] text-xs text-zinc-300">
        Invalid video stream
      </div>
    );
  }

  if (isPlaying) {
    return (
      <div className="aspect-video w-full overflow-hidden bg-[#07214A] p-0">
        <iframe
          src={`${embedUrl}?autoplay=1&rel=0&playsinline=1&iv_load_policy=3`}
          title={resolvedTitle}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      aria-label={`Play video: ${resolvedTitle}`}
      className="group relative block aspect-video w-full overflow-hidden bg-[#07214A] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-tc-red"
    >
      {thumbnailUrl && (
        <Image
          src={thumbnailUrl}
          alt={resolvedTitle}
          width={640}
          height={360}
          unoptimized={isExternalHttpUrl(thumbnailUrl)}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={() => setThumbFallbackStep((prev) => prev + 1)}
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30"
      >
        <span className="flex h-9 w-12 items-center justify-center rounded-lg bg-[#D71920]/95 text-white shadow-md transition-colors group-hover:bg-[#D71920] sm:h-10 sm:w-14">
          <Play className="ml-0.5 h-5 w-5 fill-white" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}

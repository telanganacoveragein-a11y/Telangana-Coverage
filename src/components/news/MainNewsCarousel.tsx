"use client";

import { ChevronLeft, ChevronRight, Newspaper } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FocusEvent, type KeyboardEvent } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { PublishedArticle } from "@/data/articles";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils/cn";
import { formatRelativeIstTime } from "@/lib/utils/date";
import { stripDuplicateTitleFromExcerpt } from "@/lib/utils/share";
import {
  BRAND_FALLBACK_LOGO_SRC,
  getCloudinaryVideoPosterUrl,
  isExternalHttpUrl,
  isFallbackLogoUrl,
  isVideoMediaUrl,
  optimizeCloudinaryImageUrl,
} from "@/lib/utils/media";

const AUTO_SLIDE_INTERVAL_MS = 6500;

interface MainNewsCarouselProps {
  articles: PublishedArticle[];
  locale: Locale;
  className?: string;
}

export function MainNewsCarousel({
  articles,
  className,
}: MainNewsCarouselProps) {
  const slides = articles.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [ultraWideSlideIds, setUltraWideSlideIds] = useState<
    Record<string, boolean>
  >({});

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const isAutoPaused = isHovered || isFocused || prefersReducedMotion;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isAutoPaused) return;
    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timerId);
  }, [slides.length, isAutoPaused, safeIndex]);

  function goPrev() {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function goNext() {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  }

  function handleBlurCapture(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  }

  return (
    <section
      aria-label="Main News Carousel"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={handleBlurCapture}
      tabIndex={0}
      className={cn(
        "space-y-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tc-red",
        className
      )}
    >
      {/* Carousel Header Bar */}
      <SectionHeader
        title="MAIN NEWS"
        variant="red"
        icon={<Newspaper className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
        rightSlot={
          slides.length > 1 ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#CBD5E1] bg-white text-[#0B2D64] transition-colors hover:border-[#D71920] hover:bg-[#D71920] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D71920] sm:h-7 sm:w-7"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#CBD5E1] bg-white text-[#0B2D64] transition-colors hover:border-[#D71920] hover:bg-[#D71920] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D71920] sm:h-7 sm:w-7"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : undefined
        }
      />

      {/* Main Feature Frame */}
      {slides.length > 0 ? (
        <div className="overflow-hidden rounded border border-[#E2E8F0] bg-[#07214A]">
          <div
            className={cn(
              "flex h-full",
              !prefersReducedMotion &&
                "transition-transform duration-1000 ease-in-out"
            )}
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {slides.map((slide, index) => {
              const isActiveSlide = index === safeIndex;
              const slideExcerpt = stripDuplicateTitleFromExcerpt(
                slide.summary,
                slide.title
              );
              const rawUrl = slide.featuredImageUrl;
              const isVideo = isVideoMediaUrl(rawUrl);
              const displaySrc = isVideo
                ? getCloudinaryVideoPosterUrl(rawUrl)
                : rawUrl;
              const isFallback =
                Boolean(slide.isFallbackImage) ||
                (!isVideo && (!displaySrc || isFallbackLogoUrl(displaySrc))) ||
                Boolean(ultraWideSlideIds[slide.id]);

              return (
                <article
                  key={slide.id}
                  aria-hidden={!isActiveSlide}
                  className="group relative w-full shrink-0 bg-[#07214A]"
                >
                  <Link
                    href={`/${slide.locale}/news/${slide.slug}`}
                    prefetch={true}
                    tabIndex={isActiveSlide ? undefined : -1}
                    className="block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#07214A] sm:aspect-[16/9]">
                      {(() => {
                        if (isVideo && rawUrl && !isFallback) {
                          return (
                            <>
                              <video
                                muted
                                playsInline
                                preload="metadata"
                                src={rawUrl}
                                className="h-full w-full object-cover object-top"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/90 via-black/45 to-transparent"
                              />
                            </>
                          );
                        }
                        if (!isFallback && displaySrc) {
                          const optimizedSlideSrc = optimizeCloudinaryImageUrl(
                            displaySrc,
                            { width: 1200 }
                          );
                          return (
                            <>
                              <Image
                                src={optimizedSlideSrc}
                                alt={slide.title}
                                fill
                                unoptimized={isExternalHttpUrl(optimizedSlideSrc)}
                                sizes="(max-width: 1024px) 100vw, 66vw"
                                onLoad={(e) => {
                                  const img = e.currentTarget;
                                  if (
                                    img.naturalHeight > 0 &&
                                    img.naturalWidth / img.naturalHeight > 2.3
                                  ) {
                                    setUltraWideSlideIds((prev) => ({
                                      ...prev,
                                      [slide.id]: true,
                                    }));
                                  }
                                }}
                                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                                priority={index === 0}
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/90 via-black/45 to-transparent"
                              />
                            </>
                          );
                        }

                        const fallbackSrc =
                          !slide.isFallbackImage &&
                          displaySrc &&
                          !isFallbackLogoUrl(displaySrc)
                            ? displaySrc
                            : BRAND_FALLBACK_LOGO_SRC;

                        return (
                          <>
                            <div className="absolute inset-x-0 top-0 bottom-32 flex items-center justify-center bg-white px-8 py-6 sm:bottom-40 sm:px-16 sm:py-8">
                              <div className="relative h-full w-full">
                                <Image
                                  src={fallbackSrc}
                                  alt={slide.title}
                                  fill
                                  unoptimized
                                  sizes="(max-width: 1024px) 100vw, 66vw"
                                  priority={index === 0}
                                  className="object-contain"
                                />
                              </div>
                            </div>
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-[#07214A] sm:h-40"
                            />
                          </>
                        );
                      })()}

                      {/* Top-Left Category & District Badges */}
                      <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 text-[11px] font-bold">
                        <span
                          lang="te"
                          className="rounded bg-[#D71920] px-2 py-0.5 text-white shadow-xs"
                        >
                          {slide.category?.name_te ||
                            slide.category?.name_en ||
                            "వార్తలు"}
                        </span>
                        {slide.district && (
                          <span
                            lang="te"
                            className="rounded bg-[#0B2D64] px-2 py-0.5 text-white shadow-xs"
                          >
                            {slide.district.name_te}
                          </span>
                        )}
                      </div>

                      {/* Top-Right Timestamp Pill */}
                      <time
                        dateTime={slide.publishedAt}
                        className="absolute right-3 top-3 z-10 rounded bg-black/50 px-2 py-0.5 text-[12px] font-medium text-white"
                      >
                        {formatRelativeIstTime(slide.publishedAt, "en")}
                      </time>

                      {/* Bottom-Clamped Headline (max 2 lines) & Excerpt (max 1 line on sm+) */}
                      <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-5">
                        <h1
                          lang="te"
                          className="font-telugu font-telugu-heading line-clamp-2 break-words pb-[0.06em] text-[17px] font-normal leading-[1.3] tracking-tight text-white sm:text-[22px] md:text-[26px]"
                        >
                          {slide.title}
                        </h1>

                        {slideExcerpt && (
                          <p
                            lang="te"
                            className="font-telugu mt-1 hidden text-[14.5px] leading-[1.4] text-white/90 sm:block sm:line-clamp-1 md:text-[15.5px]"
                          >
                            {slideExcerpt}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="relative flex aspect-video w-full items-end overflow-hidden rounded border border-[#E2E8F0] bg-gradient-to-br from-[#0B2D64] via-[#07214A] to-[#051836] p-5 text-white">
          <div>
            <span className="inline-block rounded bg-[#D71920] px-2.5 py-0.5 text-xs font-bold uppercase text-white">
              MAIN NEWS
            </span>
            <h1 className="mt-2 text-xl font-extrabold leading-snug text-white sm:text-2xl">
              Comprehensive District-Level Journalism Across Telangana
            </h1>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">
              Lead stories and breaking dispatches will appear here once published.
            </p>
          </div>
        </div>
      )}

      {/* Slide Indicator Dots */}
      {slides.length > 1 && (
        <div
          role="tablist"
          aria-label="Featured slides"
          className="flex items-center justify-center gap-2 pt-0.5"
        >
          {slides.map((slide, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${index + 1}: ${slide.title}`}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]",
                  isActive
                    ? "w-7 bg-[#D71920]"
                    : "w-2.5 bg-zinc-300 hover:bg-zinc-400"
                )}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

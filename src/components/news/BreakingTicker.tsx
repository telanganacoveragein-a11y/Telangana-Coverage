"use client";

import { Flame } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { BreakingTickerItem } from "@/data/breaking-news";
import { ResponsiveNewsImage } from "@/components/shared/ResponsiveNewsImage";
import type { Locale } from "@/i18n/config";
import {
  getCloudinaryVideoPosterUrl,
  isFallbackLogoUrl,
  isVideoMediaUrl,
} from "@/lib/utils/media";

interface BreakingTickerProps {
  items: BreakingTickerItem[];
  locale: Locale;
}

function TickerItemNode({
  item,
  tabIndex,
}: {
  item: BreakingTickerItem;
  tabIndex?: number;
}) {
  const thumbSrc = isVideoMediaUrl(item.thumbnailUrl)
    ? getCloudinaryVideoPosterUrl(item.thumbnailUrl)
    : item.thumbnailUrl;
  const isFallbackThumb = isFallbackLogoUrl(thumbSrc);

  const inner = (
    <>
      {thumbSrc && !isFallbackThumb ? (
        <span className="relative h-8 w-12 shrink-0 overflow-hidden rounded-sm border border-zinc-200 bg-white">
          <ResponsiveNewsImage
            src={thumbSrc}
            alt=""
            sizes="48px"
            paddedClassName="bg-white p-0.5"
            imageClassName="object-cover object-top"
          />
        </span>
      ) : thumbSrc ? (
        <span className="relative h-8 w-12 shrink-0 overflow-hidden rounded-sm border border-zinc-200 bg-white">
          <ResponsiveNewsImage
            src={thumbSrc}
            alt=""
            sizes="48px"
            isFallback
            paddedClassName="bg-white p-0.5"
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-12 shrink-0 items-center justify-center rounded-sm border border-white/30 bg-[#B01218] text-white"
        >
          <Flame className="h-4 w-4" />
        </span>
      )}
      <span
        lang="te"
        style={{
          fontFamily:
            "var(--font-ramabhadra), var(--font-mandali), var(--font-mallanna), sans-serif",
          lineHeight: 1.4,
          fontWeight: 400,
          fontSynthesisWeight: "none",
        }}
        className="font-telugu-heading whitespace-nowrap pb-[0.05em] text-[19px] font-normal leading-[1.4] tracking-[0.01em] text-white antialiased [font-synthesis:none] transition-colors group-hover/ticker:underline"
      >
        {item.text}
      </span>
    </>
  );

  const linkClass =
    "group/ticker inline-flex shrink-0 items-center gap-3 rounded py-0.5 font-normal text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  if (!item.href) {
    return <span className={linkClass}>{inner}</span>;
  }

  if (item.isExternal) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        className={linkClass}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link href={item.href} tabIndex={tabIndex} className={linkClass}>
      {inner}
    </Link>
  );
}

export function BreakingTicker({
  items,
  locale: _locale,
}: BreakingTickerProps) {
  void _locale;
  const [isHoverPaused, setIsHoverPaused] = useState(false);

  if (!items || items.length === 0) {
    return null;
  }

  const hasMultiple = items.length > 1;
  const durationSeconds = Math.max(22, items.length * 7);

  const trackStyle = {
    "--tc-ticker-duration": `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <div className="w-full max-w-full overflow-x-hidden border-y border-[#B01218] bg-[#D71920] text-white">
      <section
        aria-label="Breaking News"
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
        className="tc-ticker-container mx-auto flex h-[52px] w-full max-w-[72rem] items-center overflow-hidden px-3 sm:px-4"
      >
        {/* Dark Red Breaking News Badge */}
        <div className="flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#B01218] px-5 text-[13px] font-semibold uppercase tracking-[0.05em] text-white antialiased">
          <Flame
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-white"
          />
          <span>BREAKING NEWS</span>
        </div>

        {/* High-Contrast Red Scrolling Marquee Track */}
        {hasMultiple ? (
          <div className="tc-ticker-viewport relative flex h-full min-w-0 flex-1 items-center overflow-hidden bg-[#D71920] pl-4 no-scrollbar motion-reduce:overflow-x-auto">
            <div
              className="tc-ticker-track animate-marquee flex w-max items-center hover:[animation-play-state:paused] motion-reduce:[animation:none]"
              data-paused={isHoverPaused ? "true" : "false"}
              style={trackStyle}
            >
              <div className="flex shrink-0 items-center gap-9 pr-9">
                {items.map((item) => (
                  <div key={item.id} className="flex shrink-0 items-center">
                    <TickerItemNode item={item} />
                  </div>
                ))}
              </div>

              <div
                aria-hidden="true"
                className="tc-ticker-duplicate flex shrink-0 items-center gap-9 pr-9 motion-reduce:hidden"
              >
                {items.map((item) => (
                  <div key={`dup-${item.id}`} className="flex shrink-0 items-center">
                    <TickerItemNode item={item} tabIndex={-1} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-w-0 flex-1 items-center overflow-x-auto bg-[#D71920] pl-4 no-scrollbar">
            <TickerItemNode item={items[0]} />
          </div>
        )}
      </section>
    </div>
  );
}

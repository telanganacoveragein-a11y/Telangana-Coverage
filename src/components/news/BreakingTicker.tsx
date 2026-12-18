"use client";

import { Pause, Play, Zap } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { BreakingTickerItem } from "@/data/breaking-news";
import type { Locale } from "@/i18n/config";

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
  const linkClass =
    "group/ticker inline-flex shrink-0 items-center gap-2 rounded py-0.5 text-sm font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  if (!item.href) {
    return (
      <span lang="te" className={linkClass}>
        {item.text}
      </span>
    );
  }

  if (item.isExternal) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        lang="te"
        className={linkClass}
      >
        <span className="group-hover/ticker:underline">{item.text}</span>
      </a>
    );
  }

  return (
    <Link href={item.href} tabIndex={tabIndex} lang="te" className={linkClass}>
      <span className="group-hover/ticker:underline">{item.text}</span>
    </Link>
  );
}

export function BreakingTicker({ items, locale }: BreakingTickerProps) {
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isFocusPaused, setIsFocusPaused] = useState(false);

  const effectiveItems: BreakingTickerItem[] =
    items && items.length > 0
      ? items
      : [
          {
            id: "fallback-breaking-1",
            text: "తెలంగాణ 33 జిల్లాల తాజా వార్తలు, బ్రేకింగ్ అప్‌డేట్స్ — Telangana Coverage 24×7 Live",
            href: `/${locale}/news`,
            isExternal: false,
            thumbnailUrl: null,
            priority: 0,
          },
        ];

  const hasMultiple = effectiveItems.length > 1;
  const isPaused = isUserPaused || isHoverPaused || isFocusPaused;
  const durationSeconds = Math.max(24, effectiveItems.length * 7);

  const trackStyle = {
    "--tc-ticker-duration": `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <div className="w-full border-b border-[#A91218] bg-[#D71920] text-white shadow-xs">
      <section
        aria-label="Breaking News"
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
        onFocus={() => setIsFocusPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocusPaused(false);
          }
        }}
        className="mx-auto flex w-full max-w-[1320px] items-center gap-2 overflow-hidden px-4 py-1.5 sm:px-6 lg:px-8"
      >
        {/* Lightning Icon + BREAKING / ఫ్లాష్ న్యూస్ : Label */}
        <div className="flex shrink-0 items-center gap-1.5 rounded-xs bg-[#A91218] px-2.5 py-1 text-xs font-extrabold tracking-wide text-white sm:text-sm">
          <Zap
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 fill-[#FACC15] text-[#FACC15]"
          />
          <span className="whitespace-nowrap">
            BREAKING / <span lang="te">ఫ్లాష్ న్యూస్ :</span>
          </span>
        </div>

        {/* Scrolling Breaking Headlines */}
        {hasMultiple ? (
          <div className="tc-ticker-viewport relative flex min-w-0 flex-1 items-center overflow-hidden px-2 no-scrollbar">
            <div
              className="tc-ticker-track animate-marquee flex w-max items-center"
              data-paused={isPaused ? "true" : "false"}
              style={trackStyle}
            >
              <div className="flex shrink-0 items-center gap-5 pr-5">
                {effectiveItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex shrink-0 items-center gap-5"
                  >
                    <TickerItemNode item={item} />
                    <span
                      aria-hidden="true"
                      className="text-xs font-bold text-white/60"
                    >
                      •
                    </span>
                  </div>
                ))}
              </div>

              <div
                aria-hidden="true"
                className="tc-ticker-duplicate flex shrink-0 items-center gap-5 pr-5"
              >
                {effectiveItems.map((item) => (
                  <div
                    key={`dup-${item.id}`}
                    className="flex shrink-0 items-center gap-5"
                  >
                    <TickerItemNode item={item} tabIndex={-1} />
                    <span
                      aria-hidden="true"
                      className="text-xs font-bold text-white/60"
                    >
                      •
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center overflow-x-auto px-2 no-scrollbar">
            <TickerItemNode item={effectiveItems[0]} />
          </div>
        )}

        {/* Pause/Play + Pulsing White-Bordered LIVE Badge */}
        <div className="flex shrink-0 items-center gap-1.5">
          {hasMultiple && (
            <button
              type="button"
              onClick={() => setIsUserPaused((prev) => !prev)}
              aria-pressed={isUserPaused}
              aria-label={
                isUserPaused
                  ? "Play breaking news ticker"
                  : "Pause breaking news ticker"
              }
              title={isUserPaused ? "Play" : "Pause"}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-white/30 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
            >
              {isUserPaused ? (
                <Play className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          )}

          <Link
            href={`/${locale}/live`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white bg-[#B91C1C] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#D71920] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-white animate-pulse"
            />
            <span>LIVE</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

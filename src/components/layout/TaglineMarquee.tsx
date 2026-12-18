"use client";

const TAGLINE_TEXT =
  "తెలంగాణ కవరేజ్ – ప్రతి క్షణం ప్రజా పక్షం • నిజం నిష్పక్షపాతంగా మీ ముందుకు – తెలంగాణ కవరేజ్";

export function TaglineMarquee() {
  return (
    <div
      aria-label="Telangana Coverage tagline"
      className="w-full overflow-hidden border-b border-neutral-800 bg-[#101010] text-white"
    >
      <div className="animate-tc-marquee items-center">
        <span
          lang="te"
          className="whitespace-nowrap px-6 py-1.5 text-xs font-medium tracking-wide sm:text-sm"
        >
          {TAGLINE_TEXT}
        </span>
        <span
          lang="te"
          aria-hidden="true"
          className="whitespace-nowrap px-6 py-1.5 text-xs font-medium tracking-wide sm:text-sm"
        >
          {TAGLINE_TEXT}
        </span>
        <span
          lang="te"
          aria-hidden="true"
          className="whitespace-nowrap px-6 py-1.5 text-xs font-medium tracking-wide sm:text-sm"
        >
          {TAGLINE_TEXT}
        </span>
        <span
          lang="te"
          aria-hidden="true"
          className="whitespace-nowrap px-6 py-1.5 text-xs font-medium tracking-wide sm:text-sm"
        >
          {TAGLINE_TEXT}
        </span>
      </div>
    </div>
  );
}

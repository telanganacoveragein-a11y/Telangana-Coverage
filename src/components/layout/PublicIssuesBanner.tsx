import Link from "next/link";
import type { Locale } from "@/i18n/config";

interface PublicIssuesBannerProps {
  locale?: Locale;
}

export function PublicIssuesBanner({ locale = "te" }: PublicIssuesBannerProps) {
  return (
    <div className="w-full max-w-full bg-[#b91c1c] text-white transition-colors hover:bg-[#991b1b]">
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2 text-center sm:px-6 lg:px-8">
        <p lang="te" className="text-sm font-semibold leading-snug sm:text-[15px]">
          📢 మీ ప్రాంతంలో సమస్యలు ఉన్నాయా? తెలంగాణ కవరేజ్ దృష్టికి తీసుకురండి!
        </p>
        <Link
          href={`/${locale}/contact`}
          lang="te"
          className="inline-flex items-center justify-center rounded-full bg-[#facc15] px-4 py-1.5 text-xs font-bold whitespace-nowrap text-[#101010] shadow-sm transition-colors hover:bg-[#eab308] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
        >
          📝 ప్రజల సమస్యల నమోదు &amp; ట్రాకింగ్
        </Link>
      </div>
    </div>
  );
}

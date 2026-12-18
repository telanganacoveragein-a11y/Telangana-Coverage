import Link from "next/link";
import { LiveIstClock } from "@/components/layout/LiveIstClock";
import { SocialIconBar } from "@/components/shared/SocialIconBar";
import type { SiteSocialLinks } from "@/data/site-settings";
import type { Locale } from "@/i18n/config";
import { formatUtilityIstDateTime } from "@/lib/utils/date";

interface TopUtilityBarProps {
  locale: Locale;
  socialLinks: SiteSocialLinks;
}

export function TopUtilityBar({ locale, socialLinks }: TopUtilityBarProps) {
  const initialIstLabel = formatUtilityIstDateTime(new Date());

  return (
    <div className="w-full max-w-full border-b border-white/10 bg-[#0B2545] text-white text-[11px]">
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
        {/* Left: Live Date & Clock (IST) */}
        <div className="min-w-0">
          <LiveIstClock initialLabel={initialIstLabel} />
        </div>

        {/* Center/Right: Utility Links + Colored Social Icon Buttons */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <nav
            aria-label="Quick portal links"
            className="hidden items-center gap-2.5 text-[11px] font-semibold text-blue-100 md:flex"
          >
            <Link
              href={`/${locale}/about`}
              className="transition-colors hover:text-white hover:underline"
            >
              About Us
            </Link>
            <span aria-hidden="true" className="text-blue-400/60">
              |
            </span>
            <Link
              href={`/${locale}/contact`}
              className="transition-colors hover:text-white hover:underline"
            >
              Contact Us
            </Link>
            <span aria-hidden="true" className="text-blue-400/60">
              |
            </span>
            <Link
              href={`/${locale}/privacy`}
              className="transition-colors hover:text-white hover:underline"
            >
              Privacy Policy
            </Link>
          </nav>

          <SocialIconBar
            links={socialLinks}
            locale={locale}
            variant="colored"
            size="compact"
          />
        </div>
      </div>
    </div>
  );
}

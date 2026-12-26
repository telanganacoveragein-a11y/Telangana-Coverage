import { Megaphone, SquarePen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DistrictBar } from "@/components/layout/DistrictBar";
import { HeaderCategoryNav } from "@/components/layout/HeaderCategoryNav";
import { HeaderSearchBar } from "@/components/layout/HeaderSearchBar";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { WhatsAppLineIcon } from "@/components/shared/social-icons";
import { SocialIconBar } from "@/components/shared/SocialIconBar";
import {
  DEFAULT_PUBLIC_SETTINGS,
  getPublicSiteSettings,
  type PublicSiteSettings,
} from "@/data/site-settings";
import { getActiveCategories, getActiveDistricts } from "@/data/taxonomy";
import type { Locale } from "@/i18n/config";
import { DEFAULT_WHATSAPP_CHANNEL_URL } from "@/lib/constants/social";
import {
  DEFAULT_ACTIVE_CATEGORIES,
  TELANGANA_DISTRICTS,
} from "@/lib/constants/telangana";
import { formatIstDate } from "@/lib/utils/date";
import { isExternalHttpUrl } from "@/lib/utils/media";
import type { Category, District } from "@/types/database";

interface HeaderProps {
  locale: Locale;
  categories?: Category[];
  districts?: District[];
}

export async function Header({ locale, categories, districts }: HeaderProps) {
  const istDate = `${formatIstDate(new Date(), "en", { includeWeekday: true })} (IST)`;
  let siteSettings: PublicSiteSettings = DEFAULT_PUBLIC_SETTINGS;
  let resolvedCategories: Category[] = categories ?? [];
  let resolvedDistricts: District[] = districts ?? [];

  try {
    [siteSettings, resolvedCategories, resolvedDistricts] = await Promise.all([
      getPublicSiteSettings(),
      categories ? Promise.resolve(categories) : getActiveCategories(),
      districts ? Promise.resolve(districts) : getActiveDistricts(),
    ]);
  } catch (error) {
    console.error("[Header] Failed to load header data:", error);
  }
  const navCategories =
    resolvedCategories.length > 0
      ? resolvedCategories
      : DEFAULT_ACTIVE_CATEGORIES;
  const navDistricts =
    resolvedDistricts.length > 0 ? resolvedDistricts : TELANGANA_DISTRICTS;

  const drawerCategories = navCategories.map((c) => ({
    slug: c.slug,
    name_te: c.name_te,
    name_en: c.name_en,
  }));
  const drawerDistricts = navDistricts.map((d) => ({
    slug: d.slug,
    name_te: d.name_te,
    name_en: d.name_en,
  }));
  const whatsappChannelUrl =
    siteSettings.whatsappChannelUrl || DEFAULT_WHATSAPP_CHANNEL_URL;
  const resolvedLogoSrc =
    siteSettings.logoUrl || "/images/telangana-coverage-logo.png";

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-sm focus:bg-[#0B2D64] focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>
      {/* Top Utility Bar (#0B2D64 Brand Navy) */}
      <div className="w-full max-w-full overflow-x-hidden border-b border-white/10 bg-[#0B2D64] text-white">
        <div className="mx-auto flex h-10 w-full max-w-[72rem] items-center gap-2 px-3 sm:gap-3 sm:px-4">
          {/* LEFT: Fixed Date & Edition */}
          <div className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-white/85 md:flex">
            <span>{istDate}</span>
            <span aria-hidden="true" className="text-white/45">•</span>
            <span>33 Districts • Telangana State Edition</span>
          </div>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px shrink-0 bg-white/20 md:block"
          />

          {/* MIDDLE: Smooth Edge-Faded Marquee + Fixed News Red Pill CTA */}
          <div className="relative flex h-full min-w-0 flex-1 items-center overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-24px),transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-24px),transparent)]">
            <div className="animate-tc-marquee flex items-center hover:[animation-play-state:paused]">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex shrink-0 items-center">
                  <Link
                    href={`/${locale}/issues`}
                    lang="te"
                    tabIndex={idx === 0 ? undefined : -1}
                    aria-hidden={idx === 0 ? undefined : true}
                    className="inline-flex items-center gap-2 whitespace-nowrap px-3 text-[13.5px] font-normal leading-none tracking-[0.01em] text-white/95 transition-colors [font-synthesis:none] hover:text-[#FFD43B]"
                  >
                    <Megaphone
                      className="h-3.5 w-3.5 shrink-0 -rotate-6 text-[#FFD43B]"
                      aria-hidden="true"
                    />
                    <span>
                      మీ ప్రాంతంలో సమస్యలు ఉన్నాయా? తెలంగాణ కవరేజ్ దృష్టికి తీసుకురండి!
                    </span>
                  </Link>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD43B]/75"
                  />
                </div>
              ))}
            </div>
          </div>

          <Link
            href={`/${locale}/issues`}
            lang="te"
            className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-gradient-to-b from-[#E62229] to-[#BE1218] px-3 text-white shadow-[0_1px_2px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 hover:from-[#F22B32] hover:to-[#A80E14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD43B] sm:px-3.5"
          >
            <SquarePen
              className="h-3.5 w-3.5 shrink-0 text-[#FFD43B]"
              aria-hidden="true"
            />
            <span className="text-[13.5px] font-normal leading-none tracking-[0.01em] [font-synthesis:none]">
              సమస్య నమోదు
            </span>
          </Link>

          {/* RIGHT: Fixed WhatsApp Pill & Uniform Social Icons */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join WhatsApp"
              className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-gradient-to-b from-[#1DB954] to-[#15803D] px-2.5 text-[12px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-150 hover:from-[#22C55E] hover:to-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD43B] sm:px-3"
            >
              <WhatsAppLineIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Join WhatsApp</span>
            </a>
            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px shrink-0 bg-white/20 lg:block"
            />
            <SocialIconBar
              links={siteSettings.social}
              locale={locale}
              variant="topbar"
              className="hidden lg:flex"
            />
          </div>
        </div>
      </div>

      {/* Sticky Main Masthead & Category Navigation Wrapper */}
      <div className="sticky top-0 z-50 w-full max-w-full bg-white shadow-sm">
        {/* Left-Aligned Broadsheet Masthead Row */}
        <header className="w-full max-w-full border-b border-[#E2E8F0] bg-white text-[#0B2D64]">
        <div className="mx-auto flex w-full max-w-[72rem] flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-4 md:grid md:grid-cols-[auto_1fr_auto] md:gap-6">
          {/* Left: Brand Logo */}
          <Link
            href={`/${locale}`}
            className="flex min-w-0 flex-1 items-center rounded md:flex-initial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
          >
            <Image
              src={resolvedLogoSrc}
              alt={siteSettings.brandNameEn || "Telangana Coverage"}
              width={360}
              height={103}
              unoptimized={isExternalHttpUrl(resolvedLogoSrc)}
              priority
              className="h-12 w-auto object-contain sm:h-14 md:h-16"
            />
          </Link>

          {/* Center (Desktop Search) */}
          <div className="hidden md:flex md:justify-center">
            <HeaderSearchBar locale={locale} variant="light" />
          </div>

          {/* Right: Quick Action Buttons (LIVE TV, 33 Districts, Videos) + Mobile Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href={`/${locale}/live`}
                className="inline-flex items-center gap-1.5 rounded bg-[#D71920] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#B01218] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
              >
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                <span>Live TV</span>
              </Link>
              <Link
                href={`/${locale}/districts`}
                className="rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2D64] transition-colors hover:border-[#0B2D64] hover:bg-[#0B2D64] hover:text-white"
              >
                33 Districts
              </Link>
              <Link
                href={`/${locale}/videos`}
                className="hidden lg:inline-flex rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2D64] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
              >
                Videos
              </Link>
            </div>

            <div className="flex items-center gap-1.5 md:hidden">
              <HeaderSearchBar locale={locale} variant="light" />
              <MobileNavDrawer
                locale={locale}
                categories={drawerCategories}
                districts={drawerDistricts}
                socialLinks={siteSettings.social}
                whatsappChannelUrl={whatsappChannelUrl}
                contactEmail={siteSettings.contactEmail}
                contactPhone={siteSettings.contactPhone}
                logoUrl={siteSettings.logoUrl}
                brandNameEn={siteSettings.brandNameEn}
                brandNameTe={siteSettings.brandNameTe}
                variant="light"
              />
            </div>
          </div>
        </div>
      </header>

        {/* Brand Navy Category Navigation Bar */}
        <HeaderCategoryNav locale={locale} categories={drawerCategories} />
      </div>

      {/* Compact 33-District Selector Strip */}
      <DistrictBar locale={locale} districts={resolvedDistricts} />
    </>
  );
}

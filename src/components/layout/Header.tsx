import { SquarePen } from "lucide-react";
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
      {/* Top Utility Bar (#101010 Deep Black) */}
      <div className="w-full max-w-full overflow-x-hidden border-b border-neutral-800 bg-[#101010] text-white">
        <div className="mx-auto flex h-10 w-full max-w-[72rem] items-center justify-between gap-3 px-3 sm:px-4">
          {/* LEFT: Fixed Date & Edition */}
          <div className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-neutral-200 md:flex">
            <span className="font-medium">{istDate}</span>
            <span className="text-neutral-500">•</span>
            <span className="font-medium">
              33 Districts • Telangana State Edition
            </span>
          </div>

          {/* MIDDLE: Scrolling Issue CTA + Fixed News Red Button */}
          <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="animate-tc-marquee items-center">
                <span
                  lang="te"
                  className="whitespace-nowrap px-4 text-[15px] font-medium leading-none text-white"
                >
                  📢 మీ ప్రాంతంలో సమస్యలు ఉన్నాయా? తెలంగాణ కవరేజ్ దృష్టికి
                  తీసుకురండి! •
                </span>
                <span
                  lang="te"
                  aria-hidden="true"
                  className="whitespace-nowrap px-4 text-[15px] font-medium leading-none text-white"
                >
                  📢 మీ ప్రాంతంలో సమస్యలు ఉన్నాయా? తెలంగాణ కవరేజ్ దృష్టికి
                  తీసుకురండి! •
                </span>
                <span
                  lang="te"
                  aria-hidden="true"
                  className="whitespace-nowrap px-4 text-[15px] font-medium leading-none text-white"
                >
                  📢 మీ ప్రాంతంలో సమస్యలు ఉన్నాయా? తెలంగాణ కవరేజ్ దృష్టికి
                  తీసుకురండి! •
                </span>
                <span
                  lang="te"
                  aria-hidden="true"
                  className="whitespace-nowrap px-4 text-[15px] font-medium leading-none text-white"
                >
                  📢 మీ ప్రాంతంలో సమస్యలు ఉన్నాయా? తెలంగాణ కవరేజ్ దృష్టికి
                  తీసుకురండి! •
                </span>
              </div>
            </div>

            <Link
              href={`/${locale}/issues`}
              lang="te"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded bg-[#D71920] px-2.5 py-1.5 text-[13.5px] font-bold leading-none text-white transition-colors hover:bg-[#b8141a]"
            >
              <SquarePen className="h-[13px] w-[13px] shrink-0" aria-hidden="true" />
              <span>సమస్య నమోదు</span>
            </Link>
          </div>

          {/* RIGHT: Fixed WhatsApp & Social Icons */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <WhatsAppLineIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Join WhatsApp</span>
            </a>
            <SocialIconBar
              links={siteSettings.social}
              locale={locale}
              variant="dark"
              size="compact"
              className="hidden lg:flex"
            />
          </div>
        </div>
      </div>

      {/* Sticky Main Masthead & Category Navigation Wrapper */}
      <div className="sticky top-0 z-50 w-full max-w-full bg-white shadow-sm">
        {/* Left-Aligned Broadsheet Masthead Row */}
        <header className="w-full max-w-full border-b border-zinc-200 bg-white">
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
                className="inline-flex items-center gap-1.5 rounded bg-[#D71920] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#B0141A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
              >
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                <span>Live TV</span>
              </Link>
              <Link
                href={`/${locale}/districts`}
                className="rounded border border-zinc-200 bg-[#F4F4F5] px-3 py-1.5 text-xs font-semibold text-[#101010] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
              >
                33 Districts
              </Link>
              <Link
                href={`/${locale}/videos`}
                className="hidden lg:inline-flex rounded border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-[#D71920] hover:text-[#D71920]"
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

        {/* Crisp White Category Bar with Crimson Underline Active Tab */}
        <HeaderCategoryNav locale={locale} categories={drawerCategories} />
      </div>

      {/* Compact 33-District Selector Strip */}
      <DistrictBar locale={locale} districts={resolvedDistricts} />
    </>
  );
}

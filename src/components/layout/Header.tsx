import Image from "next/image";
import Link from "next/link";
import { HeaderCategoryNav } from "@/components/layout/HeaderCategoryNav";
import { HeaderSearchBar } from "@/components/layout/HeaderSearchBar";
import {
  CharminarSilhouette,
  FooterSkylineSilhouette,
  TelanganaRedBadgeMap,
} from "@/components/layout/HeritageAccents";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { TopUtilityBar } from "@/components/layout/TopUtilityBar";
import { getPublicSiteSettings } from "@/data/site-settings";
import { getActiveCategories, getActiveDistricts } from "@/data/taxonomy";
import type { Locale } from "@/i18n/config";
import { DEFAULT_WHATSAPP_CHANNEL_URL } from "@/lib/constants/social";
import {
  DEFAULT_ACTIVE_CATEGORIES,
  TELANGANA_DISTRICTS,
} from "@/lib/constants/telangana";
import { isExternalHttpUrl } from "@/lib/utils/media";
import type { Category, District } from "@/types/database";

interface HeaderProps {
  locale: Locale;
  categories?: Category[];
  districts?: District[];
}

export async function Header({ locale, categories, districts }: HeaderProps) {
  const [siteSettings, resolvedCategories, resolvedDistricts] =
    await Promise.all([
      getPublicSiteSettings(),
      categories ? Promise.resolve(categories) : getActiveCategories(),
      districts ? Promise.resolve(districts) : getActiveDistricts(),
    ]);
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
  const customLogoUrl = siteSettings.logoUrl?.trim() || null;

  return (
    <>
      {/* 1. Deep Navy Top Utility Bar */}
      <TopUtilityBar locale={locale} socialLinks={siteSettings.social} />

      {/* 2. White/Light Brand Header Banner with Heritage Accents */}
      <header className="relative w-full max-w-full overflow-hidden border-b border-zinc-200 bg-white">
        {/* Subtle skyline silhouette aesthetic on the right */}
        <FooterSkylineSilhouette className="pointer-events-none absolute bottom-0 right-0 hidden h-16 w-1/2 select-none text-[#0B2545] opacity-[0.06] md:block" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 md:py-3 lg:px-8">
          {customLogoUrl ? (
            <Link
              href={`/${locale}`}
              className="flex min-w-0 flex-1 items-center justify-start rounded md:justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
            >
              <Image
                src={customLogoUrl}
                alt={`${siteSettings.brandNameTe || "తెలంగాణ కవరేజ్"} - ${siteSettings.brandNameEn || "TELANGANA COVERAGE"}`}
                width={420}
                height={110}
                unoptimized={isExternalHttpUrl(customLogoUrl)}
                priority
                className="h-12 w-auto object-contain sm:h-16 md:h-[72px]"
              />
            </Link>
          ) : (
            <Link
              href={`/${locale}`}
              className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
            >
              {/* Left: TC Microphone Badge + Telangana Map Silhouette in News Red */}
              <div className="flex shrink-0 items-center justify-start">
                <TelanganaRedBadgeMap className="h-14 w-16 sm:h-16 sm:w-20 md:h-20 md:w-24" />
              </div>

              {/* Center: Bold Telugu Wordmark + TELANGANA COVERAGE + Tagline */}
              <div className="flex min-w-0 flex-col items-start text-left md:items-center md:text-center">
                <span
                  lang="te"
                  className="text-xl font-extrabold leading-tight tracking-tight text-[#D71920] sm:text-3xl md:text-[34px]"
                >
                  తెలంగాణ కవరేజ్
                </span>
                <span className="mt-0.5 text-xs font-extrabold uppercase tracking-[0.22em] text-[#0B2545] sm:text-sm">
                  TELANGANA COVERAGE
                </span>
                <div className="mt-1 flex items-center gap-2 text-[11px] font-bold text-[#0B2545] sm:text-xs">
                  <span
                    aria-hidden="true"
                    className="hidden h-[2px] w-6 bg-[#D71920] sm:inline-block"
                  />
                  <span lang="te">మన వార్త – మన గొంతుక</span>
                  <span
                    aria-hidden="true"
                    className="hidden h-[2px] w-6 bg-[#D71920] sm:inline-block"
                  />
                </div>
              </div>

              {/* Right: Charminar Graphic / Monument Accent */}
              <div className="hidden items-center justify-end md:flex">
                <CharminarSilhouette className="h-20 w-auto text-[#0B2545] opacity-85" />
              </div>
            </Link>
          )}

          {/* Mobile Search & Drawer Controls */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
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
      </header>

      {/* 3. Two-Row Deep Navy Primary Navigation Bar + Search */}
      <HeaderCategoryNav
        locale={locale}
        categories={drawerCategories}
        districts={drawerDistricts}
      />
    </>
  );
}

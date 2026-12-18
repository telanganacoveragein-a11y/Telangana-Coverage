import Image from "next/image";
import Link from "next/link";
import { HeaderCategoryNav } from "@/components/layout/HeaderCategoryNav";
import { HeaderSearchBar } from "@/components/layout/HeaderSearchBar";
import { CharminarSilhouette } from "@/components/layout/HeritageAccents";
import { LiveIstClock } from "@/components/layout/LiveIstClock";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { SocialIconBar } from "@/components/shared/SocialIconBar";
import { getPublicSiteSettings } from "@/data/site-settings";
import { getActiveCategories, getActiveDistricts } from "@/data/taxonomy";
import type { Locale } from "@/i18n/config";
import { DEFAULT_WHATSAPP_CHANNEL_URL } from "@/lib/constants/social";
import {
  DEFAULT_ACTIVE_CATEGORIES,
  TELANGANA_DISTRICTS,
} from "@/lib/constants/telangana";
import { formatIstDateTime } from "@/lib/utils/date";
import { isExternalHttpUrl } from "@/lib/utils/media";
import type { Category, District } from "@/types/database";

interface HeaderProps {
  locale: Locale;
  categories?: Category[];
  districts?: District[];
}

export async function Header({ locale, categories, districts }: HeaderProps) {
  const initialIstLabel = formatIstDateTime(new Date(), "en");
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
  const resolvedLogoSrc =
    siteSettings.logoUrl || "/images/telangana-coverage-logo.png";

  return (
    <>
      {/* 1. Deep Navy Top Utility Bar */}
      <div className="w-full max-w-full border-b border-[#0E3D75] bg-gradient-to-r from-[#0A2463] via-[#002B5B] to-[#0A2463] text-white text-[11px]">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-[1fr_auto] items-center gap-2 px-4 py-1.5 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="min-w-0">
            <LiveIstClock initialLabel={initialIstLabel} />
          </div>

          <nav
            aria-label="Quick portal links"
            className="hidden items-center justify-center gap-2.5 text-[11px] font-semibold text-blue-100 md:flex"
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

          <div className="flex shrink-0 items-center justify-end gap-2">
            <SocialIconBar
              links={siteSettings.social}
              locale={locale}
              variant="navy"
              size="compact"
            />
          </div>
        </div>
      </div>

      {/* 2. Crisp White Main Brand Masthead with Subtle Charminar Heritage Accents */}
      <header className="relative w-full max-w-full overflow-hidden border-b border-zinc-200 bg-white">
        {/* Low-opacity heritage accents */}
        <CharminarSilhouette className="pointer-events-none absolute -bottom-2 left-4 hidden h-28 w-auto select-none text-[#002B5B] opacity-[0.06] md:block lg:left-10" />
        <CharminarSilhouette className="pointer-events-none absolute -bottom-2 right-4 hidden h-28 w-auto select-none text-[#002B5B] opacity-[0.06] md:block lg:right-10" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 md:justify-center md:py-3.5 lg:px-8">
          <Link
            href={`/${locale}`}
            className="flex min-w-0 flex-1 flex-col items-start rounded md:flex-initial md:items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
          >
            <Image
              src={resolvedLogoSrc}
              alt={`${siteSettings.brandNameTe || "తెలంగాణ కవరేజ్"} - ${siteSettings.brandNameEn || "TELANGANA COVERAGE"}`}
              width={440}
              height={126}
              unoptimized={isExternalHttpUrl(resolvedLogoSrc)}
              priority
              className="h-12 w-auto object-contain sm:h-16 md:h-[74px]"
            />
            <span
              lang="te"
              className="mt-1 inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#002B5B] sm:text-sm"
            >
              <span className="hidden h-0.5 w-5 bg-[#D71920] sm:inline-block" />
              <span>మన వార్త – మన గొంతుక</span>
              <span className="hidden h-0.5 w-5 bg-[#D71920] sm:inline-block" />
            </span>
          </Link>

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

      {/* 3. Two-Row Navy Navigation Bar + Search */}
      <HeaderCategoryNav
        locale={locale}
        categories={drawerCategories}
        districts={drawerDistricts}
      />
    </>
  );
}

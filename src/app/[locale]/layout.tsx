import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { BreakingTicker } from "@/components/news/BreakingTicker";
import { HtmlLangSync } from "@/components/seo/HtmlLangSync";
import { PortalStructuredData } from "@/components/seo/PortalStructuredData";
import { ScrollToTopButton } from "@/components/ui/ScrollToTopButton";
import { getActiveBreakingNews, type BreakingTickerItem } from "@/data/breaking-news";
import {
  DEFAULT_PUBLIC_SETTINGS,
  getPublicSiteSettings,
  type PublicSiteSettings,
} from "@/data/site-settings";
import { getActiveCategories, getActiveDistricts } from "@/data/taxonomy";
import { isValidLocale, SUPPORTED_LOCALES } from "@/i18n/config";
import { PUBLIC_INDEX_ROBOTS } from "@/lib/seo/metadata";
import {
  buildSocialOpenGraphImage,
  resolvePublicSiteUrl,
} from "@/lib/utils/og-image";
import type { Category, District } from "@/types/database";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const siteUrl = resolvePublicSiteUrl();
  let siteSettings = DEFAULT_PUBLIC_SETTINGS;
  try {
    siteSettings = await getPublicSiteSettings();
  } catch (error) {
    console.error("[LocaleLayout.generateMetadata] siteSettings error:", error);
  }
  const title =
    (locale === "te"
      ? siteSettings.defaultSeoTitleTe
      : siteSettings.defaultSeoTitleEn) ||
    siteSettings.defaultSeoTitleTe ||
    siteSettings.defaultSeoTitleEn ||
    "Telangana Coverage | Latest Telangana News & Live TV";
  const description =
    (locale === "te"
      ? siteSettings.defaultSeoDescriptionTe
      : siteSettings.defaultSeoDescriptionEn) ||
    siteSettings.defaultSeoDescriptionTe ||
    siteSettings.defaultSeoDescriptionEn ||
    "Latest Telangana Telugu news across all 33 districts — Politics, Hyderabad, Agriculture, Education, Jobs, and Live TV.";
  const siteName = siteSettings.brandNameEn || "Telangana Coverage";
  const ogImage = buildSocialOpenGraphImage(null, title, siteUrl);

  if (!isValidLocale(locale)) {
    return {
      metadataBase: new URL(siteUrl),
      title: siteName,
    };
  }

  return {
    metadataBase: new URL(siteUrl),
    manifest: "/manifest.webmanifest",
    robots: PUBLIC_INDEX_ROBOTS,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        "te-IN": "/te",
      },
    },
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${siteUrl}/${locale}`,
      siteName,
      locale: "te_IN",
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImage.url, alt: title }],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  let categories: Category[] = [];
  let districts: District[] = [];
  let breakingItems: BreakingTickerItem[] = [];
  let siteSettings: PublicSiteSettings = DEFAULT_PUBLIC_SETTINGS;

  try {
    const [fetchedCategories, fetchedDistricts, fetchedBreaking, fetchedSettings] =
      await Promise.all([
        getActiveCategories(),
        getActiveDistricts(),
        getActiveBreakingNews(locale, 10),
        getPublicSiteSettings(),
      ]);
    categories = fetchedCategories ?? [];
    districts = fetchedDistricts ?? [];
    breakingItems = fetchedBreaking ?? [];
    siteSettings = fetchedSettings ?? DEFAULT_PUBLIC_SETTINGS;
  } catch (error) {
    console.error("[LocaleLayout] Failed to load layout data:", error);
  }

  return (
    <div
      lang={locale}
      className="min-h-screen flex flex-col bg-white text-[#1E293B] font-sans antialiased"
    >
      <HtmlLangSync locale={locale} />
      <PortalStructuredData locale={locale} siteSettings={siteSettings} />
      <Header locale={locale} categories={categories} districts={districts} />
      <BreakingTicker items={breakingItems} locale={locale} />
      <main id="main-content" className="flex-1">{children}</main>
      <Footer locale={locale} categories={categories} />
      <ScrollToTopButton />
    </div>
  );
}

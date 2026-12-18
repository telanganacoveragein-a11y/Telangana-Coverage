import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHeader } from "@/components/home/SectionHeader";
import { ArticleCard } from "@/components/news/ArticleCard";
import { MainNewsCarousel } from "@/components/news/MainNewsCarousel";
import { TrendingWidget } from "@/components/news/TrendingWidget";
import { AdSlot } from "@/components/shared/AdSlot";
import { WhatsAppChannelBanner } from "@/components/shared/WhatsAppChannelBanner";
import {
  getHomepageData,
  getTrendingArticles,
  HOMEPAGE_CATEGORY_SLUGS,
  type HomepageCategorySlug,
  type HomepageData,
  type PublishedArticle,
} from "@/data/articles";
import {
  getActiveLiveStream,
  getPublishedVideos,
} from "@/data/media-ads";
import {
  DEFAULT_PUBLIC_SETTINGS,
  getPublicSiteSettings,
  type PublicSiteSettings,
} from "@/data/site-settings";
import { getActiveDistricts } from "@/data/taxonomy";
import { isValidLocale } from "@/i18n/config";
import { TELANGANA_DISTRICTS } from "@/lib/constants/telangana";
import { formatIstDateTime } from "@/lib/utils/date";
import { PUBLIC_INDEX_ROBOTS } from "@/lib/seo/metadata";
import {
  buildSocialOpenGraphImage,
  resolvePublicSiteUrl,
} from "@/lib/utils/og-image";
import { getYouTubeEmbedUrl } from "@/lib/utils/youtube";
import type { District, LiveStream, Video } from "@/types/database";

export const dynamic = "force-dynamic";

const EMPTY_HOMEPAGE_DATA: HomepageData = {
  leadStory: null,
  heroSlides: [],
  supportingStories: [],
  latestStories: [],
  categoryStories: {
    telangana: [],
    "local-news": [],
    politics: [],
    crime: [],
    education: [],
    jobs: [],
    agriculture: [],
    business: [],
    sports: [],
    entertainment: [],
    technology: [],
  },
};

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
    console.error("[HomePage.generateMetadata] siteSettings error:", error);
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

  if (!isValidLocale(locale)) {
    return {
      metadataBase: new URL(siteUrl),
      title,
    };
  }

  let featuredLeadUrl: string | null = null;
  try {
    const homepageData = await getHomepageData(locale);
    featuredLeadUrl =
      homepageData.leadStory?.featuredImageUrl ||
      homepageData.heroSlides[0]?.featuredImageUrl ||
      null;
  } catch (error) {
    console.error("[HomePage.generateMetadata] homepageData error:", error);
  }
  const ogImage = buildSocialOpenGraphImage(featuredLeadUrl, title, siteUrl);

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    robots: PUBLIC_INDEX_ROBOTS,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        "te-IN": "/te",
      },
    },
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

const CATEGORY_LABELS: Record<
  HomepageCategorySlug,
  { te: string; en: string }
> = {
  telangana: { te: "తెలంగాణ", en: "Telangana" },
  "local-news": { te: "స్థానిక వార్తలు", en: "Local News" },
  politics: { te: "రాజకీయాలు", en: "Politics" },
  crime: { te: "క్రైమ్", en: "Crime" },
  education: { te: "విద్య", en: "Education" },
  jobs: { te: "ఉద్యోగాలు", en: "Jobs" },
  agriculture: { te: "వ్యవసాయం", en: "Agriculture" },
  business: { te: "వ్యాపారం", en: "Business" },
  sports: { te: "క్రీడలు", en: "Sports" },
  entertainment: { te: "వినోదం", en: "Entertainment" },
  technology: { te: "టెక్నాలజీ", en: "Technology" },
};

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  let homepageData: HomepageData = EMPTY_HOMEPAGE_DATA;
  let trendingArticles: PublishedArticle[] = [];
  let liveStream: LiveStream | null = null;
  let videos: Video[] = [];
  let dbDistricts: District[] = [];
  let siteSettings: PublicSiteSettings = DEFAULT_PUBLIC_SETTINGS;

  try {
    [
      homepageData,
      trendingArticles,
      liveStream,
      videos,
      dbDistricts,
      siteSettings,
    ] = await Promise.all([
      getHomepageData(locale).catch((err) => {
        console.error("[HomePage] getHomepageData failed:", err);
        return EMPTY_HOMEPAGE_DATA;
      }),
      getTrendingArticles(locale, 6).catch((err) => {
        console.error("[HomePage] getTrendingArticles failed:", err);
        return [];
      }),
      getActiveLiveStream().catch((err) => {
        console.error("[HomePage] getActiveLiveStream failed:", err);
        return null;
      }),
      getPublishedVideos(3).catch((err) => {
        console.error("[HomePage] getPublishedVideos failed:", err);
        return [];
      }),
      getActiveDistricts().catch((err) => {
        console.error("[HomePage] getActiveDistricts failed:", err);
        return [];
      }),
      getPublicSiteSettings().catch((err) => {
        console.error("[HomePage] getPublicSiteSettings failed:", err);
        return DEFAULT_PUBLIC_SETTINGS;
      }),
    ]);
  } catch (error) {
    console.error("[HomePage] Unexpected fetch failure:", error);
  }

  const districts =
    dbDistricts.length > 0 ? dbDistricts : TELANGANA_DISTRICTS;
  const liveEmbedUrl = liveStream
    ? getYouTubeEmbedUrl(liveStream.youtube_url || liveStream.youtube_video_id)
    : null;

  const latestStories = homepageData?.latestStories ?? [];
  const heroSlides = homepageData?.heroSlides ?? [];
  const categoryStories =
    homepageData?.categoryStories ?? EMPTY_HOMEPAGE_DATA.categoryStories;

  const latestGridStories = latestStories.slice(0, 6);
  const telanganaStories = categoryStories.telangana ?? [];
  const telanganaLead = telanganaStories[0] ?? null;
  const telanganaMore = telanganaStories.slice(1);

  const localNewsPool = [...(categoryStories["local-news"] ?? [])];
  const seenLocalIds = new Set(localNewsPool.map((item) => item.id));
  if (localNewsPool.length < 4) {
    const districtCandidates = [
      ...latestStories,
      ...HOMEPAGE_CATEGORY_SLUGS.flatMap(
        (slug) => categoryStories[slug] ?? []
      ),
    ];
    for (const candidate of districtCandidates) {
      if (localNewsPool.length >= 4) break;
      if (!candidate.district || seenLocalIds.has(candidate.id)) continue;
      seenLocalIds.add(candidate.id);
      localNewsPool.push(candidate);
    }
  }
  const localNewsStories = localNewsPool.slice(0, 4);

  const shownIds = new Set<string>([
    ...heroSlides.map((s) => s.id),
    ...latestGridStories.map((s) => s.id),
    ...localNewsStories.map((s) => s.id),
  ]);
  const moreNewsPool = [
    ...latestStories.slice(6),
    ...HOMEPAGE_CATEGORY_SLUGS.flatMap(
      (slug) => categoryStories[slug] ?? []
    ),
  ];
  const moreNewsStories = [];
  for (const item of moreNewsPool) {
    if (moreNewsStories.length >= 8) break;
    if (shownIds.has(item.id)) continue;
    shownIds.add(item.id);
    moreNewsStories.push(item);
  }

  const otherCategorySlugs = HOMEPAGE_CATEGORY_SLUGS.filter(
    (slug) =>
      slug !== "telangana" &&
      slug !== "local-news" &&
      (categoryStories[slug]?.length ?? 0) > 0
  );

  return (
    <div className="mx-auto w-full max-w-[72rem] space-y-8 px-3 py-5 sm:px-4 sm:py-7 md:space-y-10">
      <h1 className="sr-only">
        Telangana Coverage — Latest Telangana Telugu News Across 33 Districts
      </h1>
      {/* Top Leaderboard Ad Slot (hidden cleanly when unscheduled) */}
      <AdSlot placement="homepage_hero_top" locale={locale} hideWhenEmpty />

      {/* Band 1: Split-Hero & Editorial 2-Column Grid (lg:col-span-8 + sticky lg:col-span-4) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Main Editorial Column (lg:col-span-8) */}
        <div className="min-w-0 space-y-8 md:space-y-10 lg:col-span-8">
          {/* MAIN NEWS Interactive Hero Carousel */}
          <MainNewsCarousel
            articles={heroSlides}
            locale={locale}
          />

          {/* LATEST 3-Column Story Grid */}
          {latestGridStories.length > 0 && (
            <section className="space-y-3.5">
              <SectionHeader
                title="LATEST"
                href={`/${locale}/news`}
                viewAllLabel="VIEW ALL"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {latestGridStories.map((story) => (
                  <ArticleCard
                    key={story.id}
                    article={story}
                    variant="grid"
                  />
                ))}
              </div>
            </section>
          )}

          {/* Mid-Feed Ad Banner (hidden cleanly when unscheduled) */}
          <AdSlot placement="homepage_in_feed" locale={locale} hideWhenEmpty />

          {/* Telangana State News (Horizontal Featured + List Layout) */}
          {telanganaLead && (
            <section className="space-y-3">
              <SectionHeader
                title="TELANGANA STATE NEWS"
                href={`/${locale}/categories/telangana`}
                viewAllLabel="VIEW ALL"
              />
              <div className="space-y-3">
                <ArticleCard article={telanganaLead} variant="horizontal" />
                {telanganaMore.length > 0 && (
                  <div className="grid grid-cols-1 gap-x-5 rounded border border-zinc-200 bg-white px-3.5 py-1 sm:grid-cols-2">
                    {telanganaMore.map((story) => (
                      <ArticleCard
                        key={story.id}
                        article={story}
                        variant="compact"
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* YouTube Video Bulletins inside Main Content Column */}
          {videos.length > 0 && (
            <section className="space-y-3">
              <SectionHeader
                title="LATEST VIDEO NEWS"
                href={`/${locale}/videos`}
                viewAllLabel="VIEW ALL"
              />

              {videos.length === 1 ? (
                (() => {
                  const video = videos[0];
                  const embedUrl = getYouTubeEmbedUrl(
                    video.youtube_url || video.youtube_video_id
                  );
                  const title = video.title_te || video.title_en;
                  const description =
                    video.description_te || video.description_en;
                  return (
                    <article className="flex flex-col overflow-hidden rounded border border-zinc-200 bg-white sm:flex-row">
                      <div className="aspect-video w-full shrink-0 bg-[#101010] sm:w-3/5">
                        {embedUrl ? (
                          <iframe
                            src={embedUrl}
                            title={title}
                            className="h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : null}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                        <div>
                          <span className="inline-block rounded bg-[#D71920]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D71920]">
                            VIDEO BULLETIN
                          </span>
                          <h3
                            lang="te"
                            className="font-telugu font-telugu-heading mt-2 line-clamp-3 pb-[0.12em] text-[17.5px] font-normal leading-[1.42] text-[#101010] md:text-[18.5px]"
                          >
                            {title}
                          </h3>
                          {description && (
                            <p
                              lang="te"
                              className="font-telugu mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-tc-ink-muted md:text-[15.5px]"
                            >
                              {description}
                            </p>
                          )}
                        </div>
                        <time
                          dateTime={video.published_at}
                          className="mt-2 block text-[11px] text-zinc-500"
                        >
                          {formatIstDateTime(video.published_at, "en")}
                        </time>
                      </div>
                    </article>
                  );
                })()
              ) : (
                <div
                  className={
                    videos.length >= 3
                      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                      : "grid grid-cols-1 gap-4 sm:grid-cols-2"
                  }
                >
                  {videos.map((video) => {
                    const embedUrl = getYouTubeEmbedUrl(
                      video.youtube_url || video.youtube_video_id
                    );
                    const title = video.title_te || video.title_en;
                    return (
                      <article
                        key={video.id}
                        className="overflow-hidden rounded border border-zinc-200 bg-white"
                      >
                        <div className="aspect-video w-full bg-[#101010]">
                          {embedUrl ? (
                            <iframe
                              src={embedUrl}
                              title={title}
                              className="h-full w-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : null}
                        </div>
                        <div className="p-3 sm:p-4">
                          <h3
                            lang="te"
                            className="font-telugu font-telugu-heading line-clamp-2 pb-[0.12em] text-[17.5px] font-normal leading-[1.42] text-[#101010] md:text-[18.5px]"
                          >
                            {title}
                          </h3>
                          <time
                            dateTime={video.published_at}
                            className="mt-2 block text-[11px] text-zinc-500"
                          >
                            {formatIstDateTime(video.published_at, "en")}
                          </time>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Sidebar (lg:col-span-4): Sticky on Desktop */}
        <aside className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-4 lg:sticky lg:top-20 lg:self-start">
          {/* 1. YouTube Live TV Card */}
          <section
            id="live-tv"
            className="overflow-hidden rounded border border-zinc-800 bg-[#101010] text-white"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D71920] animate-pulse" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider sm:text-sm">
                  LIVE TV
                </h2>
              </div>
              <Link
                href={`/${locale}/live`}
                className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-400 hover:bg-zinc-700"
              >
                {liveEmbedUrl ? "LIVE" : "WATCH"}
              </Link>
            </div>

            {liveEmbedUrl && liveStream ? (
              <div>
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={liveEmbedUrl}
                    title={liveStream.title_te || liveStream.title_en}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <p lang="te" className="px-3.5 py-2 text-xs font-medium text-zinc-200">
                  {liveStream.title_te || liveStream.title_en}
                </p>
              </div>
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center bg-zinc-900 px-4 text-center">
                <p className="text-sm font-semibold text-zinc-100">
                  YouTube Live Stream
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  No active live broadcast right now. Watch latest bulletins in
                  Video Gallery.
                </p>
                <Link
                  href={`/${locale}/videos`}
                  className="mt-3 rounded bg-[#D71920] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B0141A]"
                >
                  Watch Videos
                </Link>
              </div>
            )}
          </section>

          {/* 2. Sidebar WhatsApp Community Card */}
          <WhatsAppChannelBanner
            locale={locale}
            whatsappUrl={siteSettings.whatsappChannelUrl}
            variant="card"
          />

          {/* 3. Sidebar Ad Slot (hidden cleanly when unscheduled) */}
          <AdSlot placement="sidebar_top" locale={locale} hideWhenEmpty />

          {/* 4. TRENDING Widget */}
          <TrendingWidget
            articles={trendingArticles}
            locale={locale}
            title="TRENDING"
            maxItems={5}
            showRank
          />
        </aside>
      </div>

      {/* Full-Width 33-Districts Compact Pill Band */}
      <section
        aria-label="33 Districts News"
        className="space-y-3.5 border-t border-zinc-200 pt-8"
      >
        <SectionHeader
          title="33 DISTRICTS NEWS"
          href={`/${locale}/districts`}
          viewAllLabel="VIEW ALL"
        />

        <ul className="flex flex-wrap gap-2">
          {districts.map((district) => (
            <li key={district.slug}>
              <Link
                href={`/${locale}/districts/${district.slug}`}
                lang="te"
                className="inline-flex items-center rounded border border-zinc-200 bg-[#F4F4F5] px-3 py-1.5 text-[14.5px] font-medium text-[#101010] transition-colors hover:border-[#D71920] hover:bg-white hover:text-[#D71920] sm:text-[15.5px]"
              >
                {district.name_te}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Band 2: Full-Width 4-Column LOCAL NEWS / District News Grid */}
      {localNewsStories.length > 0 && (
        <section className="space-y-3.5 border-t border-zinc-200 pt-8">
          <SectionHeader
            title="LOCAL NEWS"
            href={`/${locale}/categories/local-news`}
            viewAllLabel="VIEW ALL"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {localNewsStories.map((story) => (
              <ArticleCard
                key={story.id}
                article={story}
                variant="grid"
              />
            ))}
          </div>
        </section>
      )}

      {/* Band 3: Full-Width 2-Column Compact MORE NEWS List */}
      {moreNewsStories.length > 0 && (
        <section className="space-y-3.5 border-t border-zinc-200 pt-8">
          <SectionHeader
            title="MORE NEWS"
            href={`/${locale}/news`}
            viewAllLabel="VIEW ALL"
          />
          <div className="grid grid-cols-1 gap-x-6 rounded border border-zinc-200 bg-white px-4 py-1.5 md:grid-cols-2">
            {moreNewsStories.map((story) => (
              <ArticleCard
                key={story.id}
                article={story}
                variant="compact"
              />
            ))}
          </div>
        </section>
      )}

      {/* Category-Grouped Sections */}
      {otherCategorySlugs.length > 0 && (
        <section className="border-t border-zinc-200 pt-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {otherCategorySlugs.map((catSlug) => {
              const items = categoryStories[catSlug] ?? [];
              const label = CATEGORY_LABELS[catSlug];
              return (
                <div
                  key={catSlug}
                  className="rounded border border-zinc-200 bg-white p-3.5"
                >
                  <SectionHeader
                    title={label.en.toUpperCase()}
                    href={`/${locale}/categories/${catSlug}`}
                    viewAllLabel="VIEW ALL"
                    className="mb-2"
                  />
                  <div>
                    {items.map((item) => (
                      <ArticleCard
                        key={item.id}
                        article={item}
                        variant="compact"
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

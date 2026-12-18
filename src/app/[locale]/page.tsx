import {
  ArrowRight,
  Clock,
  MapPin,
  Star,
  Tv,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { SectionHeader } from "@/components/home/SectionHeader";
import { TelanganaMapOutline } from "@/components/layout/HeritageAccents";
import { YouTubeFacadePlayer } from "@/components/media/YouTubeFacadePlayer";
import { ArticleCard } from "@/components/news/ArticleCard";
import { AdSlot } from "@/components/shared/AdSlot";
import { ResponsiveNewsImage } from "@/components/shared/ResponsiveNewsImage";
import { YouTubeLineIcon } from "@/components/shared/social-icons";
import {
  getHomepageData,
  getTrendingArticles,
  HOMEPAGE_CATEGORY_SLUGS,
  type HomepageCategorySlug,
  type PublishedArticle,
} from "@/data/articles";
import {
  getActiveLiveStream,
  getPublishedVideos,
} from "@/data/media-ads";
import { getPublicSiteSettings } from "@/data/site-settings";
import { getActiveDistricts } from "@/data/taxonomy";
import { isValidLocale } from "@/i18n/config";
import {
  DEFAULT_CONTACT_PHONE,
  DEFAULT_YOUTUBE_CHANNEL_URL,
} from "@/lib/constants/social";
import { TELANGANA_DISTRICTS } from "@/lib/constants/telangana";
import { PUBLIC_INDEX_ROBOTS } from "@/lib/seo/metadata";
import { formatIstDateTime, formatRelativeIstTime } from "@/lib/utils/date";
import {
  getCloudinaryVideoPosterUrl,
  isFallbackLogoUrl,
  isVideoMediaUrl,
} from "@/lib/utils/media";
import {
  buildSocialOpenGraphImage,
  resolvePublicSiteUrl,
} from "@/lib/utils/og-image";
import { getYouTubeEmbedUrl } from "@/lib/utils/youtube";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const siteUrl = resolvePublicSiteUrl();
  const siteSettings = await getPublicSiteSettings();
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

  const homepageData = await getHomepageData(locale);
  const featuredLeadUrl =
    homepageData.leadStory?.featuredImageUrl ||
    homepageData.heroSlides[0]?.featuredImageUrl ||
    null;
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

const TELANGANA_QUICK_TOPICS = [
  { labelTe: "గ్రామీణ అభివృద్ధి", slug: "agriculture" },
  { labelTe: "సంక్షేమ పథకాలు", slug: "telangana" },
  { labelTe: "వాతావరణం", slug: "local-news" },
  { labelTe: "రాష్ట్ర రాజకీయాలు", slug: "politics" },
] as const;

const KEY_PIPE_DISTRICTS: ReadonlyArray<{ slug: string; labelTe: string }> = [
  { slug: "jangaon", labelTe: "జనగామ" },
  { slug: "warangal", labelTe: "వరంగల్" },
  { slug: "hanumakonda", labelTe: "హనుమకొండ" },
  { slug: "khammam", labelTe: "ఖమ్మం" },
  { slug: "nizamabad", labelTe: "నిజామాబాద్" },
  { slug: "karimnagar", labelTe: "కరీంనగర్" },
  { slug: "medak", labelTe: "మెదక్" },
  { slug: "sangareddy", labelTe: "సంగారెడ్డి" },
  { slug: "mahabubnagar", labelTe: "మహబూబ్‌నగర్" },
];

function resolveArticleMedia(article: PublishedArticle) {
  const rawUrl = article.featuredImageUrl;
  const isVideo = isVideoMediaUrl(rawUrl);
  const thumbSrc = isVideo ? getCloudinaryVideoPosterUrl(rawUrl) : rawUrl;
  const isFallback =
    Boolean(article.isFallbackImage) ||
    (!isVideo && (!thumbSrc || isFallbackLogoUrl(thumbSrc)));
  return { rawUrl, isVideo, thumbSrc, isFallback };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const [
    homepageData,
    trendingArticles,
    liveStream,
    videos,
    dbDistricts,
    siteSettings,
  ] = await Promise.all([
    getHomepageData(locale),
    getTrendingArticles(locale, 6),
    getActiveLiveStream(),
    getPublishedVideos(4),
    getActiveDistricts(),
    getPublicSiteSettings(),
  ]);

  const districts =
    dbDistricts.length > 0 ? dbDistricts : TELANGANA_DISTRICTS;
  const districtSlugSet = new Set(districts.map((d) => d.slug));
  const pipeDistricts = KEY_PIPE_DISTRICTS.filter((d) =>
    districtSlugSet.has(d.slug)
  );
  const resolvedPipeDistricts =
    pipeDistricts.length > 0
      ? pipeDistricts
      : districts.slice(0, 9).map((d) => ({ slug: d.slug, labelTe: d.name_te }));

  const liveEmbedUrl = liveStream
    ? getYouTubeEmbedUrl(liveStream.youtube_url || liveStream.youtube_video_id)
    : null;
  const fallbackLiveVideo =
    !liveEmbedUrl && videos[0] && getYouTubeEmbedUrl(videos[0].youtube_url || videos[0].youtube_video_id)
      ? videos[0]
      : null;

  const contactPhone = siteSettings.contactPhone || DEFAULT_CONTACT_PHONE;
  const youtubeChannelUrl =
    siteSettings.social.youtubeChannelUrl || DEFAULT_YOUTUBE_CHANNEL_URL;

  // Deduplicated Hero + Middle 4 + Lower Latest 4 story selection
  const allCandidateStories: PublishedArticle[] = [];
  const seenCandidateIds = new Set<string>();
  const addCandidate = (item: PublishedArticle | null | undefined) => {
    if (!item || seenCandidateIds.has(item.id)) return;
    seenCandidateIds.add(item.id);
    allCandidateStories.push(item);
  };

  addCandidate(homepageData.leadStory);
  homepageData.heroSlides.forEach(addCandidate);
  homepageData.supportingStories.forEach(addCandidate);
  homepageData.latestStories.forEach(addCandidate);

  const heroStory = allCandidateStories[0] ?? null;
  const middleStackStories = allCandidateStories.slice(1, 5);
  const lowerLatestStories =
    allCandidateStories.length > 5
      ? allCandidateStories.slice(5, 9)
      : homepageData.latestStories.slice(0, 4);

  const mostReadList = (
    trendingArticles.length > 0 ? trendingArticles : allCandidateStories
  ).slice(0, 5);

  const telanganaStories = homepageData.categoryStories.telangana.slice(0, 2);

  const otherCategorySlugs = HOMEPAGE_CATEGORY_SLUGS.filter(
    (slug) =>
      slug !== "telangana" && homepageData.categoryStories[slug].length > 0
  );

  const heroMedia = heroStory ? resolveArticleMedia(heroStory) : null;

  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 py-4 sm:space-y-7 sm:px-6 sm:py-5 lg:px-8">
      <h1 className="sr-only">
        Telangana Coverage — Latest Telangana Telugu News Across 33 Districts
      </h1>

      {/* 5. Hero 3-Column Section (~48% / ~28% / ~24%) */}
      <section
        aria-label="ప్రధాన వార్తలు"
        className="grid grid-cols-1 gap-4 lg:grid-cols-[48fr_28fr_24fr] lg:gap-4"
      >
        {/* Left Column (~48%): Main Featured Story */}
        <div className="min-w-0">
          {heroStory && heroMedia ? (
            <article className="group relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded border border-zinc-200 bg-[#0B2545] shadow-xs sm:min-h-[400px] lg:h-full lg:min-h-[430px]">
              <Link
                href={`/${heroStory.locale}/news/${heroStory.slug}`}
                prefetch={true}
                aria-label={heroStory.title}
                className="absolute inset-0 z-0"
              >
                {heroMedia.isVideo && heroMedia.rawUrl && !heroMedia.thumbSrc ? (
                  <video
                    muted
                    playsInline
                    preload="metadata"
                    src={heroMedia.rawUrl}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ResponsiveNewsImage
                    src={heroMedia.thumbSrc}
                    alt={heroStory.title}
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    priority
                    isFallback={heroMedia.isFallback}
                    paddedClassName="bg-white p-8"
                    imageClassName="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </Link>

              {/* Dark Bottom Gradient Scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/95 via-black/60 to-black/15"
              />

              {/* ప్రధాన వార్త Red Badge */}
              <div className="absolute left-3.5 top-3.5 z-20 flex items-center gap-2">
                <span
                  lang="te"
                  className="rounded-xs bg-[#D71920] px-2.5 py-1 text-xs font-extrabold text-white shadow-sm"
                >
                  ప్రధాన వార్త
                </span>
                {heroStory.isBreaking && (
                  <span className="rounded-xs bg-[#FACC15] px-2 py-0.5 text-[11px] font-extrabold uppercase text-[#121212]">
                    BREAKING
                  </span>
                )}
              </div>

              {/* Hero Content */}
              <div className="relative z-20 space-y-2 p-4 text-white sm:p-5">
                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-200">
                  <span className="inline-flex items-center gap-1 font-bold text-[#FACC15]">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span lang="te">
                      {heroStory.district?.name_te ||
                        heroStory.category.name_te ||
                        "తెలంగాణ"}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-zinc-200">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <time dateTime={heroStory.publishedAt}>
                      {formatRelativeIstTime(heroStory.publishedAt, "en")}
                    </time>
                  </span>
                </div>

                <h2
                  lang="te"
                  className="text-xl font-bold leading-snug text-white sm:text-2xl lg:text-[26px]"
                >
                  <Link
                    href={`/${heroStory.locale}/news/${heroStory.slug}`}
                    prefetch={true}
                    className="hover:underline"
                  >
                    {heroStory.title}
                  </Link>
                </h2>

                {(heroStory.summary || heroStory.subtitle) && (
                  <p
                    lang="te"
                    className="line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-sm"
                  >
                    {heroStory.summary || heroStory.subtitle}
                  </p>
                )}

                <div className="pt-1">
                  <Link
                    href={`/${heroStory.locale}/news/${heroStory.slug}`}
                    prefetch={true}
                    lang="te"
                    className="inline-flex items-center gap-1.5 rounded bg-[#D71920] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B91C1C] sm:text-sm"
                  >
                    <span>పూర్తి వార్త చదవండి</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <div className="flex min-h-[320px] items-center justify-center rounded border border-dashed border-zinc-300 bg-[#F4F4F5] p-6 text-center text-sm text-zinc-600">
              ప్రధాన వార్తలు త్వరలో ఇక్కడ అందుబాటులో ఉంటాయి.
            </div>
          )}
        </div>

        {/* Center Column (~29%): Vertical Stack of 4 Medium News Cards */}
        <div className="min-w-0">
          {middleStackStories.length > 0 ? (
            <div className="flex h-full flex-col divide-y divide-zinc-200 rounded border border-zinc-200 bg-white">
              {middleStackStories.map((story) => {
                const media = resolveArticleMedia(story);
                const href = `/${story.locale}/news/${story.slug}`;
                return (
                  <article
                    key={story.id}
                    className="group flex flex-1 items-center gap-3 p-3 transition-colors hover:bg-zinc-50"
                  >
                    <Link
                      href={href}
                      prefetch={true}
                      className="relative h-[68px] w-[96px] shrink-0 overflow-hidden rounded-xs border border-zinc-200 bg-[#F4F4F5]"
                    >
                      {media.isVideo && media.rawUrl && !media.thumbSrc ? (
                        <video
                          muted
                          playsInline
                          preload="metadata"
                          src={media.rawUrl}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ResponsiveNewsImage
                          src={media.thumbSrc}
                          alt={story.title}
                          sizes="96px"
                          isFallback={media.isFallback}
                          paddedClassName="bg-white p-1.5"
                          imageClassName="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1">
                      <span
                        lang="te"
                        className="inline-block text-[11px] font-bold text-[#D71920]"
                      >
                        {story.district?.name_te || story.category.name_te}
                      </span>
                      <h3
                        lang="te"
                        className="line-clamp-2 text-[13px] font-bold leading-snug text-[#121212]"
                      >
                        <Link
                          href={href}
                          prefetch={true}
                          className="transition-colors group-hover:text-[#D71920]"
                        >
                          {story.title}
                        </Link>
                      </h3>
                      <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <time dateTime={story.publishedAt}>
                          {formatRelativeIstTime(story.publishedAt, "en")}
                        </time>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center rounded border border-dashed border-zinc-300 bg-[#F4F4F5] p-4 text-center text-xs text-zinc-500">
              మరిన్ని ముఖ్యాంశాలు ఇక్కడ కనిపిస్తాయి.
            </div>
          )}
        </div>

        {/* Right Column (~23%): Ad Desk Card + YouTube LIVE Card */}
        <aside className="flex min-w-0 flex-col justify-between gap-4">
          <AdSlot
            placement="sidebar_top"
            locale={locale}
            variant="sponsor-desk"
            fallbackContactPhone={contactPhone}
          />

          {/* YouTube LIVE Card */}
          <section
            id="live-tv"
            aria-label="YouTube LIVE"
            className="overflow-hidden rounded border border-zinc-200 bg-white shadow-xs"
          >
            {/* Red Header Bar */}
            <div className="flex items-center justify-between gap-2 bg-[#D71920] px-3 py-2 text-white">
              <div className="flex items-center gap-1.5">
                <YouTubeLineIcon
                  className="h-4 w-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <span className="text-xs font-extrabold tracking-wide">
                  YouTube LIVE
                </span>
              </div>
              <Link
                href={`/${locale}/live`}
                className="text-[10px] font-bold uppercase tracking-wide text-white/90 hover:text-white hover:underline"
              >
                Watch →
              </Link>
            </div>

            {/* Embed / Thumbnail with Pulsing • LIVE Badge */}
            <div className="relative bg-[#0B2545] text-white">
              <Link
                href={`/${locale}/live`}
                className="pointer-events-auto absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded bg-[#D71920] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                <span>• LIVE</span>
              </Link>

              {liveEmbedUrl && liveStream ? (
                <>
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      src={liveEmbedUrl}
                      title={liveStream.title_te || liveStream.title_en}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <p
                    lang="te"
                    className="line-clamp-1 border-b border-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-100"
                  >
                    {liveStream.title_te || liveStream.title_en}
                  </p>
                </>
              ) : fallbackLiveVideo ? (
                <YouTubeFacadePlayer
                  videoIdOrUrl={
                    fallbackLiveVideo.youtube_url ||
                    fallbackLiveVideo.youtube_video_id
                  }
                  title={
                    fallbackLiveVideo.title_te || fallbackLiveVideo.title_en
                  }
                  locale={locale}
                />
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center bg-gradient-to-b from-[#0B2545] to-[#121212] px-3 text-center text-white">
                  <Tv
                    className="mb-1.5 h-7 w-7 text-[#FACC15]"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-bold">24×7 News &amp; Live TV</p>
                  <Link
                    href={`/${locale}/live`}
                    className="mt-2 rounded bg-[#D71920] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#B91C1C]"
                  >
                    Watch Live
                  </Link>
                </div>
              )}
            </div>

            {/* Channel Footer Bar: Telangana Coverage + Red Subscribe Button */}
            <div className="flex items-center justify-between gap-2 bg-zinc-50 px-3 py-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <YouTubeLineIcon
                  className="h-3.5 w-3.5 shrink-0 text-[#D71920]"
                  aria-hidden="true"
                />
                <p className="truncate text-xs font-extrabold text-[#0B2545]">
                  Telangana Coverage
                </p>
              </div>
              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded bg-[#D71920] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-[#B91C1C]"
              >
                Subscribe
              </a>
            </div>
          </section>
        </aside>
      </section>

      {/* 6. Lower 3-Column Editorial Grid */}
      <section
        aria-label="తాజా వార్తలు, తెలంగాణ మరియు ఎక్కువగా చదివిన వార్తలు"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        {/* Left Column: తాజా వార్తలు (Red Header Bar with Slanted Stripe Accent + 4 Cards) */}
        <div className="min-w-0 lg:col-span-5">
          <div className="overflow-hidden rounded border border-zinc-200 bg-white">
            <div className="flex items-center justify-between bg-[#D71920] px-3.5 py-2 text-white">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="tc-diagonal-red-header inline-block h-5 w-4 rounded-xs border border-white/40"
                />
                <h2 lang="te" className="text-base font-extrabold tracking-tight">
                  తాజా వార్తలు
                </h2>
              </div>
              <Link
                href={`/${locale}/news`}
                prefetch={true}
                lang="te"
                className="inline-flex items-center gap-1 text-xs font-bold text-white hover:text-[#FACC15] hover:underline"
              >
                <span>మరిన్ని వార్తలు</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            {lowerLatestStories.length > 0 ? (
              <div className="divide-y divide-zinc-200">
                {lowerLatestStories.slice(0, 4).map((story) => {
                  const media = resolveArticleMedia(story);
                  const href = `/${story.locale}/news/${story.slug}`;
                  return (
                    <article
                      key={story.id}
                      className="group flex items-start gap-3 p-3 transition-colors hover:bg-zinc-50"
                    >
                      <Link
                        href={href}
                        prefetch={true}
                        className="relative h-[68px] w-24 shrink-0 overflow-hidden rounded-xs border border-zinc-200 bg-[#F4F4F5] sm:h-[74px] sm:w-28"
                      >
                        {media.isVideo && media.rawUrl && !media.thumbSrc ? (
                          <video
                            muted
                            playsInline
                            preload="metadata"
                            src={media.rawUrl}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ResponsiveNewsImage
                            src={media.thumbSrc}
                            alt={story.title}
                            sizes="112px"
                            isFallback={media.isFallback}
                            paddedClassName="bg-white p-1.5"
                            imageClassName="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                      </Link>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                          <span lang="te" className="text-[#D71920]">
                            {story.category.name_te}
                          </span>
                          {story.district && (
                            <>
                              <span className="text-zinc-400">•</span>
                              <span lang="te" className="text-[#0B2545]">
                                {story.district.name_te}
                              </span>
                            </>
                          )}
                        </div>
                        <h3
                          lang="te"
                          className="line-clamp-2 text-sm font-bold leading-snug text-[#121212]"
                        >
                          <Link
                            href={href}
                            prefetch={true}
                            className="transition-colors group-hover:text-[#D71920]"
                          >
                            {story.title}
                          </Link>
                        </h3>
                        <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <time dateTime={story.publishedAt}>
                            {formatRelativeIstTime(story.publishedAt, "en")}
                          </time>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-zinc-500">
                తాజా వార్తలు త్వరలో అప్‌డేట్ అవుతాయి.
              </div>
            )}
          </div>
        </div>

        {/* Center Column: తెలంగాణ వార్తలు + జిల్లాల వారీగా వార్తలు */}
        <div className="min-w-0 space-y-5 lg:col-span-4">
          {/* Box 1: తెలంగాణ వార్తలు */}
          <div className="overflow-hidden rounded border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b-2 border-[#D71920] bg-[#0B2545] px-3.5 py-2 text-white">
              <h2 lang="te" className="text-sm font-extrabold sm:text-base">
                తెలంగాణ వార్తలు
              </h2>
              <Link
                href={`/${locale}/categories/telangana`}
                prefetch={true}
                lang="te"
                className="text-xs font-bold text-[#FACC15] hover:underline"
              >
                మరిన్ని →
              </Link>
            </div>

            <div className="p-3.5">
              <div className="flex items-center gap-4">
                <Link
                  href={`/${locale}/categories/telangana`}
                  aria-label="తెలంగాణ వార్తలు"
                  className="shrink-0"
                >
                  <TelanganaMapOutline className="h-28 w-28 sm:h-32 sm:w-32" />
                </Link>

                <ul className="min-w-0 flex-1 space-y-2">
                  {TELANGANA_QUICK_TOPICS.map((topic) => (
                    <li key={topic.labelTe}>
                      <Link
                        href={`/${locale}/categories/${topic.slug}`}
                        prefetch={true}
                        lang="te"
                        className="group flex items-center gap-2 text-xs font-bold text-[#0B2545] transition-colors hover:text-[#D71920] sm:text-sm"
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full bg-[#D71920]"
                        />
                        <span className="truncate group-hover:underline">
                          {topic.labelTe}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {telanganaStories.length > 0 && (
                <div className="mt-3 divide-y divide-zinc-200 border-t border-zinc-200 pt-2">
                  {telanganaStories.map((story) => (
                    <Link
                      key={story.id}
                      href={`/${story.locale}/news/${story.slug}`}
                      prefetch={true}
                      lang="te"
                      className="block py-1.5 text-xs font-bold leading-snug text-[#121212] transition-colors hover:text-[#D71920]"
                    >
                      • {story.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Box 2: జిల్లాల వారీగా వార్తలు (Pipe-separated district links) */}
          <div className="overflow-hidden rounded border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b-2 border-[#D71920] bg-[#0B2545] px-3.5 py-2 text-white">
              <h2 lang="te" className="text-sm font-extrabold sm:text-base">
                జిల్లాల వారీగా వార్తలు
              </h2>
              <Link
                href={`/${locale}/districts`}
                prefetch={true}
                lang="te"
                className="text-xs font-bold text-[#FACC15] hover:underline"
              >
                మరిన్ని →
              </Link>
            </div>

            <div className="p-3.5">
              <div
                lang="te"
                className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-bold text-[#0B2545] sm:text-sm"
              >
                {resolvedPipeDistricts.map((district, idx) => (
                  <Fragment key={district.slug}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-zinc-300 font-normal">
                        |
                      </span>
                    )}
                    <Link
                      href={`/${locale}/district/${district.slug}`}
                      prefetch={true}
                      className="transition-colors hover:text-[#D71920] hover:underline"
                    >
                      {district.labelTe}
                    </Link>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: ఎక్కువగా చదివిన వార్తలు (Red Header + Star Icon + 1-5 Circular Red Badges) */}
        <aside className="min-w-0 lg:col-span-3">
          <div className="overflow-hidden rounded border border-zinc-200 bg-white">
            <div className="flex items-center gap-2 bg-[#D71920] px-3.5 py-2.5 text-white">
              <Star
                className="h-4 w-4 shrink-0 fill-[#FACC15] text-[#FACC15]"
                aria-hidden="true"
              />
              <h2 lang="te" className="text-sm font-extrabold sm:text-base">
                ఎక్కువగా చదివిన వార్తలు
              </h2>
            </div>

            {mostReadList.length > 0 ? (
              <ol className="divide-y divide-zinc-200">
                {mostReadList.map((article, index) => (
                  <li key={article.id}>
                    <Link
                      href={`/${article.locale}/news/${article.slug}`}
                      prefetch={true}
                      className="group flex items-start gap-2.5 p-3 transition-colors hover:bg-zinc-50"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D71920] text-xs font-extrabold tabular-nums text-white"
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p
                          lang="te"
                          className="line-clamp-2 text-xs font-bold leading-snug text-[#121212] transition-colors group-hover:text-[#D71920] sm:text-[13px]"
                        >
                          {article.title}
                        </p>
                        <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <time dateTime={article.publishedAt}>
                            {formatRelativeIstTime(article.publishedAt, "en")}
                          </time>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="p-5 text-center text-xs text-zinc-500">
                ఎక్కువగా చదివిన వార్తలు త్వరలో ఇక్కడ కనిపిస్తాయి.
              </div>
            )}
          </div>
        </aside>
      </section>

      {/* Mid-Feed Ad Banner */}
      <AdSlot placement="homepage_in_feed" locale={locale} />

      {/* Video Bulletins */}
      {videos.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title="తాజా వీడియో వార్తలు"
            href={`/${locale}/videos`}
            viewAllLabel="మరిన్ని →"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                  <div className="aspect-video w-full bg-[#121212]">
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
                  <div className="p-3">
                    <h3
                      lang="te"
                      className="line-clamp-2 text-sm font-bold leading-snug text-[#121212]"
                    >
                      {title}
                    </h3>
                    <time
                      dateTime={video.published_at}
                      className="mt-1 block text-[11px] text-zinc-500"
                    >
                      {formatIstDateTime(video.published_at, "en")}
                    </time>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Category-Grouped Sections */}
      {otherCategorySlugs.length > 0 && (
        <section className="border-t border-zinc-200 pt-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {otherCategorySlugs.map((catSlug) => {
              const items = homepageData.categoryStories[catSlug];
              const label = CATEGORY_LABELS[catSlug];
              return (
                <div
                  key={catSlug}
                  className="rounded border border-zinc-200 bg-white p-3.5"
                >
                  <SectionHeader
                    title={label.te}
                    href={`/${locale}/categories/${catSlug}`}
                    viewAllLabel="మరిన్ని →"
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

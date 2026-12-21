import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicIssuesPortal } from "@/components/issues/PublicIssuesPortal";
import {
  DEFAULT_PUBLIC_SETTINGS,
  getPublicSiteSettings,
} from "@/data/site-settings";
import { getActiveDistricts } from "@/data/taxonomy";
import { isValidLocale } from "@/i18n/config";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_WHATSAPP_CHANNEL_URL,
} from "@/lib/constants/social";
import type {
  PublicIssueDistrictRef,
  ResolvedPublicIssue,
} from "@/lib/issues/constants";
import { PUBLIC_INDEX_ROBOTS } from "@/lib/seo/metadata";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { resolvePublicSiteUrl } from "@/lib/utils/og-image";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const siteUrl = resolvePublicSiteUrl();
  const canonicalPath = `/${locale}/issues`;
  const isTe = locale === "te";

  return {
    metadataBase: new URL(siteUrl),
    title: isTe
      ? "ప్రజా సమస్యల వేదిక | తెలంగాణ కవరేజ్"
      : "Public Issues Desk | Telangana Coverage",
    description: isTe
      ? "మీ ప్రాంతంలోని ప్రజా సమస్యలను నమోదు చేయండి, ట్రాకింగ్ ఐడీతో ఫిర్యాదు స్థితిని తెలుసుకోండి మరియు పరిష్కారమైన సమస్యలను చూడండి."
      : "Report civic and local issues in your area directly to the Telangana Coverage editorial desk, track status with your Tracking ID, and read resolved reports.",
    robots: PUBLIC_INDEX_ROBOTS,
    alternates: {
      canonical: canonicalPath,
      languages: {
        "te-IN": canonicalPath,
      },
    },
  };
}

interface RawResolvedIssueRow {
  id: string;
  tracking_id: string;
  title: string;
  description: string;
  location_detail: string;
  evidence_url: string | null;
  status: "resolved";
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  district: PublicIssueDistrictRef | PublicIssueDistrictRef[] | null;
}

async function getResolvedPublicIssues(): Promise<ResolvedPublicIssue[]> {
  try {
    const db = isServiceRoleConfigured()
      ? createAdminClient()
      : createPublicClient();

    const { data, error } = await db
      .from("public_issues")
      .select(
        `
        id,
        tracking_id,
        title,
        description,
        location_detail,
        evidence_url,
        status,
        admin_note,
        created_at,
        updated_at,
        district:districts ( id, name_te, name_en, slug )
      `
      )
      .eq("status", "resolved")
      .order("updated_at", { ascending: false })
      .limit(20);

    if (error || !data) {
      return [];
    }

    return (data as unknown as RawResolvedIssueRow[]).map((row) => ({
      ...row,
      district: Array.isArray(row.district)
        ? (row.district[0] ?? null)
        : row.district,
    }));
  } catch {
    return [];
  }
}

export default async function PublicIssuesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const [districts, resolvedIssues, siteSettings] = await Promise.all([
    getActiveDistricts(),
    getResolvedPublicIssues(),
    getPublicSiteSettings().catch(() => DEFAULT_PUBLIC_SETTINGS),
  ]);

  const contactEmail = siteSettings.contactEmail || DEFAULT_CONTACT_EMAIL;
  const whatsappChannelUrl =
    siteSettings.whatsappChannelUrl || DEFAULT_WHATSAPP_CHANNEL_URL;

  return (
    <PublicIssuesPortal
      locale={locale}
      districts={districts}
      resolvedIssues={resolvedIssues}
      contactEmail={contactEmail}
      whatsappChannelUrl={whatsappChannelUrl}
    />
  );
}

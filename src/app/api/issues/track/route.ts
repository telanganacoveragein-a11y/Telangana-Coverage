import { NextResponse, type NextRequest } from "next/server";
import {
  normalizeTrackingId,
  TRACKING_ID_REGEX,
  type PublicIssueDistrictRef,
  type PublicIssueStatus,
} from "@/lib/issues/constants";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/utils/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RawTrackedIssueRow {
  tracking_id: string;
  title: string;
  location_detail: string;
  status: PublicIssueStatus;
  admin_note: string | null;
  updated_at: string;
  district: PublicIssueDistrictRef | PublicIssueDistrictRef[] | null;
}

export async function GET(request: NextRequest) {
  try {
    const clientIp = getClientIpFromHeaders(request.headers);
    const rate = checkRateLimit({
      key: `public-issue-track:${clientIp}`,
      limit: 40,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `చాలా ఎక్కువ అభ్యర్థనలు వచ్చాయి. ${rate.retryAfterSeconds} సెకన్ల తర్వాత ప్రయత్నించండి.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const rawId = request.nextUrl.searchParams.get("id") ?? "";
    const trackingId = normalizeTrackingId(rawId);

    if (!TRACKING_ID_REGEX.test(trackingId)) {
      return NextResponse.json(
        {
          error:
            "సరైన ట్రాకింగ్ ఐడీని నమోదు చేయండి (ఉదా: TC-2026-1234).",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        { error: "Tracking service is not configured." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("public_issues")
      .select(
        `
        tracking_id,
        title,
        location_detail,
        status,
        admin_note,
        updated_at,
        district:districts ( id, name_te, name_en, slug )
      `
      )
      .eq("tracking_id", trackingId)
      .maybeSingle();

    if (error) {
      console.error("[api/issues/track] Query error:", error);
      return NextResponse.json(
        { error: "ఫిర్యాదు స్థితిని తనిఖీ చేయడంలో లోపం జరిగింది." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          error: `"${trackingId}" ట్రాకింగ్ ఐడీతో ఏ ఫిర్యాదు కనుగొనబడలేదు.`,
        },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const row = data as unknown as RawTrackedIssueRow;
    const district = Array.isArray(row.district)
      ? (row.district[0] ?? null)
      : row.district;

    return NextResponse.json(
      {
        issue: {
          tracking_id: row.tracking_id,
          title: row.title,
          district,
          location_detail: row.location_detail,
          status: row.status,
          admin_note: row.admin_note,
          updated_at: row.updated_at,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[api/issues/track] Unexpected error:", err);
    return NextResponse.json(
      { error: "Unable to track issue right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

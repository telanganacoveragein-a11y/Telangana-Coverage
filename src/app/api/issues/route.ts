import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ALLOWED_CLOUDINARY_IMAGE_FORMATS,
  formatUploadError,
  getCloudinaryEnv,
  uploadMediaBufferToCloudinary,
} from "@/lib/cloudinary/server";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/utils/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_ISSUE_IMAGE_FORMATS = new Set(
  ALLOWED_CLOUDINARY_IMAGE_FORMATS.split(",")
    .map((ext) => ext.trim().toLowerCase())
    .filter((ext) => ext !== "gif")
);

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const EXTENSION_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const issueBaseSchema = z.object({
  is_anonymous: z.boolean(),
  reporter_name: z.string().trim().max(120).optional().default(""),
  reporter_phone: z.string().trim().max(25).optional().default(""),
  district_id: z.string().uuid("దయచేసి జిల్లాను ఎంచుకోండి."),
  location_detail: z
    .string()
    .trim()
    .min(2, "దయచేసి మండలం / గ్రామం / వార్డు వివరాలను నమోదు చేయండి.")
    .max(200, "స్థలం వివరాలు 200 అక్షరాలలోపు ఉండాలి."),
  title: z
    .string()
    .trim()
    .min(4, "సమస్య శీర్షిక కనీసం 4 అక్షరాలు ఉండాలి.")
    .max(200, "సమస్య శీర్షిక 200 అక్షరాలలోపు ఉండాలి."),
  description: z
    .string()
    .trim()
    .min(10, "సమస్య పూర్తి వివరాలు కనీసం 10 అక్షరాలు ఉండాలి.")
    .max(4000, "సమస్య వివరాలు 4000 అక్షరాలలోపు ఉండాలి."),
});

function normalizeIndianTenDigitPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return null;
}

function resolveValidatedImageMime(
  fileName: string,
  rawMime: string
): string | null {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (ext && !ALLOWED_ISSUE_IMAGE_FORMATS.has(ext)) {
    return null;
  }
  const normalized = rawMime.trim().toLowerCase();
  if (normalized === "image/jpg") return "image/jpeg";
  if (ALLOWED_IMAGE_MIMES.has(normalized)) return normalized;
  if (!normalized && ext in EXTENSION_TO_MIME) {
    return EXTENSION_TO_MIME[ext];
  }
  return null;
}

function matchesImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function generateTrackingId(): string {
  return `TC-2026-${randomInt(1000, 10000)}`;
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIpFromHeaders(request.headers);
    const rate = checkRateLimit({
      key: `public-issue-submit:${clientIp}`,
      limit: 10,
      windowMs: 5 * 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `చాలా ఎక్కువ అభ్యర్థనలు వచ్చాయి. దయచేసి ${rate.retryAfterSeconds} సెకన్ల తర్వాత ప్రయత్నించండి.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const contentType = (request.headers.get("content-type") ?? "").toLowerCase();

    let rawInput: Record<string, unknown> = {};
    let evidenceFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const rawAnonymous = String(formData.get("is_anonymous") ?? "");
      rawInput = {
        is_anonymous: rawAnonymous === "true" || rawAnonymous === "on",
        reporter_name: String(formData.get("reporter_name") ?? ""),
        reporter_phone: String(formData.get("reporter_phone") ?? ""),
        district_id: String(formData.get("district_id") ?? ""),
        location_detail: String(formData.get("location_detail") ?? ""),
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
      };
      const maybeFile = formData.get("evidence");
      if (maybeFile instanceof File && maybeFile.size > 0) {
        evidenceFile = maybeFile;
      }
    } else {
      const body = (await request.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;
      if (!body || typeof body !== "object") {
        return NextResponse.json(
          { error: "చెల్లని అభ్యర్థన." },
          { status: 400 }
        );
      }
      rawInput = {
        is_anonymous: Boolean(body.is_anonymous),
        reporter_name:
          typeof body.reporter_name === "string" ? body.reporter_name : "",
        reporter_phone:
          typeof body.reporter_phone === "string" ? body.reporter_phone : "",
        district_id:
          typeof body.district_id === "string" ? body.district_id : "",
        location_detail:
          typeof body.location_detail === "string" ? body.location_detail : "",
        title: typeof body.title === "string" ? body.title : "",
        description:
          typeof body.description === "string" ? body.description : "",
      };
    }

    const parsed = issueBaseSchema.safeParse(rawInput);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error:
            firstIssue?.message ||
            "దయచేసి అన్ని తప్పనిసరి వివరాలను సరిగ్గా నమోదు చేయండి.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let resolvedName: string | null = null;
    let resolvedPhone: string | null = null;

    if (!data.is_anonymous) {
      if (data.reporter_name.length < 2) {
        return NextResponse.json(
          { error: "దయచేసి మీ పూర్తి పేరును (కనీసం 2 అక్షరాలు) నమోదు చేయండి." },
          { status: 400 }
        );
      }
      const cleanPhone = normalizeIndianTenDigitPhone(data.reporter_phone);
      if (!cleanPhone) {
        return NextResponse.json(
          { error: "దయచేసి సరైన 10 అంకెల ఫోన్ నంబర్‌ను నమోదు చేయండి." },
          { status: 400 }
        );
      }
      resolvedName = data.reporter_name;
      resolvedPhone = cleanPhone;
    }

    const db = isServiceRoleConfigured()
      ? createAdminClient()
      : createPublicClient();

    // Verify district exists
    const { data: districtRow, error: districtErr } = await db
      .from("districts")
      .select("id")
      .eq("id", data.district_id)
      .maybeSingle();

    if (districtErr || !districtRow) {
      return NextResponse.json(
        { error: "ఎంచుకున్న జిల్లా చెల్లదు. దయచేసి మళ్లీ ఎంచుకోండి." },
        { status: 400 }
      );
    }

    let evidenceUrl: string | null = null;
    if (evidenceFile) {
      if (evidenceFile.size > MAX_EVIDENCE_BYTES) {
        return NextResponse.json(
          { error: "ఫోటో పరిమాణం 5 MB మించకూడదు." },
          { status: 400 }
        );
      }

      const mimeType = resolveValidatedImageMime(
        evidenceFile.name,
        evidenceFile.type
      );
      if (!mimeType) {
        return NextResponse.json(
          { error: "కేవలం JPG, PNG లేదా WEBP ఫోటోలు మాత్రమే అప్‌లోడ్ చేయండి." },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await evidenceFile.arrayBuffer());
      if (!matchesImageMagicBytes(buffer, mimeType)) {
        return NextResponse.json(
          { error: "ఫోటో ఫైల్ చెల్లుబాటు కాలేదు. దయచేసి సరైన చిత్రాన్ని ఎంచుకోండి." },
          { status: 400 }
        );
      }

      const cloudinaryEnv = getCloudinaryEnv();
      if (cloudinaryEnv.error) {
        return NextResponse.json(
          { error: "ఫోటో అప్‌లోడ్ సేవ తాత్కాలికంగా అందుబాటులో లేదు." },
          { status: 500 }
        );
      }

      const uploadRes = await uploadMediaBufferToCloudinary(buffer, {
        folder: "telangana-coverage/public-issues",
        mimeType,
      });
      evidenceUrl = uploadRes.secureUrl;
    }

    let insertedTrackingId: string | null = null;
    let lastError: string | null = null;

    for (let attempt = 0; attempt < 5; attempt++) {
      const candidateTrackingId = generateTrackingId();
      const { error: insertError } = await db.from("public_issues").insert({
        tracking_id: candidateTrackingId,
        is_anonymous: data.is_anonymous,
        reporter_name: resolvedName,
        reporter_phone: resolvedPhone,
        district_id: data.district_id,
        location_detail: data.location_detail,
        title: data.title,
        description: data.description,
        evidence_url: evidenceUrl,
        status: "pending",
      });

      if (!insertError) {
        insertedTrackingId = candidateTrackingId;
        break;
      }

      if (insertError.code === "23505") {
        continue;
      }

      lastError = insertError.message;
      break;
    }

    if (!insertedTrackingId) {
      console.error("[api/issues] Insert error:", lastError);
      return NextResponse.json(
        {
          error:
            "మీ సమస్యను నమోదు చేయడంలో సాంకేతిక లోపం జరిగింది. దయచేసి మళ్లీ ప్రయత్నించండి.",
        },
        { status: 500 }
      );
    }

    revalidatePath("/admin/issues");

    return NextResponse.json(
      { trackingId: insertedTrackingId },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[api/issues] Unexpected error:", err);
    return NextResponse.json(
      { error: formatUploadError(err) || "Server error submitting issue." },
      { status: 500 }
    );
  }
}

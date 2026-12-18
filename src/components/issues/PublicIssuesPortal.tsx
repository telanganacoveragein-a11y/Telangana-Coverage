"use client";

import {
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import {
  PUBLIC_ISSUE_STATUS_META,
  type ResolvedPublicIssue,
  type TrackedPublicIssue,
} from "@/lib/issues/constants";
import { formatIstDateTime } from "@/lib/utils/date";
import { isExternalHttpUrl } from "@/lib/utils/media";
import type { District } from "@/types/database";

interface PublicIssuesPortalProps {
  locale: Locale;
  districts: District[];
  resolvedIssues: ResolvedPublicIssue[];
}

export function PublicIssuesPortal({
  locale,
  districts,
  resolvedIssues,
}: PublicIssuesPortalProps) {
  // Submit Issue Form State
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reporterPhone, setReporterPhone] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [generatedTrackingId, setGeneratedTrackingId] = useState<string | null>(
    null
  );
  const [copiedTrackingId, setCopiedTrackingId] = useState(false);

  // Status Tracking State
  const [trackInput, setTrackInput] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedIssue, setTrackedIssue] = useState<TrackedPublicIssue | null>(
    null
  );

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setEvidenceFile(null);
      setEvidencePreview(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSubmitError("Photo size must be 5 MB or less. (ఫోటో పరిమాణం 5 MB మించకూడదు.)");
      event.target.value = "";
      return;
    }

    setSubmitError(null);
    setEvidenceFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEvidencePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function clearEvidence() {
    setEvidenceFile(null);
    setEvidencePreview(null);
  }

  async function handleCopyTrackingId(idToCopy: string) {
    try {
      await navigator.clipboard.writeText(idToCopy);
      setCopiedTrackingId(true);
      window.setTimeout(() => setCopiedTrackingId(false), 2500);
    } catch {
      setCopiedTrackingId(false);
    }
  }

  async function handleSubmitIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setGeneratedTrackingId(null);
    setCopiedTrackingId(false);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("is_anonymous", isAnonymous ? "true" : "false");
      formData.append("reporter_name", isAnonymous ? "" : reporterName.trim());
      formData.append(
        "reporter_phone",
        isAnonymous ? "" : reporterPhone.trim()
      );
      formData.append("district_id", districtId);
      formData.append("location_detail", locationDetail.trim());
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      if (evidenceFile) {
        formData.append("evidence", evidenceFile);
      }

      const response = await fetch("/api/issues", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as {
        trackingId?: string;
        error?: string;
      } | null;

      if (!response.ok || !payload?.trackingId) {
        setSubmitError(
          payload?.error ||
            "Unable to submit issue. Please try again. (సమస్యను నమోదు చేయడంలో లోపం జరిగింది.)"
        );
        return;
      }

      setGeneratedTrackingId(payload.trackingId);
      setTrackInput(payload.trackingId);
      setReporterName("");
      setReporterPhone("");
      setDistrictId("");
      setLocationDetail("");
      setTitle("");
      setDescription("");
      clearEvidence();
    } catch {
      setSubmitError(
        "Network error. Please try again. (నెట్‌వర్క్ లోపం జరిగింది.)"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleTrackSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) {
      setTrackError(
        "Please enter your Tracking ID. (దయచేసి ట్రాకింగ్ ఐడీని నమోదు చేయండి.)"
      );
      return;
    }

    setTrackError(null);
    setTrackedIssue(null);
    setIsTracking(true);

    try {
      const response = await fetch(
        `/api/issues/track?id=${encodeURIComponent(cleaned)}`,
        { cache: "no-store" }
      );
      const payload = (await response.json().catch(() => null)) as {
        issue?: TrackedPublicIssue;
        error?: string;
      } | null;

      if (!response.ok || !payload?.issue) {
        setTrackError(
          payload?.error ||
            "No issue found for this Tracking ID. (ఈ ట్రాకింగ్ ఐడీతో వివరాలు కనుగొనబడలేదు.)"
        );
        return;
      }

      setTrackedIssue(payload.issue);
    } catch {
      setTrackError(
        "Unable to check status right now. (స్థితిని తనిఖీ చేయడంలో లోపం జరిగింది.)"
      );
    } finally {
      setIsTracking(false);
    }
  }

  return (
    <div
      lang="te"
      className="mx-auto w-full max-w-[1320px] space-y-6 px-4 py-6 sm:px-6 lg:px-8"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-b-4 border-[#D71920] bg-[#101010] px-5 py-4 text-white shadow-sm">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            Telangana Coverage - Public Issues Portal (తెలంగాణ కవరేజ్ - ప్రజా
            సమస్యల వేదిక)
          </h1>
          <p className="mt-1 text-xs text-zinc-300 sm:text-sm">
            Report civic &amp; local issues in your area — our editorial desk
            reviews and highlights them. (మీ ప్రాంతంలోని ప్రజా సమస్యలను మా
            దృష్టికి తీసుకురండి.)
          </p>
        </div>

        <Link
          href={`/${locale}`}
          className="inline-flex shrink-0 items-center rounded bg-[#D71920] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#b91c1c] sm:text-sm"
        >
          Go to Home Page (హోమ్ పేజీకి వెళ్ళండి)
        </Link>
      </div>

      {/* Main 2-Column Grid: Card 1 (Submit) + Card 2 (Status Tracking) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Card 1 — Submit Issue Form */}
        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
          <h2 className="border-b-2 border-[#D71920] pb-2.5 text-lg font-extrabold text-[#101010] sm:text-xl">
            ✍️ Submit Your Issue (మీ సమస్యను నమోదు చేయండి)
          </h2>

          {/* Privacy Callout */}
          <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium leading-relaxed text-emerald-950 sm:text-sm">
            🔒 Don&apos;t worry — your details are safe. Your name and phone
            number are kept confidential, or you can submit anonymously. (భయం
            వద్దు — మీ వివరాలు సురక్షితం. మీ పేరు లేదా ఫోన్ నంబర్ బహిర్గతం
            చేయబడవు. కావాలంటే పూర్తిగా అనామకంగా ఫిర్యాదు నమోదు చేయవచ్చు.)
          </div>

          {/* Success Tracking ID Card */}
          {generatedTrackingId && (
            <div
              role="status"
              className="mt-4 rounded-lg border-2 border-emerald-500 bg-emerald-50 p-4 text-emerald-950"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-sm font-bold">
                    Issue submitted successfully! (మీ సమస్య విజయవంతంగా నమోదు
                    చేయబడింది!)
                  </p>
                  <p className="text-xs font-semibold text-emerald-900">
                    Tracking ID (ట్రాకింగ్ ఐడీ):
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded bg-[#101010] px-3.5 py-1.5 font-mono text-base font-extrabold tracking-wider text-[#facc15]">
                      {generatedTrackingId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyTrackingId(generatedTrackingId)}
                      className="inline-flex items-center gap-1.5 rounded border border-emerald-600 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100"
                    >
                      {copiedTrackingId ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied! (కాపీ అయింది!)</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy (కాపీ చేయండి)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mt-4 rounded border border-[#D71920]/40 bg-[#D71920]/10 px-4 py-3 text-sm font-semibold text-[#D71920]"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmitIssue} className="mt-5 space-y-4">
            {/* Anonymous Checkbox */}
            <label className="flex cursor-pointer items-start gap-2.5 rounded-md border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-semibold text-[#101010] sm:text-sm">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#D71920]"
              />
              <span>
                🔒 Keep my name and phone number confidential (నా పేరు, ఫోన్
                నంబర్ గోప్యంగా ఉంచండి - పేరు, నంబర్ రాయనవసరం లేదు)
              </span>
            </label>

            {!isAnonymous && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="issue-reporter-name"
                    className="block text-sm font-bold text-[#101010]"
                  >
                    Full Name (మీ పూర్తి పేరు) *
                  </label>
                  <input
                    id="issue-reporter-name"
                    type="text"
                    required={!isAnonymous}
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Enter your name (మీ పేరు నమోదు చేయండి)"
                    className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-sm text-[#101010] focus:border-[#D71920] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="issue-reporter-phone"
                    className="block text-sm font-bold text-[#101010]"
                  >
                    Phone Number / WhatsApp (ఫోన్ నంబర్) *
                  </label>
                  <input
                    id="issue-reporter-phone"
                    type="tel"
                    required={!isAnonymous}
                    value={reporterPhone}
                    onChange={(e) => setReporterPhone(e.target.value)}
                    placeholder="10-digit mobile number (10 అంకెల మొబైల్ నంబర్)"
                    className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-sm text-[#101010] focus:border-[#D71920] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="issue-district"
                  className="block text-sm font-bold text-[#101010]"
                >
                  Select District (జిల్లా ఎంచుకోండి) *
                </label>
                <select
                  id="issue-district"
                  required
                  value={districtId}
                  onChange={(e) => setDistrictId(e.target.value)}
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-[#101010] focus:border-[#D71920] focus:outline-none"
                >
                  <option value="">
                    -- Select District (జిల్లాను ఎంచుకోండి) --
                  </option>
                  {districts.map((dist) => (
                    <option key={dist.id} value={dist.id}>
                      {dist.name_en} ({dist.name_te})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="issue-location"
                  className="block text-sm font-bold text-[#101010]"
                >
                  Mandal / Village / Ward (మండలం / గ్రామం / వార్డు) *
                </label>
                <input
                  id="issue-location"
                  type="text"
                  required
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="e.g., Amberpet, Ward 12 (ఉదా: అంబర్‌పేట్, వార్డు 12)"
                  className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-sm text-[#101010] focus:border-[#D71920] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="issue-title"
                className="block text-sm font-bold text-[#101010]"
              >
                Issue Title (సమస్య శీర్షిక - క్లుప్తంగా) *
              </label>
              <input
                id="issue-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., No drinking water for 4 days (ఉదా: గత నాలుగు రోజులుగా తాగునీటి సరఫరా లేదు)"
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-sm text-[#101010] focus:border-[#D71920] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="issue-description"
                className="block text-sm font-bold text-[#101010]"
              >
                Full Issue Details (సమస్య పూర్తి వివరాలు) *
              </label>
              <textarea
                id="issue-description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue, since when it started, and who is affected (సమస్య ఎప్పటి నుండి ఉంది, స్థానికులు ఎదుర్కొంటున్న ఇబ్బందులను వివరంగా రాయండి...)"
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 text-sm text-[#101010] focus:border-[#D71920] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="issue-evidence"
                className="block text-sm font-bold text-[#101010]"
              >
                Upload Photo — Optional, JPG/PNG/WEBP (ఫోటో అప్‌లోడ్ చేయండి -
                ఐచ్ఛికం)
              </label>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-bold text-[#101010] transition-colors hover:border-[#D71920] hover:text-[#D71920]">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {evidenceFile
                      ? evidenceFile.name
                      : "Choose Photo (ఫోటో ఎంచుకోండి - Max 5MB)"}
                  </span>
                  <input
                    id="issue-evidence"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {evidenceFile && (
                  <button
                    type="button"
                    onClick={clearEvidence}
                    className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-[#D71920] hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove (తొలగించు)</span>
                  </button>
                )}
              </div>

              {evidencePreview && (
                <div className="mt-2.5">
                  <Image
                    src={evidencePreview}
                    alt="Uploaded evidence preview"
                    width={320}
                    height={160}
                    unoptimized
                    className="max-h-40 w-auto rounded border border-zinc-200 object-contain"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting || undefined}
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-[#D71920] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {isSubmitting
                  ? "Submitting... (పంపిస్తున్నాము...)"
                  : "📢 Send Issue to Telangana Coverage (సమస్యను తెలంగాణ కవరేజ్‌కు పంపండి)"}
              </span>
            </button>
          </form>
        </section>

        {/* Card 2 — Status Tracking */}
        <section className="space-y-4 lg:col-span-5">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="border-b-2 border-[#101010] pb-2.5 text-lg font-extrabold text-[#101010] sm:text-xl">
              🔍 Track Your Issue (మీ ఫిర్యాదు స్థితిని తెలుసుకోండి)
            </h2>

            <form onSubmit={handleTrackSubmit} className="mt-4 space-y-3">
              <label htmlFor="track-id-input" className="sr-only">
                Tracking ID (ట్రాకింగ్ ఐడీ)
              </label>
              <input
                id="track-id-input"
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Enter your Tracking ID, e.g. TC-2026-1234 (మీ ట్రాకింగ్ ఐడీ ఎంటర్ చేయండి)"
                className="w-full rounded border border-zinc-300 px-3 py-2.5 text-sm text-[#101010] placeholder:text-zinc-500 focus:border-[#D71920] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isTracking}
                className="inline-flex w-full items-center justify-center gap-2 rounded bg-[#101010] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#D71920] disabled:opacity-60"
              >
                {isTracking ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Search className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Check Status (స్థితి తనిఖీ చేయండి)</span>
              </button>
            </form>

            {trackError && (
              <p
                role="alert"
                className="mt-4 rounded border border-[#D71920]/40 bg-[#D71920]/10 px-3.5 py-2.5 text-xs font-semibold text-[#D71920] sm:text-sm"
              >
                {trackError}
              </p>
            )}

            {trackedIssue && (
              <div className="mt-4 space-y-3 rounded-md border border-zinc-200 bg-zinc-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#101010]">
                    {trackedIssue.tracking_id}
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                      PUBLIC_ISSUE_STATUS_META[trackedIssue.status]?.badgeClass ??
                      "bg-zinc-200 text-zinc-800"
                    }`}
                  >
                    {PUBLIC_ISSUE_STATUS_META[trackedIssue.status]
                      ? `${PUBLIC_ISSUE_STATUS_META[trackedIssue.status].labelEn} (${PUBLIC_ISSUE_STATUS_META[trackedIssue.status].labelTe})`
                      : trackedIssue.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#101010] sm:text-base">
                  {trackedIssue.title}
                </h3>

                <p className="text-xs text-zinc-600">
                  {trackedIssue.district
                    ? `${trackedIssue.district.name_en} (${trackedIssue.district.name_te}) • `
                    : ""}
                  {trackedIssue.location_detail}
                </p>

                {trackedIssue.admin_note && (
                  <div className="rounded border border-zinc-200 bg-white p-3 text-xs leading-relaxed text-[#101010]">
                    <p className="font-bold text-[#D71920]">
                      Editorial Update (ఎడిటోరియల్ అప్‌డేట్):
                    </p>
                    <p className="mt-1">{trackedIssue.admin_note}</p>
                  </div>
                )}

                <p className="text-[11px] text-zinc-500">
                  Last Updated (చివరి అప్‌డేట్):{" "}
                  {formatIstDateTime(trackedIssue.updated_at, "en")}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Card 3 — Resolved Issues */}
      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="border-b-2 border-emerald-600 pb-2.5 text-lg font-extrabold text-[#101010] sm:text-xl">
          ✅ Resolved Issues List (పరిష్కారమైన సమస్యల జాబితా)
        </h2>

        {resolvedIssues.length === 0 ? (
          <p className="py-6 text-center text-sm font-medium text-zinc-600">
            No resolved issues yet. (ప్రస్తుతం పరిష్కారమైన సమస్యల జాబితాలో
            ఫిర్యాదులు ఏవీ లేవు.)
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {resolvedIssues.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-md border border-zinc-200 bg-zinc-50 p-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-zinc-600">
                      {item.tracking_id}
                    </span>
                    <span className="rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                      {PUBLIC_ISSUE_STATUS_META.resolved.labelEn} (
                      {PUBLIC_ISSUE_STATUS_META.resolved.labelTe})
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#101010]">
                    {item.title}
                  </h3>

                  <p className="text-xs font-semibold text-[#D71920]">
                    {item.district
                      ? `${item.district.name_en} (${item.district.name_te}) • `
                      : ""}
                    {item.location_detail}
                  </p>

                  <p className="line-clamp-3 text-xs leading-relaxed text-zinc-700 sm:text-sm">
                    {item.description}
                  </p>

                  {item.admin_note && (
                    <div className="rounded border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-950">
                      <span className="font-bold">
                        Resolution Note (పరిష్కార వివరాలు):{" "}
                      </span>
                      {item.admin_note}
                    </div>
                  )}

                  {item.evidence_url && (
                    <div className="relative h-40 w-full overflow-hidden rounded border border-zinc-200 bg-white">
                      <Image
                        src={item.evidence_url}
                        alt={item.title}
                        fill
                        unoptimized={isExternalHttpUrl(item.evidence_url)}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-zinc-500">
                  Resolved on (పరిష్కరించబడిన తేదీ):{" "}
                  {formatIstDateTime(item.updated_at, "en")}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

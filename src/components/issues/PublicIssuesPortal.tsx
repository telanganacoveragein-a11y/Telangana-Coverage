"use client";

import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Info,
  Loader2,
  Mail,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  SquarePen,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_WHATSAPP_CHANNEL_URL,
} from "@/lib/constants/social";
import {
  PUBLIC_ISSUE_STATUS_META,
  type ResolvedPublicIssue,
  type TrackedPublicIssue,
} from "@/lib/issues/constants";
import { cn } from "@/lib/utils/cn";
import { formatIstDateTime } from "@/lib/utils/date";
import { isExternalHttpUrl } from "@/lib/utils/media";
import type { District } from "@/types/database";

interface PublicIssuesPortalProps {
  locale: Locale;
  districts: District[];
  resolvedIssues: ResolvedPublicIssue[];
  contactEmail?: string;
  whatsappChannelUrl?: string;
}

const COPY = {
  te: {
    home: "హోమ్ పేజీ",
    pageTitle: "ప్రజా సమస్యల వేదిక",
    subtitle:
      "మీ ప్రాంతంలోని స్థానిక, పౌర సమస్యలను మా న్యూస్ డెస్క్ దృష్టికి తీసుకురండి.",
    formHeader: "సమస్య నమోదు చేయండి",
    notice:
      "మీ వివరాలు పూర్తిగా గోప్యంగా ఉంటాయి. అవసరమైతే అజ్ఞాతంగా కూడా పంపవచ్చు.",
    anonymousLabel: "నా పేరు, ఫోన్ నంబర్ గోప్యంగా ఉంచండి",
    fullName: "పూర్తి పేరు",
    fullNamePlaceholder: "మీ పూర్తి పేరు నమోదు చేయండి",
    phone: "ఫోన్ / వాట్సాప్ నంబర్",
    phonePlaceholder: "10 అంకెల మొబైల్ నంబర్",
    district: "జిల్లా",
    selectDistrict: "జిల్లాను ఎంచుకోండి",
    location: "మండలం / గ్రామం / వార్డు",
    locationPlaceholder: "ఉదా: అంబర్‌పేట్, వార్డు 12",
    issueTitle: "సమస్య శీర్షిక",
    issueTitlePlaceholder: "ఉదా: 4 రోజులుగా తాగునీరు రావడం లేదు",
    issueDetails: "సమస్య పూర్తి వివరాలు",
    issueDetailsPlaceholder:
      "సమస్య ఎప్పుడు మొదలైంది, ఎంతమంది ప్రభావితమయ్యారు అనే వివరాలు రాయండి...",
    uploadPhoto: "ఫోటో జత చేయండి (ఐచ్ఛికం — JPG, PNG, WEBP, గరిష్టం 5MB)",
    choosePhoto: "ఫోటోను ఎంచుకోండి",
    uploadHint: "JPG, PNG లేదా WEBP ఫార్మాట్ — గరిష్టం 5MB",
    removePhoto: "తొలగించు",
    submitButton: "సమస్యను పంపండి",
    submitting: "పంపుతున్నాము...",
    successTitle:
      "మీ సమస్య విజయవంతంగా నమోదు చేయబడింది. స్థితిని తెలుసుకోవడానికి ఈ ట్రాకింగ్ ఐడీని భద్రపరచండి:",
    trackingIdLabel: "ట్రాకింగ్ ఐడీ",
    copy: "కాపీ",
    copied: "కాపీ అయింది",
    photoTooLarge: "ఫోటో పరిమాణం 5MB లేదా అంతకంటే తక్కువ ఉండాలి.",
    submitErrorFallback: "సమస్యను పంపడం వీలుకాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.",
    networkError: "నెట్‌వర్క్ లోపం. దయచేసి మళ్లీ ప్రయత్నించండి.",
    trackHeader: "సమస్య స్థితిని తెలుసుకోండి",
    trackPlaceholder: "ట్రాకింగ్ ఐడీ నమోదు చేయండి (TC-2026-1234)",
    trackButton: "స్థితి చూడండి",
    trackEmptyError: "దయచేసి మీ ట్రాకింగ్ ఐడీని నమోదు చేయండి.",
    trackNotFound: "ఈ ట్రాకింగ్ ఐడీతో సమస్య కనిపించలేదు.",
    trackNetworkError: "ప్రస్తుతం స్థితిని తనిఖీ చేయడం వీలుకాలేదు.",
    editorialUpdate: "న్యూస్ డెస్క్ అప్‌డేట్:",
    lastUpdated: "చివరి అప్‌డేట్:",
    tipsHeader: "సూచనలు",
    tips: [
      "స్పష్టమైన, ఎడిట్ చేయని అసలు ఫోటోను జత చేయండి.",
      "ఖచ్చితమైన మండలం / గ్రామం / వార్డు మరియు సమీప గుర్తును పేర్కొనండి.",
      "సమస్య ఎప్పుడు ప్రారంభమైంది, ఎంతమంది ప్రభావితమయ్యారో రాయండి.",
    ],
    deskHeader: "వాట్సాప్ న్యూస్ డెస్క్",
    deskText:
      "వీడియోలు లేదా అదనపు సమాచారాన్ని మా వాట్సాప్ ఛానల్ లేదా ఈమెయిల్ ద్వారా కూడా పంపవచ్చు.",
    whatsappCta: "వాట్సాప్ ఛానల్‌లో చేరండి",
    resolvedHeader: "పరిష్కరించిన సమస్యలు",
    emptyResolved:
      "ప్రస్తుతానికి ప్రచురించిన పరిష్కార కథనాలు లేవు. త్వరలో అప్‌డేట్ చేస్తాము.",
    localNewsLink: "స్థానిక వార్తలు చూడండి",
    resolutionNote: "పరిష్కార గమనిక:",
    resolvedOn: "పరిష్కరించిన తేదీ:",
  },
  en: {
    home: "Home",
    pageTitle: "Public Issues Desk",
    subtitle:
      "Report civic and local issues in your area directly to our editorial desk.",
    formHeader: "Submit an Issue",
    notice:
      "Your contact details stay strictly confidential. You can also submit anonymously.",
    anonymousLabel: "Keep my name and phone number confidential",
    fullName: "Full Name",
    fullNamePlaceholder: "Enter your full name",
    phone: "Phone / WhatsApp",
    phonePlaceholder: "10-digit mobile number",
    district: "District",
    selectDistrict: "Select District",
    location: "Mandal / Village / Ward",
    locationPlaceholder: "e.g., Amberpet, Ward 12",
    issueTitle: "Issue Title",
    issueTitlePlaceholder: "e.g., No drinking water for 4 days",
    issueDetails: "Issue Details",
    issueDetailsPlaceholder:
      "Describe the issue, when it started, and who is affected...",
    uploadPhoto: "Attach Photo (Optional — JPG, PNG, WEBP, max 5MB)",
    choosePhoto: "Choose Photo",
    uploadHint: "JPG, PNG, or WEBP format — maximum 5MB",
    removePhoto: "Remove",
    submitButton: "Submit Issue",
    submitting: "Submitting...",
    successTitle:
      "Issue submitted successfully. Save your Tracking ID to check status updates:",
    trackingIdLabel: "Tracking ID",
    copy: "Copy",
    copied: "Copied",
    photoTooLarge: "Photo size must be 5 MB or less.",
    submitErrorFallback: "Unable to submit issue. Please try again.",
    networkError: "Network error. Please try again.",
    trackHeader: "Track Issue Status",
    trackPlaceholder: "Enter Tracking ID (TC-2026-1234)",
    trackButton: "Check Status",
    trackEmptyError: "Please enter your Tracking ID.",
    trackNotFound: "No issue found for this Tracking ID.",
    trackNetworkError: "Unable to check status right now.",
    editorialUpdate: "Editorial Update:",
    lastUpdated: "Last Updated:",
    tipsHeader: "Reporting Tips",
    tips: [
      "Attach a clear, unedited photo showing the actual issue.",
      "Include the exact mandal, village, or ward with a nearby landmark.",
      "Mention approximately when it started and how many people are affected.",
    ],
    deskHeader: "Direct News Desk",
    deskText:
      "You can also reach our editorial desk with videos or supporting tips on WhatsApp or email.",
    whatsappCta: "Join WhatsApp Channel",
    resolvedHeader: "Resolved Issues",
    emptyResolved:
      "No published resolved reports yet. Updates will appear here soon.",
    localNewsLink: "Browse Local News",
    resolutionNote: "Resolution Note:",
    resolvedOn: "Resolved on:",
  },
} as const;

const INPUT_CLASS =
  "mt-1.5 w-full rounded-sm border border-[#CBD5E1] bg-white px-3 py-2.5 text-[15px] text-[#1E293B] placeholder:text-[#64748B] transition-colors focus:border-[#0B2D64] focus:outline-none focus:ring-1 focus:ring-[#0B2D64] sm:text-[16px]";

const LABEL_CLASS =
  "block text-[14.5px] font-bold text-[#0B2D64] sm:text-[15px]";

export function PublicIssuesPortal({
  locale,
  districts,
  resolvedIssues,
  contactEmail = DEFAULT_CONTACT_EMAIL,
  whatsappChannelUrl = DEFAULT_WHATSAPP_CHANNEL_URL,
}: PublicIssuesPortalProps) {
  const isTe = locale === "te";
  const t = isTe ? COPY.te : COPY.en;
  const bodyLangClass = isTe ? "font-telugu" : "";
  const headingLangClass = isTe ? "font-telugu font-telugu-heading" : "";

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
      setSubmitError(t.photoTooLarge);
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
        setSubmitError(payload?.error || t.submitErrorFallback);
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
      setSubmitError(t.networkError);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleTrackSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) {
      setTrackError(t.trackEmptyError);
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
        setTrackError(payload?.error || t.trackNotFound);
        return;
      }

      setTrackedIssue(payload.issue);
    } catch {
      setTrackError(t.trackNetworkError);
    } finally {
      setIsTracking(false);
    }
  }

  return (
    <div
      lang={locale}
      className={cn(
        "mx-auto w-full max-w-[72rem] space-y-6 px-3 py-6 sm:px-4",
        bodyLangClass
      )}
    >
      {/* Breadcrumb + Sharp Editorial Page Header Strip */}
      <div className="space-y-3 border-b border-[#E2E8F0] pb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[#475569]"
        >
          <Link
            href={`/${locale}`}
            className="font-semibold text-[#0B2D64] transition-colors hover:text-[#D71920] hover:underline"
          >
            {t.home}
          </Link>
          <span aria-hidden="true" className="text-[#94A3B8]">
            /
          </span>
          <span className="font-semibold text-[#D71920]">{t.pageTitle}</span>
        </nav>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="border-l-4 border-[#D71920] pl-3">
            <h1
              className={cn(
                "text-[22px] font-bold leading-[1.35] text-[#0B2D64] sm:text-[26px]",
                headingLangClass
              )}
            >
              {t.pageTitle}
            </h1>
            <p className="mt-1 text-[15.5px] leading-relaxed text-[#475569] sm:text-[16px]">
              {t.subtitle}
            </p>
          </div>

          <Link
            href={`/${locale}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-sm border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#D71920] hover:text-[#D71920] sm:self-auto sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.home}</span>
          </Link>
        </div>
      </div>

      {/* Main 2-Column Newsroom Grid: Form (8 cols) + Tracker & Utility Sidebar (4 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Submit an Issue Card */}
        <section className="min-w-0 overflow-hidden rounded-sm border border-[#E2E8F0] bg-white lg:col-span-8">
          <div className="flex items-center gap-2 bg-[#D71920] px-4 py-2.5 text-white">
            <SquarePen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h2
              className={cn(
                "text-[15px] font-bold tracking-wide text-white sm:text-[16px]",
                headingLangClass
              )}
            >
              {t.formHeader}
            </h2>
          </div>

          <div className="p-4 sm:p-6">
            {/* Confidentiality News-Desk Notice Strip */}
            <div className="flex items-start gap-2.5 border-l-4 border-[#0B2D64] bg-[#F8FAFC] px-3.5 py-2.5 text-[14.5px] leading-relaxed text-[#1E293B] sm:text-[15px]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0B2D64]"
                aria-hidden="true"
              />
              <p>{t.notice}</p>
            </div>

            {/* Success Tracking ID Banner */}
            {generatedTrackingId && (
              <div
                role="status"
                className="mt-4 rounded-sm border border-emerald-500 bg-emerald-50 p-4 text-emerald-950"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-sm font-bold">{t.successTitle}</p>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-900">
                      {t.trackingIdLabel}:
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-sm bg-[#0B2D64] px-3.5 py-1.5 font-mono text-base font-bold tracking-wider text-[#FFD43B]">
                        {generatedTrackingId}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyTrackingId(generatedTrackingId)}
                        className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-600 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100"
                      >
                        {copiedTrackingId ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.copy}</span>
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
                className="mt-4 rounded-sm border border-[#D71920]/40 bg-[#D71920]/10 px-4 py-3 text-sm font-semibold text-[#D71920]"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmitIssue} className="mt-5 space-y-4">
              {/* Confidential Checkbox Row */}
              <label className="flex cursor-pointer items-center gap-2.5 rounded-sm border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-[14.5px] font-bold text-[#0B2D64] sm:text-[15px]">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-[#0B2D64]"
                />
                <span>{t.anonymousLabel}</span>
              </label>

              {!isAnonymous && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="issue-reporter-name"
                      className={LABEL_CLASS}
                    >
                      {t.fullName}{" "}
                      <span className="text-[#D71920]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="issue-reporter-name"
                      type="text"
                      required={!isAnonymous}
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="issue-reporter-phone"
                      className={LABEL_CLASS}
                    >
                      {t.phone}{" "}
                      <span className="text-[#D71920]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="issue-reporter-phone"
                      type="tel"
                      required={!isAnonymous}
                      value={reporterPhone}
                      onChange={(e) => setReporterPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="issue-district" className={LABEL_CLASS}>
                    {t.district}{" "}
                    <span className="text-[#D71920]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id="issue-district"
                    required
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">{t.selectDistrict}</option>
                    {districts.map((dist) => (
                      <option key={dist.id} value={dist.id}>
                        {isTe ? dist.name_te : dist.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="issue-location" className={LABEL_CLASS}>
                    {t.location}{" "}
                    <span className="text-[#D71920]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="issue-location"
                    type="text"
                    required
                    value={locationDetail}
                    onChange={(e) => setLocationDetail(e.target.value)}
                    placeholder={t.locationPlaceholder}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="issue-title" className={LABEL_CLASS}>
                  {t.issueTitle}{" "}
                  <span className="text-[#D71920]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="issue-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.issueTitlePlaceholder}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="issue-description" className={LABEL_CLASS}>
                  {t.issueDetails}{" "}
                  <span className="text-[#D71920]" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id="issue-description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.issueDetailsPlaceholder}
                  className={INPUT_CLASS}
                />
              </div>

              {/* Clean Dropzone Photo Upload Bar */}
              <div>
                <label htmlFor="issue-evidence" className={LABEL_CLASS}>
                  {t.uploadPhoto}
                </label>
                <label
                  htmlFor="issue-evidence"
                  className="mt-1.5 flex cursor-pointer items-center gap-3 rounded-sm border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 transition-colors hover:border-[#0B2D64]"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#E2E8F0] bg-white text-[#0B2D64]">
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-bold text-[#0B2D64] sm:text-[15px]">
                      {evidenceFile ? evidenceFile.name : t.choosePhoto}
                    </p>
                    <p className="text-xs text-[#475569]">{t.uploadHint}</p>
                  </div>
                  <input
                    id="issue-evidence"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {evidencePreview && (
                  <div className="mt-3 inline-flex items-start gap-2 rounded-sm border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                    <Image
                      src={evidencePreview}
                      alt={t.choosePhoto}
                      width={240}
                      height={135}
                      unoptimized
                      className="max-h-32 w-auto rounded-sm border border-[#E2E8F0] object-contain"
                    />
                    <button
                      type="button"
                      onClick={clearEvidence}
                      aria-label={t.removePhoto}
                      title={t.removePhoto}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-[#D71920]/30 bg-white text-[#D71920] transition-colors hover:bg-[#D71920] hover:text-white"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting || undefined}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#D71920] px-6 py-3 text-[15.5px] font-bold text-white transition-colors hover:bg-[#B01218] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-[16px]"
                >
                  {isSubmitting ? (
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isSubmitting ? t.submitting : t.submitButton}</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Right Sidebar: Status Tracker + Reporting Tips + Direct News Desk */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          {/* Track Issue Status Card */}
          <section className="overflow-hidden rounded-sm border border-[#E2E8F0] bg-white">
            <div className="flex items-center gap-2 bg-[#0B2D64] px-4 py-2.5 text-white">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h2
                className={cn(
                  "text-[15px] font-bold tracking-wide text-white sm:text-[16px]",
                  headingLangClass
                )}
              >
                {t.trackHeader}
              </h2>
            </div>

            <div className="p-4">
              <form onSubmit={handleTrackSubmit} className="space-y-3">
                <label htmlFor="track-id-input" className="sr-only">
                  {t.trackingIdLabel}
                </label>
                <input
                  id="track-id-input"
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder={t.trackPlaceholder}
                  className="w-full rounded-sm border border-[#CBD5E1] bg-white px-3 py-2.5 text-[15px] text-[#1E293B] placeholder:text-[#64748B] transition-colors focus:border-[#0B2D64] focus:outline-none focus:ring-1 focus:ring-[#0B2D64]"
                />
                <button
                  type="submit"
                  disabled={isTracking}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B2D64] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#07214A] disabled:opacity-60"
                >
                  {isTracking ? (
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{t.trackButton}</span>
                </button>
              </form>

              {trackError && (
                <p
                  role="alert"
                  className="mt-3 rounded-sm border border-[#D71920]/40 bg-[#D71920]/10 px-3 py-2 text-xs font-semibold text-[#D71920] sm:text-sm"
                >
                  {trackError}
                </p>
              )}

              {trackedIssue && (
                <div className="mt-4 space-y-2.5 rounded-sm border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0B2D64]">
                      {trackedIssue.tracking_id}
                    </span>
                    <span
                      className={cn(
                        "rounded-sm px-2.5 py-0.5 text-xs font-bold",
                        PUBLIC_ISSUE_STATUS_META[trackedIssue.status]
                          ?.badgeClass ?? "bg-[#F1F5F9] text-[#475569]"
                      )}
                    >
                      {isTe
                        ? (PUBLIC_ISSUE_STATUS_META[trackedIssue.status]
                            ?.labelTe ?? trackedIssue.status)
                        : (PUBLIC_ISSUE_STATUS_META[trackedIssue.status]
                            ?.labelEn ?? trackedIssue.status)}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#0B2D64] sm:text-base">
                    {trackedIssue.title}
                  </h3>

                  <p className="text-xs text-[#475569]">
                    {trackedIssue.district
                      ? `${isTe ? trackedIssue.district.name_te : trackedIssue.district.name_en} • `
                      : ""}
                    {trackedIssue.location_detail}
                  </p>

                  {trackedIssue.admin_note && (
                    <div className="rounded-sm border border-[#E2E8F0] bg-white p-2.5 text-xs leading-relaxed text-[#1E293B]">
                      <p className="font-bold text-[#D71920]">
                        {t.editorialUpdate}
                      </p>
                      <p className="mt-1">{trackedIssue.admin_note}</p>
                    </div>
                  )}

                  <p className="text-[11px] text-[#475569]">
                    {t.lastUpdated}{" "}
                    {formatIstDateTime(trackedIssue.updated_at, "en")}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Compact Reporting Tips Box */}
          <section className="overflow-hidden rounded-sm border border-[#E2E8F0] bg-white">
            <div className="flex items-center gap-2 bg-[#0B2D64] px-4 py-2 text-white">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h2
                className={cn(
                  "text-sm font-bold tracking-wide text-white",
                  headingLangClass
                )}
              >
                {t.tipsHeader}
              </h2>
            </div>

            <ul className="space-y-2.5 p-4 text-[14px] leading-relaxed text-[#1E293B]">
              {t.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D71920]"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Compact Direct News Desk Box */}
          <section className="overflow-hidden rounded-sm border border-[#E2E8F0] bg-white p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
              <MessageCircle
                className="h-4 w-4 shrink-0 text-[#16A34A]"
                aria-hidden="true"
              />
              <h2
                className={cn(
                  "text-sm font-bold text-[#0B2D64]",
                  headingLangClass
                )}
              >
                {t.deskHeader}
              </h2>
            </div>

            <p className="text-[14px] leading-relaxed text-[#475569]">
              {t.deskText}
            </p>

            <a
              href={whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#16A34A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#15803D] sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.whatsappCta}</span>
            </a>

            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-2 rounded-sm border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0B2D64] transition-colors hover:border-[#0B2D64] hover:text-[#D71920]"
            >
              <Mail
                className="h-3.5 w-3.5 shrink-0 text-[#D71920]"
                aria-hidden="true"
              />
              <span className="truncate">{contactEmail}</span>
            </a>
          </section>
        </aside>
      </div>

      {/* Full-Width Resolved Issues Card */}
      <section className="overflow-hidden rounded-sm border border-[#E2E8F0] bg-white">
        <div className="flex items-center gap-2 bg-[#0B2D64] px-4 py-2.5 text-white">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h2
            className={cn(
              "text-[15px] font-bold tracking-wide text-white sm:text-[16px]",
              headingLangClass
            )}
          >
            {t.resolvedHeader}
          </h2>
        </div>

        {resolvedIssues.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center text-[#475569]">
            <CheckCircle2
              className="h-6 w-6 text-[#94A3B8]"
              aria-hidden="true"
            />
            <p className="text-[15px] font-medium">{t.emptyResolved}</p>
            <Link
              href={`/${locale}/categories/local-news`}
              className="mt-1 text-xs font-bold text-[#D71920] hover:underline sm:text-sm"
            >
              {t.localNewsLink}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2">
            {resolvedIssues.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-sm border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#475569]">
                      {item.tracking_id}
                    </span>
                    <span className="rounded-sm border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                      {isTe
                        ? PUBLIC_ISSUE_STATUS_META.resolved.labelTe
                        : PUBLIC_ISSUE_STATUS_META.resolved.labelEn}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0B2D64]">
                    {item.title}
                  </h3>

                  <p className="text-xs font-semibold text-[#D71920]">
                    {item.district
                      ? `${isTe ? item.district.name_te : item.district.name_en} • `
                      : ""}
                    {item.location_detail}
                  </p>

                  <p className="line-clamp-3 text-xs leading-relaxed text-[#1E293B] sm:text-sm">
                    {item.description}
                  </p>

                  {item.admin_note && (
                    <div className="rounded-sm border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-950">
                      <span className="font-bold">{t.resolutionNote} </span>
                      {item.admin_note}
                    </div>
                  )}

                  {item.evidence_url && (
                    <div className="relative h-40 w-full overflow-hidden rounded-sm border border-[#E2E8F0] bg-white">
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

                <p className="text-[11px] text-[#475569]">
                  {t.resolvedOn} {formatIstDateTime(item.updated_at, "en")}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

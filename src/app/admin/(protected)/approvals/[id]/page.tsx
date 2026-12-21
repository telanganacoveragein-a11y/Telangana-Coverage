import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApprovalReviewPanel } from "@/components/admin/ApprovalReviewPanel";
import { ArticleBodyRenderer } from "@/components/news/ArticleBodyRenderer";
import { getAdminApprovalDetail } from "@/lib/admin/queries";
import { requireOwner } from "@/lib/auth/guards";
import { STATUS_BADGE_STYLES } from "@/lib/reporter/queries";
import { cn } from "@/lib/utils/cn";
import { formatIstDateTime } from "@/lib/utils/date";
import { getYouTubeEmbedUrl } from "@/lib/utils/youtube";

export default async function AdminApprovalReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  const { id } = await params;

  const detail = await getAdminApprovalDetail(id);
  if (!detail) {
    notFound();
  }

  const badge = STATUS_BADGE_STYLES[detail.status];
  const youtubeEmbedUrl = getYouTubeEmbedUrl(detail.youtubeVideoId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div>
          <Link
            href="/admin/approvals"
            className="text-xs font-bold text-[#D71920] hover:underline"
          >
            ← Back to Approval Queue
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3 border-l-4 border-[#D71920] pl-3">
            <h1 className="text-xl font-extrabold uppercase tracking-wide text-[#0B2D64] sm:text-2xl">
              Editorial Review
            </h1>
            <span
              className={cn(
                "rounded px-2.5 py-0.5 text-xs font-bold",
                badge.className
              )}
            >
              {badge.label}
            </span>
          </div>
        </div>

        <div className="text-right text-xs text-[#475569]">
          <p className="font-bold text-[#0B2D64]">
            {detail.categoryName}
            {detail.districtName ? ` • ${detail.districtName}` : ""}
          </p>
          {detail.submittedAt && (
            <p className="tabular-nums">
              Submitted: {formatIstDateTime(detail.submittedAt, "en")}
            </p>
          )}
        </div>
      </div>

      {/* Reporter Info */}
      <div className="rounded border border-[#E2E8F0] bg-white p-4 text-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
          Submitted By Reporter:
        </span>{" "}
        <span className="font-bold text-[#0B2D64]">
          {detail.reporter.fullName}
        </span>{" "}
        <span className="text-[#475569]">({detail.reporter.email})</span>
        {detail.reporter.phone && (
          <span className="ml-3 text-xs text-[#475569]">
            Phone: {detail.reporter.phone}
          </span>
        )}
      </div>

      {/* Review Decision Controls */}
      <ApprovalReviewPanel
        articleId={detail.id}
        currentStatus={detail.status}
        suggestedPriority={detail.suggestedPriority}
        initialPlacement={{
          isLead: detail.isLead,
          isSupporting: detail.isSupporting,
          isBreaking: detail.isBreaking,
        }}
      />

      {/* Media Assets (Featured Image + YouTube + Gallery) */}
      {(detail.featuredImageUrl ||
        youtubeEmbedUrl ||
        detail.galleryMedia.length > 0) && (
        <div className="grid grid-cols-1 gap-6 rounded border border-[#E2E8F0] bg-white p-5 lg:grid-cols-2">
          {detail.featuredImageUrl && (
            <div>
              <h2 className="mb-3 border-l-4 border-[#D71920] pl-3 text-xs font-bold uppercase tracking-wide text-[#0B2D64]">
                Featured Image
              </h2>
              <div className="relative aspect-video overflow-hidden rounded border border-[#E2E8F0] bg-[#F8F9FA]">
                <Image
                  src={detail.featuredImageUrl}
                  alt={detail.en?.title || detail.te?.title || "Featured image"}
                  fill
                  unoptimized
                  className="object-contain p-1"
                />
              </div>
            </div>
          )}

          {youtubeEmbedUrl && (
            <div>
              <h2 className="mb-3 border-l-4 border-[#D71920] pl-3 text-xs font-bold uppercase tracking-wide text-[#0B2D64]">
                Attached YouTube Video
              </h2>
              <div className="aspect-video overflow-hidden rounded border border-[#E2E8F0] bg-[#0B2D64]">
                <iframe
                  src={youtubeEmbedUrl}
                  title="Attached video"
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {detail.galleryMedia.length > 0 && (
            <div className="lg:col-span-2">
              <h2 className="mb-3 border-l-4 border-[#D71920] pl-3 text-xs font-bold uppercase tracking-wide text-[#0B2D64]">
                Gallery Images ({detail.galleryMedia.length})
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {detail.galleryMedia.map((media) => (
                  <div
                    key={media.id}
                    className="relative aspect-video overflow-hidden rounded border border-[#E2E8F0] bg-[#F8F9FA]"
                  >
                    <Image
                      src={media.public_url}
                      alt={media.file_name}
                      fill
                      unoptimized
                      className="object-contain p-1"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Telugu Editorial Content */}
      <section
        lang="te"
        className="space-y-4 rounded border border-[#E2E8F0] bg-white p-5"
      >
        <div className="border-b border-[#E2E8F0] pb-2">
          <span className="border-l-4 border-[#D71920] pl-3 text-xs font-bold uppercase tracking-wide text-[#0B2D64]">
            తెలుగు ఎడిషన్ (Telugu Edition)
          </span>
        </div>
        {detail.te ? (
          <>
            <h2 className="text-xl font-bold text-[#0B2D64]">
              {detail.te.title}
            </h2>
            {detail.te.subtitle && (
              <p className="text-sm font-medium text-[#475569]">
                {detail.te.subtitle}
              </p>
            )}
            <ArticleBodyRenderer
              content={detail.te.content}
              locale="te"
              bodyId="approval-review-te-body"
              className="mt-2 text-sm"
            />
          </>
        ) : (
          <p className="text-sm font-medium text-[#D71920]">
            No Telugu article content provided yet.
          </p>
        )}
      </section>

      {/* Revision History */}
      <section className="rounded border border-[#E2E8F0] bg-white p-5">
        <h2 className="border-b border-[#E2E8F0] pb-3">
          <span className="border-l-4 border-[#D71920] pl-3 text-sm font-bold uppercase tracking-wide text-[#0B2D64]">
            Revision History ({detail.reviews.length})
          </span>
        </h2>
        {detail.reviews.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {detail.reviews.map((rev) => (
              <li
                key={rev.id}
                className="rounded border border-[#E2E8F0] bg-[#F1F5F9] p-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold uppercase text-[#0B2D64]">
                    {rev.decision.replace("_", " ")} — {rev.reviewerName}
                  </span>
                  <span className="tabular-nums text-[#475569]">
                    {formatIstDateTime(rev.created_at, "en")}
                  </span>
                </div>
                <p className="mt-1 text-[#475569]">
                  {rev.comments || "No feedback notes."}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[#475569]">
            No previous editorial reviews recorded for this article.
          </p>
        )}
      </section>
    </div>
  );
}

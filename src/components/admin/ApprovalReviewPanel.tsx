"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  publishArticleAction,
  reviewArticleAction,
} from "@/lib/admin/actions";
import { formatAdminError } from "@/lib/admin/error-utils";
import {
  getEditorialPriorityMeta,
  type SuggestedEditorialPriority,
} from "@/lib/editorial/priority";
import { cn } from "@/lib/utils/cn";
import type { ArticleStatus, ReviewDecision } from "@/types/database";

export interface ApprovalPlacementFlags {
  isLead: boolean;
  isSupporting: boolean;
  isBreaking: boolean;
}

interface ApprovalReviewPanelProps {
  articleId: string;
  currentStatus: ArticleStatus;
  suggestedPriority?: SuggestedEditorialPriority;
  initialPlacement?: ApprovalPlacementFlags;
}

export function ApprovalReviewPanel({
  articleId,
  currentStatus,
  suggestedPriority = "standard",
  initialPlacement,
}: ApprovalReviewPanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [isLead, setIsLead] = useState(initialPlacement?.isLead ?? false);
  const [isSupporting, setIsSupporting] = useState(
    initialPlacement?.isSupporting ?? false
  );
  const [isBreaking, setIsBreaking] = useState(
    initialPlacement?.isBreaking ?? false
  );
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const priorityMeta = getEditorialPriorityMeta(suggestedPriority);

  function getApproveButtonLabel(): string {
    if (currentStatus === "approved") {
      return "Update Approved Placement";
    }
    const activeCount = [isLead, isSupporting, isBreaking].filter(Boolean).length;
    if (activeCount > 1) return "Approve & Confirm Placement";
    if (isLead) return "Approve & Confirm Lead ★";
    if (isSupporting) return "Approve & Confirm Support ★";
    if (isBreaking) return "Approve & Confirm Breaking";
    return "Approve Story";
  }

  function handleDecision(
    decision: ReviewDecision,
    placementOverride?: ApprovalPlacementFlags
  ) {
    setBanner(null);

    if (decision === "changes_requested" && !feedback.trim()) {
      setBanner({
        type: "error",
        text: "Please enter revision feedback before requesting changes.",
      });
      return;
    }

    const activePlacement: ApprovalPlacementFlags = placementOverride ?? {
      isLead,
      isSupporting,
      isBreaking,
    };

    if (placementOverride) {
      setIsLead(placementOverride.isLead);
      setIsSupporting(placementOverride.isSupporting);
      setIsBreaking(placementOverride.isBreaking);
    }

    setActiveAction(decision);
    startTransition(async () => {
      try {
        const result = await reviewArticleAction({
          articleId,
          decision,
          feedback,
          placement: decision === "approved" ? activePlacement : undefined,
        });

        if (result.status === "error") {
          setBanner({ type: "error", text: result.message });
          return;
        }

        setBanner({ type: "success", text: result.message });
        if (decision !== "approved") {
          setFeedback("");
        }
        router.refresh();
      } catch (err) {
        setBanner({
          type: "error",
          text: formatAdminError(err, "Failed to submit review decision."),
        });
      } finally {
        setActiveAction(null);
      }
    });
  }

  function handleConfirmSuggestedApproval() {
    const placementMap: Record<
      Exclude<SuggestedEditorialPriority, "standard">,
      ApprovalPlacementFlags
    > = {
      lead: { isLead: true, isSupporting: false, isBreaking: false },
      supporting: { isLead: false, isSupporting: true, isBreaking: false },
      breaking: { isLead: false, isSupporting: false, isBreaking: true },
    };

    if (suggestedPriority === "standard") {
      handleDecision("approved", {
        isLead: false,
        isSupporting: false,
        isBreaking: false,
      });
      return;
    }

    handleDecision("approved", placementMap[suggestedPriority]);
  }

  function handlePublishNow() {
    setBanner(null);
    setActiveAction("publish");
    startTransition(async () => {
      try {
        const result = await publishArticleAction({
          articleId,
          mode: "now",
          placement: { isLead, isSupporting, isBreaking },
        });

        if (result.status === "error") {
          setBanner({ type: "error", text: result.message });
          return;
        }

        setBanner({ type: "success", text: result.message });
        router.refresh();
      } catch (err) {
        setBanner({
          type: "error",
          text: formatAdminError(err, "Failed to publish article."),
        });
      } finally {
        setActiveAction(null);
      }
    });
  }

  const quickConfirmLabel =
    suggestedPriority === "lead"
      ? "Confirm Lead & Approve ★"
      : suggestedPriority === "supporting"
        ? "Confirm Support & Approve ★"
        : suggestedPriority === "breaking"
          ? "Confirm Breaking & Approve"
          : null;

  return (
    <div className="space-y-5 rounded border border-[#E2E8F0] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
        <div>
          <h2 className="border-l-4 border-[#D71920] pl-3 text-sm font-bold uppercase tracking-wide text-[#0B2D64]">
            Editorial Review Decision
          </h2>
          <p className="mt-1 text-xs text-[#475569]">
            Approving marks the story ready; publishing remains a separate
            Owner action.
          </p>
        </div>

        <Link
          href={`/admin/news/${articleId}/edit`}
          className="rounded border border-[#E2E8F0] bg-[#F1F5F9] px-3 py-1.5 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
        >
          Edit Telugu Content
        </Link>
      </div>

      {/* Suggested Priority & Confirmed Editorial Placement */}
      <div className="space-y-3 rounded border border-[#E2E8F0] bg-[#F1F5F9] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Reporter Suggested Priority:
            </span>
            <span
              className={cn(
                "rounded px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide",
                priorityMeta.badgeClassName
              )}
            >
              {priorityMeta.label}
            </span>
            <span className="text-xs text-[#475569]">
              — {priorityMeta.description}
            </span>
          </div>

          {quickConfirmLabel &&
            currentStatus !== "approved" &&
            currentStatus !== "published" && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmSuggestedApproval}
                className="rounded bg-[#0B2D64] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#D71920] disabled:opacity-60"
              >
                {isPending ? "Working..." : quickConfirmLabel}
              </button>
            )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B2D64]">
              Confirm Placement:
            </span>

            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#0B2D64]">
              <input
                type="checkbox"
                checked={isLead}
                onChange={(e) => setIsLead(e.target.checked)}
                className="h-4 w-4 accent-[#D71920]"
              />
              <span>Lead Story</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#0B2D64]">
              <input
                type="checkbox"
                checked={isSupporting}
                onChange={(e) => setIsSupporting(e.target.checked)}
                className="h-4 w-4 accent-[#D71920]"
              />
              <span>Supporting Story</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#0B2D64]">
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="h-4 w-4 accent-[#D71920]"
              />
              <span>Breaking News</span>
            </label>
          </div>

          {(isLead || isSupporting || isBreaking) && (
            <button
              type="button"
              onClick={() => {
                setIsLead(false);
                setIsSupporting(false);
                setIsBreaking(false);
              }}
              className="text-xs font-bold text-[#475569] underline hover:text-[#D71920]"
            >
              Reset to Standard
            </button>
          )}
        </div>
      </div>

      {banner && (
        <div
          role="status"
          className={cn(
            "rounded border px-3.5 py-2.5 text-sm font-medium",
            banner.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-[#D71920]/40 bg-[#D71920]/10 text-[#D71920]"
          )}
        >
          {banner.text}
        </div>
      )}

      <div>
        <label
          htmlFor="review-feedback"
          className="block text-xs font-bold uppercase tracking-wider text-[#475569]"
        >
          Editorial Feedback / Revision Notes (Required for Request Changes)
        </label>
        <textarea
          id="review-feedback"
          rows={3}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Specify factual checks, Telugu spelling adjustments, headline edits, or image requirements..."
          className="mt-1.5 w-full rounded border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0B2D64] focus:border-[#D71920] focus:outline-none focus:ring-2 focus:ring-[#0B2D64]/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleDecision("approved")}
          className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && activeAction === "approved" && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {isPending && activeAction === "approved"
              ? "Approving..."
              : getApproveButtonLabel()}
          </span>
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => handleDecision("changes_requested")}
          className="inline-flex items-center gap-1.5 rounded bg-amber-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && activeAction === "changes_requested" && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {isPending && activeAction === "changes_requested"
              ? "Sending..."
              : "Request Changes"}
          </span>
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => handleDecision("rejected")}
          className="inline-flex items-center gap-1.5 rounded border border-[#D71920] bg-white px-4 py-2 text-sm font-bold text-[#D71920] transition-colors hover:bg-[#D71920] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && activeAction === "rejected" && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {isPending && activeAction === "rejected"
              ? "Rejecting..."
              : "Reject"}
          </span>
        </button>

        {currentStatus === "approved" && (
          <button
            type="button"
            disabled={isPending}
            onClick={handlePublishNow}
            className="ml-auto inline-flex items-center gap-1.5 rounded bg-[#D71920] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#B01218] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending && activeAction === "publish" && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>
              {isPending && activeAction === "publish"
                ? "Publishing..."
                : "Publish Now"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

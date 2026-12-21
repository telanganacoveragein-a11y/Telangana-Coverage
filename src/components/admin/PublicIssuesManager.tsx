"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatAdminError } from "@/lib/admin/error-utils";
import {
  deletePublicIssueAction,
  updatePublicIssueAction,
} from "@/lib/admin/issues-actions";
import type { AdminPublicIssueRow } from "@/lib/admin/issues-queries";
import {
  PUBLIC_ISSUE_STATUSES,
  PUBLIC_ISSUE_STATUS_META,
  type PublicIssueStatus,
} from "@/lib/issues/constants";
import { cn } from "@/lib/utils/cn";
import { formatIstDateTime } from "@/lib/utils/date";
import { isExternalHttpUrl } from "@/lib/utils/media";

interface PublicIssuesManagerProps {
  items: AdminPublicIssueRow[];
  activeFilter: string;
}

const FILTERS: ReadonlyArray<{ key: string; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "in_review", label: "In Review" },
  { key: "published", label: "Published" },
  { key: "resolved", label: "Resolved" },
];

export function PublicIssuesManager({
  items,
  activeFilter,
}: PublicIssuesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [drafts, setDrafts] = useState<
    Record<string, { status: PublicIssueStatus; adminNote: string }>
  >(() =>
    Object.fromEntries(
      items.map((item) => [
        item.id,
        { status: item.status, adminNote: item.admin_note ?? "" },
      ])
    )
  );

  function getDraft(item: AdminPublicIssueRow) {
    return (
      drafts[item.id] ?? {
        status: item.status,
        adminNote: item.admin_note ?? "",
      }
    );
  }

  function setDraftField(
    item: AdminPublicIssueRow,
    patch: Partial<{ status: PublicIssueStatus; adminNote: string }>
  ) {
    const current = getDraft(item);
    setDrafts((prev) => ({
      ...prev,
      [item.id]: { ...current, ...patch },
    }));
  }

  function handleSave(item: AdminPublicIssueRow) {
    const draft = getDraft(item);
    setBanner(null);
    startTransition(async () => {
      try {
        const result = await updatePublicIssueAction({
          issueId: item.id,
          status: draft.status,
          adminNote: draft.adminNote,
        });
        setBanner({
          type: result.status === "error" ? "error" : "success",
          text: result.message,
        });
        if (result.status === "success") {
          router.refresh();
        }
      } catch (err) {
        setBanner({
          type: "error",
          text: formatAdminError(err, "Unable to update issue."),
        });
      }
    });
  }

  function handleDelete(issueId: string, trackingId: string) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Permanently delete public issue ${trackingId}?`)
    ) {
      return;
    }

    setBanner(null);
    startTransition(async () => {
      try {
        const result = await deletePublicIssueAction(issueId);
        setBanner({
          type: result.status === "error" ? "error" : "success",
          text: result.message,
        });
        if (result.status === "success") {
          router.refresh();
        }
      } catch (err) {
        setBanner({
          type: "error",
          text: formatAdminError(err, "Unable to delete issue."),
        });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E2E8F0] pb-4">
        <div className="border-l-4 border-[#D71920] pl-3">
          <h1 className="text-xl font-extrabold uppercase tracking-wide text-[#0B2D64] sm:text-2xl">
            Public Issues Console
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Review citizen complaints, update tracking statuses, and publish
            editorial resolution notes.
          </p>
        </div>
      </div>

      {banner && (
        <div
          role="status"
          className={cn(
            "rounded border px-4 py-3 text-sm font-medium",
            banner.type === "error"
              ? "border-[#D71920]/40 bg-[#D71920]/10 text-[#D71920]"
              : "border-emerald-300 bg-emerald-50 text-emerald-800"
          )}
        >
          {banner.text}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.key;
          return (
            <Link
              key={filter.key}
              href={
                filter.key === "all"
                  ? "/admin/issues"
                  : `/admin/issues?status=${filter.key}`
              }
              className={cn(
                "rounded border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors",
                isActive
                  ? "border-[#0B2D64] bg-[#0B2D64] text-white"
                  : "border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#D71920] hover:text-[#D71920]"
              )}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      {items.length === 0 ? (
        <div className="rounded border border-dashed border-[#CBD5E1] bg-white p-8 text-center text-sm text-[#475569]">
          No public issues found for this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const draft = getDraft(item);
            const statusMeta = PUBLIC_ISSUE_STATUS_META[item.status];
            return (
              <article
                key={item.id}
                className="rounded border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#0B2D64] px-2.5 py-0.5 font-mono text-xs font-bold text-[#FACC15]">
                        {item.tracking_id}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          statusMeta.badgeClass
                        )}
                      >
                        {statusMeta.labelEn} ({statusMeta.labelTe})
                      </span>
                      <span className="text-xs font-semibold text-[#D71920]">
                        {item.district
                          ? `${item.district.name_en} (${item.district.name_te})`
                          : "Telangana"}{" "}
                        • {item.location_detail}
                      </span>
                    </div>

                    <h2 lang="te" className="text-base font-bold text-[#0B2D64]">
                      {item.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                      <span>
                        <strong>Reporter:</strong>{" "}
                        {item.is_anonymous ? (
                          <span className="rounded bg-zinc-200 px-1.5 py-0.5 font-semibold text-zinc-800">
                            Anonymous
                          </span>
                        ) : (
                          <span>
                            {item.reporter_name || "—"} •{" "}
                            {item.reporter_phone || "—"}
                          </span>
                        )}
                      </span>
                      <span>
                        <strong>Submitted:</strong>{" "}
                        {formatIstDateTime(item.created_at, "en")}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(item.id, item.tracking_id)}
                    className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-[#D71920] hover:bg-red-100 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>

                <p
                  lang="te"
                  className="whitespace-pre-line text-sm leading-relaxed text-zinc-800"
                >
                  {item.description}
                </p>

                {item.evidence_url && (
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                      Attached Photo Evidence
                    </p>
                    <a
                      href={item.evidence_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block overflow-hidden rounded border border-[#E2E8F0]"
                    >
                      <Image
                        src={item.evidence_url}
                        alt={item.title}
                        width={280}
                        height={180}
                        unoptimized={isExternalHttpUrl(item.evidence_url)}
                        className="h-36 w-auto object-cover"
                      />
                    </a>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 pt-3 sm:grid-cols-[200px_1fr_auto] sm:items-end">
                  <div>
                    <label
                      htmlFor={`status-${item.id}`}
                      className="block text-xs font-bold uppercase tracking-wider text-[#475569]"
                    >
                      Status
                    </label>
                    <select
                      id={`status-${item.id}`}
                      value={draft.status}
                      onChange={(e) =>
                        setDraftField(item, {
                          status: e.target.value as PublicIssueStatus,
                        })
                      }
                      className="mt-1 w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold text-[#0B2D64] focus:border-[#D71920] focus:outline-none"
                    >
                      {PUBLIC_ISSUE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {PUBLIC_ISSUE_STATUS_META[st].labelEn} —{" "}
                          {PUBLIC_ISSUE_STATUS_META[st].labelTe}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`note-${item.id}`}
                      className="block text-xs font-bold uppercase tracking-wider text-[#475569]"
                    >
                      Public Admin Note (Shown on Tracking)
                    </label>
                    <input
                      id={`note-${item.id}`}
                      type="text"
                      value={draft.adminNote}
                      onChange={(e) =>
                        setDraftField(item, { adminNote: e.target.value })
                      }
                      placeholder="Add public status note in Telugu or English..."
                      className="mt-1 w-full rounded border border-[#CBD5E1] px-3 py-2 text-xs text-[#0B2D64] focus:border-[#D71920] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleSave(item)}
                    className="inline-flex h-9 items-center justify-center rounded bg-[#D71920] px-4 text-xs font-bold text-white transition-colors hover:bg-[#B01218] disabled:opacity-50"
                  >
                    Save Update
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

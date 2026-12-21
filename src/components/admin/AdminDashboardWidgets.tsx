"use client";

import Link from "next/link";
import type {
  AdminAuditEntry,
  AdminDashboardQueueItem,
} from "@/lib/admin/queries";
import { cn } from "@/lib/utils/cn";
import { formatIstDateTime } from "@/lib/utils/date";
import type { ArticleStatus } from "@/types/database";

const STATUS_BADGE_STYLES: Record<
  ArticleStatus,
  { label: string; className: string }
> = {
  draft: {
    label: "Draft",
    className: "border border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]",
  },
  pending_review: {
    label: "Pending Review",
    className: "border border-amber-300 bg-amber-50 text-amber-900",
  },
  changes_requested: {
    label: "Changes Requested",
    className: "border border-amber-300 bg-amber-50 text-amber-900",
  },
  approved: {
    label: "Approved",
    className: "border border-emerald-300 bg-emerald-50 text-emerald-800",
  },
  published: {
    label: "Published",
    className: "bg-emerald-600 text-white",
  },
  rejected: {
    label: "Rejected",
    className: "border border-[#D71920]/30 bg-[#D71920]/10 text-[#D71920]",
  },
  archived: {
    label: "Archived",
    className: "border border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]",
  },
};

export interface AdminDashboardWidgetsProps {
  pendingQueue: AdminDashboardQueueItem[];
  recentAuditLogs: AdminAuditEntry[];
}

export default function AdminDashboardWidgets({
  pendingQueue,
  recentAuditLogs,
}: AdminDashboardWidgetsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Pending Approval Queue Preview */}
      <section className="min-w-0 rounded border border-[#E2E8F0] bg-white p-4 sm:p-5 lg:col-span-8">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <h2 className="border-l-4 border-[#D71920] pl-3 text-sm font-bold uppercase tracking-wide text-[#0B2D64]">
            Pending Approval Queue
          </h2>
          <Link
            href="/admin/approvals"
            className="shrink-0 text-xs font-bold text-[#D71920] hover:underline"
          >
            Open full queue
          </Link>
        </div>

        {pendingQueue.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9] text-[11px] font-bold uppercase tracking-wider text-[#0B2D64]">
                <tr>
                  <th className="px-3 py-2.5">Headline</th>
                  <th className="px-3 py-2.5">Reporter</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {pendingQueue.map((item) => {
                  const badge = STATUS_BADGE_STYLES[item.status];
                  return (
                    <tr key={item.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-3 py-3">
                        <p
                          className="line-clamp-1 font-semibold text-[#0B2D64]"
                          lang="te"
                        >
                          {item.titleTe || item.titleEn || item.slug}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {item.categoryName}
                          {item.districtName ? ` • ${item.districtName}` : ""}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs font-medium text-[#475569]">
                        {item.reporterName}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            "inline-block rounded px-2 py-0.5 text-[11px] font-bold",
                            badge.className
                          )}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Link
                          href={`/admin/approvals/${item.id}`}
                          className="text-xs font-bold text-[#D71920] hover:underline"
                        >
                          Review Story
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-sm text-[#475569]">
            No stories are currently waiting in the approval queue.
          </div>
        )}
      </section>

      {/* Recent Audit Activity */}
      <section className="min-w-0 rounded border border-[#E2E8F0] bg-white p-4 sm:p-5 lg:col-span-4">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <h2 className="border-l-4 border-[#0B2D64] pl-3 text-sm font-bold uppercase tracking-wide text-[#0B2D64]">
            Recent Audit Activity
          </h2>
          <Link
            href="/admin/audit-logs"
            className="shrink-0 text-xs font-bold text-[#D71920] hover:underline"
          >
            All logs
          </Link>
        </div>

        {recentAuditLogs.length > 0 ? (
          <ul className="space-y-2.5">
            {recentAuditLogs.map((log) => (
              <li
                key={log.id}
                className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#0B2D64]">
                    {log.action}
                  </span>
                  <span className="tabular-nums text-[11px] text-[#475569]">
                    {formatIstDateTime(log.created_at, "en")}
                  </span>
                </div>
                <p className="mt-1 text-[#475569]">
                  By {log.actorName} • {log.entity_type}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#475569]">
            No audit log activity recorded yet.
          </p>
        )}
      </section>
    </div>
  );
}

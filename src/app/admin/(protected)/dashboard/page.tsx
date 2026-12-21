import Link from "next/link";
import { AdminDashboardClientLoader } from "@/components/admin/AdminDashboardClientLoader";
import { getAdminDashboardData } from "@/lib/admin/queries";
import { requireOwner } from "@/lib/auth/guards";
import { cn } from "@/lib/utils/cn";

export default async function AdminDashboardPage() {
  const { profile } = await requireOwner();
  const { metrics, pendingQueue, recentAuditLogs } =
    await getAdminDashboardData();

  const metricCards = [
    {
      label: "Total Articles",
      value: metrics.totalArticles,
      href: "/admin/news",
      accent: false,
    },
    {
      label: "Published",
      value: metrics.publishedArticles,
      href: "/admin/news?status=published",
      accent: false,
    },
    {
      label: "Pending Approvals",
      value: metrics.pendingApprovals,
      href: "/admin/approvals",
      accent: metrics.pendingApprovals > 0,
    },
    {
      label: "Drafts",
      value: metrics.draftArticles,
      href: "/admin/news?status=draft",
      accent: false,
    },
    {
      label: "Active Reporters",
      value: metrics.activeReporters,
      href: "/admin/reporters",
      accent: false,
    },
    {
      label: "Total Views",
      value: metrics.totalViews.toLocaleString(),
      href: "/admin/analytics",
      accent: false,
    },
    {
      label: "Today's Editions",
      value: metrics.todaysPublications,
      href: "/admin/news?status=published",
      accent: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Desk Header & Quick Actions */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="border-l-4 border-[#D71920] pl-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#D71920]">
            Owner / Editor-in-Chief Desk
          </p>
          <h1 className="mt-0.5 text-xl font-extrabold uppercase tracking-wide text-[#0B2D64] sm:text-2xl">
            Editorial Command Center
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Signed in as{" "}
            <span className="font-semibold text-[#0B2D64]">
              {profile.full_name}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/news/create"
            className="inline-flex min-h-[38px] items-center rounded bg-[#D71920] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#B01218]"
          >
            + New Story
          </Link>
          <Link
            href="/admin/approvals"
            className="inline-flex min-h-[38px] items-center rounded border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#0B2D64] hover:bg-[#0B2D64] hover:text-white"
          >
            Review Queue ({metrics.pendingApprovals})
          </Link>
          <Link
            href="/admin/advertisements"
            className="inline-flex min-h-[38px] items-center rounded border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#0B2D64] hover:bg-[#0B2D64] hover:text-white"
          >
            Manage Ads
          </Link>
          <Link
            href="/admin/media"
            className="inline-flex min-h-[38px] items-center rounded border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#0B2D64] hover:bg-[#0B2D64] hover:text-white"
          >
            Media Library
          </Link>
        </div>
      </div>

      {/* Editorial Newsroom Desk KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {metricCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={cn(
              "group flex flex-col justify-between rounded border bg-white p-4 transition-colors hover:border-[#0B2D64]",
              card.accent
                ? "border-[#D71920]/60 border-t-2 border-t-[#D71920]"
                : "border-[#E2E8F0] border-t-2 border-t-[#0B2D64]"
            )}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              {card.label}
            </p>
            <p
              className={cn(
                "mt-3 text-2xl font-extrabold tabular-nums tracking-tight",
                card.accent ? "text-[#D71920]" : "text-[#0B2D64]"
              )}
            >
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <AdminDashboardClientLoader
        pendingQueue={pendingQueue}
        recentAuditLogs={recentAuditLogs}
      />
    </div>
  );
}

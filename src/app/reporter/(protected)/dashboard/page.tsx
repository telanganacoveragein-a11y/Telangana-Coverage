import Link from "next/link";
import { requireActiveReporter } from "@/lib/auth/guards";
import {
  getReporterArticles,
  getReporterRecentReviews,
  STATUS_BADGE_STYLES,
} from "@/lib/reporter/queries";
import { cn } from "@/lib/utils/cn";
import { formatIstDateTime } from "@/lib/utils/date";

export default async function ReporterDashboardPage() {
  const { user, profile } = await requireActiveReporter();
  const [articles, recentReviews] = await Promise.all([
    getReporterArticles(user.id),
    getReporterRecentReviews(user.id, 5),
  ]);

  const counts = {
    total: articles.length,
    draft: articles.filter((a) => a.status === "draft").length,
    pending_review: articles.filter((a) => a.status === "pending_review")
      .length,
    changes_requested: articles.filter(
      (a) => a.status === "changes_requested"
    ).length,
    approved: articles.filter((a) => a.status === "approved").length,
    published: articles.filter((a) => a.status === "published").length,
  };

  const summaryCards = [
    {
      label: "Total Dispatches",
      value: counts.total,
      href: "/reporter/articles",
      accent: false,
    },
    {
      label: "Drafts",
      value: counts.draft,
      href: "/reporter/articles?status=draft",
      accent: false,
    },
    {
      label: "Pending Review",
      value: counts.pending_review,
      href: "/reporter/articles?status=pending_review",
      accent: false,
    },
    {
      label: "Changes Requested",
      value: counts.changes_requested,
      href: "/reporter/articles?status=changes_requested",
      accent: counts.changes_requested > 0,
    },
    {
      label: "Approved",
      value: counts.approved,
      href: "/reporter/articles?status=approved",
      accent: false,
    },
    {
      label: "Published",
      value: counts.published,
      href: "/reporter/articles?status=published",
      accent: false,
    },
  ];

  const recentSubmissions = articles.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Editorial Desk Header & Quick Actions */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="border-l-4 border-[#D71920] pl-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#D71920]">
            Reporter Dispatch Portal
          </p>
          <h1 className="mt-0.5 text-xl font-extrabold uppercase tracking-tight text-[#0B2D64] sm:text-2xl">
            Reporter Workspace
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Welcome back,{" "}
            <span className="font-semibold text-[#0B2D64]">
              {profile.full_name}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/reporter/articles/new"
            className="inline-flex min-h-[38px] items-center rounded bg-[#D71920] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#B01218]"
          >
            + New Article
          </Link>
          <Link
            href="/reporter/articles"
            className="inline-flex min-h-[38px] items-center rounded border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
          >
            My Articles
          </Link>
          <Link
            href="/reporter/notifications"
            className="inline-flex min-h-[38px] items-center rounded border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
          >
            Notifications
          </Link>
          <Link
            href="/reporter/profile"
            className="inline-flex min-h-[38px] items-center rounded border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2D64] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
          >
            Profile
          </Link>
        </div>
      </div>

      {/* Editorial Newsroom Desk KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {summaryCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={cn(
              "group flex flex-col justify-between rounded border bg-white p-4 transition-colors hover:border-[#D71920]",
              card.accent
                ? "border-[#D71920]/60 border-t-2 border-t-[#D71920]"
                : "border-[#E2E8F0]"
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Submissions Table */}
        <section className="min-w-0 rounded border border-[#E2E8F0] bg-white p-4 sm:p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
            <h2 className="border-l-4 border-[#D71920] pl-3 text-sm font-bold uppercase tracking-wide text-[#0B2D64]">
              Recent Submissions
            </h2>
            <Link
              href="/reporter/articles"
              className="shrink-0 text-xs font-bold text-[#D71920] hover:underline"
            >
              View all
            </Link>
          </div>

          {recentSubmissions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9] text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  <tr>
                    <th className="px-3 py-2.5">Headline</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {recentSubmissions.map((item) => {
                    const badge = STATUS_BADGE_STYLES[item.status];
                    return (
                      <tr key={item.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-3 py-3">
                          <p className="line-clamp-1 font-semibold text-[#0B2D64]" lang="te">
                            {item.headlineTe || item.headlineEn || item.slug}
                          </p>
                          <p className="text-xs tabular-nums text-[#475569]">
                            {formatIstDateTime(item.updated_at, "en")}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-xs font-medium text-[#475569]">
                          {item.categoryName}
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
                            href={`/reporter/articles/${item.id}/edit`}
                            className="text-xs font-bold text-[#D71920] hover:underline"
                          >
                            {item.status === "draft" ||
                            item.status === "changes_requested"
                              ? "Edit"
                              : "View"}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded border border-dashed border-[#E2E8F0] bg-[#F1F5F9] p-6 text-center text-sm text-[#475569]">
              No submissions yet. Create your first Telugu dispatch using the{" "}
              <Link
                href="/reporter/articles/new"
                className="font-bold text-[#D71920] hover:underline"
              >
                New Article
              </Link>{" "}
              editor.
            </div>
          )}
        </section>

        {/* Recent Owner Feedback Panel */}
        <section className="min-w-0 rounded border border-[#E2E8F0] bg-white p-4 sm:p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
            <h2 className="border-l-4 border-[#D71920] pl-3 text-sm font-bold uppercase tracking-wide text-[#0B2D64]">
              Recent Owner Feedback
            </h2>
            <Link
              href="/reporter/notifications"
              className="shrink-0 text-xs font-bold text-[#D71920] hover:underline"
            >
              Alerts
            </Link>
          </div>

          {recentReviews.length > 0 ? (
            <ul className="space-y-2.5">
              {recentReviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded border border-[#E2E8F0] bg-[#F1F5F9] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase text-[#D71920]">
                      {review.decision.replace("_", " ")}
                    </span>
                    <span className="text-[11px] tabular-nums text-[#475569]">
                      {formatIstDateTime(review.created_at, "en")}
                    </span>
                  </div>
                  <Link
                    href={`/reporter/articles/${review.article_id}/edit`}
                    className="mt-1 block line-clamp-1 text-xs font-bold text-[#0B2D64] hover:text-[#D71920]"
                  >
                    {review.articleTitle}
                  </Link>
                  <p className="mt-1 text-xs text-[#475569]">
                    {review.comments || "No additional notes provided."}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#475569]">
              No editorial review feedback recorded yet.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

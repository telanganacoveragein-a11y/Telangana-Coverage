import Link from "next/link";
import { AdminNewsTableActions } from "@/components/admin/AdminNewsTableActions";
import { getPublicSiteSettings } from "@/data/site-settings";
import { getAdminNewsList } from "@/lib/admin/queries";
import { requireOwner } from "@/lib/auth/guards";
import { DEFAULT_WHATSAPP_CHANNEL_URL } from "@/lib/constants/social";
import { STATUS_BADGE_STYLES } from "@/lib/reporter/queries";
import { cn } from "@/lib/utils/cn";
import { formatIstDateTime } from "@/lib/utils/date";
import { resolvePublicSiteUrl } from "@/lib/utils/og-image";

const NEWS_FILTERS: ReadonlyArray<{ key: string; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending_review", label: "Pending Review" },
  { key: "approved", label: "Approved" },
  { key: "published", label: "Published" },
  { key: "draft", label: "Draft" },
  { key: "changes_requested", label: "Changes Requested" },
  { key: "archived", label: "Archived" },
];

export default async function AdminNewsManagementPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireOwner();
  const resolved = await searchParams;
  const activeFilter = resolved.status || "all";

  const [articles, siteSettings] = await Promise.all([
    getAdminNewsList(activeFilter),
    getPublicSiteSettings(),
  ]);

  const siteUrl = resolvePublicSiteUrl();
  const whatsappChannelUrl =
    siteSettings.whatsappChannelUrl || DEFAULT_WHATSAPP_CHANNEL_URL;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div className="border-l-4 border-[#D71920] pl-3">
          <h1 className="text-xl font-extrabold uppercase tracking-wide text-[#0B2D64] sm:text-2xl">
            News Management
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Publish, schedule, unpublish, feature as Lead/Supporting, archive,
            or edit Telugu articles.
          </p>
        </div>

        <Link
          href="/admin/news/create"
          className="inline-flex min-h-[38px] items-center rounded bg-[#D71920] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#B01218]"
        >
          + Create Article
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {NEWS_FILTERS.map((tab) => {
          const isCurrent = activeFilter === tab.key;
          const href =
            tab.key === "all"
              ? "/admin/news"
              : `/admin/news?status=${tab.key}`;

          return (
            <Link
              key={tab.key}
              href={href}
              className={cn(
                "rounded border px-3.5 py-1.5 text-xs font-bold transition-colors",
                isCurrent
                  ? "border-[#D71920] bg-[#D71920] text-white"
                  : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#D71920] hover:text-[#D71920]"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="overflow-hidden rounded border border-[#E2E8F0] bg-white">
        {articles.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9] text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                <tr>
                  <th className="px-4 py-3">Headline / Taxonomy</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Status &amp; Schedule</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {articles.map((article) => {
                  const badge = STATUS_BADGE_STYLES[article.status];
                  return (
                    <tr key={article.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0B2D64]" lang="te">
                          {article.titleTe || article.titleEn || article.slug}
                        </p>
                        <p className="mt-1 text-xs text-[#475569]">
                          {article.categoryName}
                          {article.districtName
                            ? ` • ${article.districtName}`
                            : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#475569]">
                        {article.reporterName}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-block rounded px-2 py-0.5 text-[11px] font-bold",
                            badge.className
                          )}
                        >
                          {badge.label}
                        </span>
                        {article.scheduledFor && (
                          <p className="mt-1 text-[11px] font-medium tabular-nums text-[#0B2D64]">
                            Scheduled:{" "}
                            {formatIstDateTime(article.scheduledFor, "en")}
                          </p>
                        )}
                        {article.publishedAt && (
                          <p className="mt-1 text-[11px] tabular-nums text-[#475569]">
                            Published:{" "}
                            {formatIstDateTime(article.publishedAt, "en")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold tabular-nums text-[#0B2D64]">
                        {article.viewCount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <AdminNewsTableActions
                          articleId={article.id}
                          slug={article.slug}
                          status={article.status}
                          isLead={article.isLead}
                          isSupporting={article.isSupporting}
                          title={article.titleTe || article.titleEn || article.slug}
                          subtitle={article.subtitleTe}
                          summary={article.summaryTe}
                          siteUrl={siteUrl}
                          whatsappChannelUrl={whatsappChannelUrl}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-[#475569]">
            No articles found for filter &ldquo;{activeFilter.replace("_", " ")}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
}

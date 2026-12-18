import { PublicIssuesManager } from "@/components/admin/PublicIssuesManager";
import { getAdminPublicIssuesList } from "@/lib/admin/issues-queries";
import { requireOwner } from "@/lib/auth/guards";

export default async function AdminPublicIssuesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireOwner();
  const resolved = await searchParams;
  const activeFilter = resolved.status || "all";

  const items = await getAdminPublicIssuesList(activeFilter);

  return <PublicIssuesManager items={items} activeFilter={activeFilter} />;
}

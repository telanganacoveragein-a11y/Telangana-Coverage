import Link from "next/link";
import { ArticleEditorForm } from "@/components/reporter/ArticleEditorForm";
import { getActiveCategories, getActiveDistricts } from "@/data/taxonomy";
import { requireActiveReporter } from "@/lib/auth/guards";

export default async function NewReporterArticlePage() {
  const { profile } = await requireActiveReporter();
  const [districts, categories] = await Promise.all([
    getActiveDistricts(),
    getActiveCategories(),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E2E8F0] pb-4">
        <Link
          href="/reporter/articles"
          className="text-xs font-bold text-[#D71920] hover:underline"
        >
          ← Back to My Articles
        </Link>
        <div className="mt-2 border-l-4 border-[#D71920] pl-3">
          <h1 className="text-xl font-extrabold uppercase tracking-tight text-[#0B2D64] sm:text-2xl">
            Compose New Telugu Dispatch
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Write your story in Telugu, attach verified field photos or videos,
            and submit to the Owner for editorial review.
          </p>
        </div>
      </div>

      <ArticleEditorForm
        mode="create"
        districts={districts}
        categories={categories}
        defaultDistrictId={profile.assigned_district_id}
      />
    </div>
  );
}

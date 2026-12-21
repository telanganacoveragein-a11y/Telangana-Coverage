import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";
import { ProfileEditForm } from "@/components/reporter/ProfileEditForm";
import { getActiveDistricts } from "@/data/taxonomy";
import { requireActiveReporter } from "@/lib/auth/guards";

export default async function ReporterProfilePage() {
  const { profile } = await requireActiveReporter();
  const districts = await getActiveDistricts();
  const assignedDistrict = districts.find(
    (d) => d.id === profile.assigned_district_id
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-[#E2E8F0] pb-4">
        <div className="border-l-4 border-[#D71920] pl-3">
          <h1 className="text-xl font-extrabold uppercase tracking-tight text-[#0B2D64] sm:text-2xl">
            Reporter Profile
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Manage your public byline and newsroom contact details.
          </p>
        </div>
      </div>

      {/* Account Metadata Card */}
      <div className="grid grid-cols-1 gap-4 rounded border border-[#E2E8F0] bg-white p-5 sm:grid-cols-3 sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Email Address
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-[#0B2D64]">
            {profile.email}
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Role
          </p>
          <span className="mt-1 inline-block rounded bg-[#D71920]/10 px-2.5 py-0.5 text-xs font-bold uppercase text-[#D71920]">
            {profile.role}
          </span>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Assigned District
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0B2D64]">
            {assignedDistrict
              ? `${assignedDistrict.name_en} (${assignedDistrict.name_te})`
              : "All Districts / State"}
          </p>
        </div>
      </div>

      <ProfileEditForm
        initialFullName={profile.full_name}
        initialFullNameTe={profile.full_name_te ?? ""}
        initialAvatarUrl={profile.avatar_url ?? ""}
        initialPhone={profile.phone ?? ""}
        initialBio={profile.bio ?? ""}
      />

      <ChangePasswordCard />
    </div>
  );
}

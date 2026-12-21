import Link from "next/link";
import { getActiveDistricts } from "@/data/taxonomy";
import type { Locale } from "@/i18n/config";
import { TELANGANA_DISTRICTS } from "@/lib/constants/telangana";
import type { District } from "@/types/database";

interface DistrictBarProps {
  locale: Locale;
  districts?: District[];
}

export async function DistrictBar({ locale, districts: initialDistricts }: DistrictBarProps) {
  const dbDistricts = initialDistricts ?? (await getActiveDistricts());
  const districts = dbDistricts.length > 0 ? dbDistricts : TELANGANA_DISTRICTS;

  return (
    <div
      aria-label="33 Telangana Districts quick bar"
      className="w-full max-w-full overflow-x-hidden border-b border-[#E2E8F0] bg-white"
    >
      <div className="mx-auto flex w-full max-w-[72rem] items-center gap-2 px-3 py-1.5 sm:px-4">
        <Link
          href={`/${locale}/districts`}
          prefetch={true}
          className="inline-flex min-h-[36px] shrink-0 items-center rounded bg-[#0B2D64] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#07214A] sm:min-h-0 sm:py-0.5"
        >
          33 Districts
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar scrollbar-hide">
          {districts.map((district) => (
            <Link
              key={district.slug}
              href={`/${locale}/districts/${district.slug}`}
              prefetch={true}
              lang="te"
              className="inline-flex min-h-[36px] shrink-0 items-center rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-[15px] font-medium text-[#0B2D64] whitespace-nowrap transition-colors hover:border-[#0B2D64] hover:bg-[#0B2D64] hover:text-white sm:min-h-0 sm:text-[16px]"
            >
              {district.name_te}
            </Link>
          ))}
        </div>

        <Link
          href={`/${locale}/districts`}
          className="hidden shrink-0 text-[11px] font-bold text-[#D71920] hover:underline sm:inline-block"
        >
          All
        </Link>
      </div>
    </div>
  );
}

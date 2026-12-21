"use client";

import { AuthorAvatar } from "@/components/shared/AuthorAvatar";
import type { Locale } from "@/i18n/config";

interface AuthorAttributionCardProps {
  name: string;
  avatarUrl: string | null;
  initials: string;
  roleLine: string;
  bio?: string | null;
  locale: Locale;
}

export function AuthorAttributionCard({
  name,
  avatarUrl,
  initials,
  roleLine,
  bio,
}: AuthorAttributionCardProps) {
  const cleanBio = bio?.trim() || "";

  return (
    <div className="mt-5 flex items-center gap-3 rounded-sm border border-[#E2E8F0] bg-[#F1F5F9]/70 p-3 sm:mt-6 sm:gap-3.5 sm:p-4">
      <AuthorAvatar
        name={name}
        avatarUrl={avatarUrl}
        initials={initials}
        size="md"
        className="border-[#E2E8F0]"
      />

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
          Reported By
        </p>
        <p lang="te" className="truncate text-sm font-extrabold text-[#0B2D64] sm:text-base">
          {name}
        </p>
        <p className="truncate text-xs font-medium text-[#475569]">
          {roleLine}
        </p>
        {cleanBio && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
            {cleanBio}
          </p>
        )}
      </div>
    </div>
  );
}

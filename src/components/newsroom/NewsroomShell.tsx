"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { HtmlLangSync } from "@/components/seo/HtmlLangSync";
import { AuthorAvatar } from "@/components/shared/AuthorAvatar";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { cn } from "@/lib/utils/cn";
import type { Profile } from "@/types/database";

export interface NewsroomNavItem {
  label: string;
  href: string;
}

interface NewsroomShellProps {
  portalTitle: string;
  roleLabel: string;
  sidebarLabel?: string;
  brandNameEn?: string;
  brandNameTe?: string;
  dashboardHref: string;
  profile: Profile;
  navItems: NewsroomNavItem[];
  signOutAction: () => Promise<void>;
  children: ReactNode;
}

export function NewsroomShell({
  portalTitle,
  roleLabel,
  sidebarLabel,
  brandNameTe = "తెలంగాణ కవరేజ్",
  dashboardHref,
  profile,
  navItems,
  signOutAction,
  children,
}: NewsroomShellProps) {
  const pathname = usePathname();

  const activeHref = navItems.reduce<string | null>((best, item) => {
    const matches =
      pathname === item.href ||
      (item.href !== dashboardHref &&
        item.href !== "/admin/dashboard" &&
        item.href !== "/reporter/dashboard" &&
        pathname.startsWith(`${item.href}/`));

    if (!matches) return best;
    if (!best || item.href.length > best.length) return item.href;
    return best;
  }, null);

  function isItemActive(href: string) {
    return activeHref === href;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#1E293B]">
      <HtmlLangSync locale="en" />
      {/* Top Command Header (#0B2D64 Brand Navy) */}
      <header className="sticky top-0 z-40 border-b-2 border-[#D71920] bg-[#0B2D64] text-white">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link
              href={dashboardHref}
              prefetch={true}
              className="flex min-w-0 items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD43B]"
            >
              <div className="shrink-0 rounded-sm bg-white px-2.5 py-1">
                <Image
                  src="/images/telangana-coverage-logo.png"
                  alt="Telangana Coverage - తెలంగాణ కవరేజ్"
                  width={220}
                  height={63}
                  priority
                  className="h-8 w-auto object-contain sm:h-9"
                />
              </div>
              <div className="hidden min-w-0 sm:block">
                <span className="block truncate text-xs font-extrabold uppercase tracking-wider text-white">
                  {portalTitle}
                </span>
                <span
                  lang="te"
                  className="block truncate text-[11px] font-medium text-[#FFD43B]"
                >
                  {brandNameTe}
                </span>
              </div>
            </Link>

            <span className="hidden items-center gap-1.5 rounded border border-white/15 bg-[#07214A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFD43B] md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D71920]" />
              {roleLabel}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2.5 lg:flex">
              <div className="text-right">
                <p className="text-xs font-semibold text-white">
                  {profile.full_name}
                </p>
                <p className="text-[11px] text-white/75">
                  {profile.designation?.trim() || profile.email}
                </p>
              </div>
              <AuthorAvatar
                name={profile.full_name}
                avatarUrl={profile.avatar_url}
                size="sm"
                className="h-8 w-8 border-white/25 bg-[#07214A] text-xs text-white"
              />
            </div>

            <Link
              href="/te"
              className="inline-flex min-h-[36px] items-center rounded border border-white/25 bg-[#07214A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FFD43B] hover:text-[#FFD43B]"
            >
              View Live Site
            </Link>

            <form action={signOutAction}>
              <SubmitButton
                pendingLabel="Signing out..."
                className="inline-flex min-h-[36px] items-center rounded border border-[#D71920] bg-[#D71920] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#B01218]"
              >
                Sign Out
              </SubmitButton>
            </form>
          </div>
        </div>

        {/* Mobile / Tablet Role Strip */}
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-1.5 text-[11px] text-white/85 md:hidden">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#FFD43B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D71920]" />
            {roleLabel}
          </span>
          <span className="truncate pl-3 text-white/80">
            {profile.full_name}
          </span>
        </div>
      </header>

      {/* Mobile & Tablet Horizontal Scrollable Tab Strip */}
      <nav
        aria-label="Portal Navigation"
        className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-[#E2E8F0] bg-white px-4 lg:hidden sm:px-6"
      >
        {navItems.map((item) => {
          const isActive = isItemActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={cn(
                "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap border-b-2 px-3 py-2 text-xs transition-colors",
                isActive
                  ? "border-[#D71920] bg-[#D71920]/10 font-bold text-[#0B2D64]"
                  : "border-transparent font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0B2D64]"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Body Grid: Desktop Brand Navy Sidebar Rail + Main Desk Workspace */}
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#07214A] text-white lg:flex">
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD43B]">
              {sidebarLabel || roleLabel}
            </p>
            <p className="mt-0.5 text-xs font-bold text-white">
              {portalTitle}
            </p>
          </div>

          <nav
            aria-label="Sidebar Navigation"
            className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3"
          >
            {navItems.map((item) => {
              const isActive = isItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={cn(
                    "flex items-center border-l-4 px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "border-[#FFD43B] bg-[#D71920] font-bold text-white"
                      : "border-transparent font-medium text-white/85 hover:bg-[#0B2D64] hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 border-t border-white/10 bg-[#0B2D64]/60 p-4">
            <AuthorAvatar
              name={profile.full_name}
              avatarUrl={profile.avatar_url}
              size="sm"
              className="h-9 w-9 border-white/25 bg-white text-xs text-[#0B2D64]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFD43B]">
                Signed In As
              </p>
              <p className="truncate text-sm font-bold text-white">
                {profile.full_name}
              </p>
              <p className="truncate text-xs text-white/75">
                {profile.designation?.trim() || profile.email}
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1320px] space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

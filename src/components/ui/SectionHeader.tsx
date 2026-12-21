import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface SectionHeaderProps {
  title: string;
  icon?: ReactNode;
  variant?: "red" | "navy" | "bar-red" | "bar-navy";
  viewAllHref?: string;
  viewAllLabel?: string;
  rightSlot?: ReactNode;
  lang?: string;
  className?: string;
}

export function SectionHeader({
  title,
  icon,
  variant = "red",
  viewAllHref,
  viewAllLabel,
  rightSlot,
  lang,
  className,
}: SectionHeaderProps) {
  const isBar = variant === "bar-red" || variant === "bar-navy";
  const isNavy = variant === "navy" || variant === "bar-navy";
  const isTelugu = lang === "te";

  if (isBar) {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-2 rounded-t-sm px-3 py-2 text-white",
          isNavy ? "bg-[#0B2D64]" : "bg-[#D71920]",
          className
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {icon && (
            <span
              aria-hidden="true"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white"
            >
              {icon}
            </span>
          )}
          <h2
            lang={lang}
            className={cn(
              "truncate text-xs uppercase tracking-wider text-white sm:text-sm",
              isTelugu
                ? "font-telugu font-telugu-heading font-normal [font-synthesis-weight:none]"
                : "font-extrabold"
            )}
          >
            {title}
          </h2>
        </div>

        {rightSlot ? (
          <div className="shrink-0">{rightSlot}</div>
        ) : (
          viewAllHref &&
          viewAllLabel && (
            <Link
              href={viewAllHref}
              prefetch={true}
              className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold uppercase tracking-wide text-white transition-colors hover:text-[#FFD43B] hover:underline"
            >
              <span>{viewAllLabel}</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          )
        )}
      </div>
    );
  }

  return (
    <div
      className={cn("flex items-center gap-2.5", className)}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-white sm:h-8 sm:w-8",
            isNavy ? "bg-[#0B2D64]" : "bg-[#D71920]"
          )}
        >
          {icon}
        </span>
      )}

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <h2
          lang={lang}
          className={cn(
            "shrink-0 text-[15px] uppercase tracking-tight text-[#0B2D64] sm:text-lg",
            isTelugu
              ? "font-telugu font-telugu-heading font-normal [font-synthesis-weight:none]"
              : "font-extrabold"
          )}
        >
          {title}
        </h2>

        <span
          aria-hidden="true"
          className="relative hidden h-[1.5px] flex-1 bg-[#E2E8F0] sm:block"
        >
          <span
            className={cn(
              "absolute inset-y-0 left-0 w-10",
              isNavy ? "bg-[#0B2D64]" : "bg-[#D71920]"
            )}
          />
        </span>
        <span
          aria-hidden="true"
          className="h-[1.5px] flex-1 bg-[#E2E8F0] sm:hidden"
        />
      </div>

      {rightSlot ? (
        <div className="shrink-0">{rightSlot}</div>
      ) : (
        viewAllHref &&
        viewAllLabel && (
          <Link
            href={viewAllHref}
            prefetch={true}
            className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold uppercase tracking-wide text-[#D71920] transition-colors hover:text-[#B01218] hover:underline"
          >
            <span>{viewAllLabel}</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        )
      )}
    </div>
  );
}

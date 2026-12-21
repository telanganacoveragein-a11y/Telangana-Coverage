import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface SectionHeaderProps {
  title: string;
  href?: string;
  viewAllLabel?: string;
  variant?: "red" | "navy";
  className?: string;
}

export function SectionHeader({
  title,
  href,
  viewAllLabel,
  variant = "red",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded px-3 py-2 text-white",
        variant === "navy" ? "bg-[#0B2D64]" : "bg-[#D71920]",
        className
      )}
    >
      <h2 className="text-sm font-extrabold uppercase tracking-wider text-white sm:text-base">
        {title}
      </h2>

      {href && viewAllLabel && (
        <Link
          href={href}
          className="shrink-0 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:text-[#FFD43B] hover:underline"
        >
          {viewAllLabel}
        </Link>
      )}
    </div>
  );
}

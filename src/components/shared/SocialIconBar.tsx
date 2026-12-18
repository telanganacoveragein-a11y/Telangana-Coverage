import Link from "next/link";
import type { ReactNode } from "react";
import {
  FacebookLineIcon,
  InstagramLineIcon,
  SOCIAL_TILE_BASE_CLASSES,
  SOCIAL_TILE_SIZE_CLASSES,
  WhatsAppLineIcon,
  XLineIcon,
  YouTubeLineIcon,
} from "@/components/shared/social-icons";
import type { SiteSocialLinks } from "@/data/site-settings";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_WHATSAPP_CHANNEL_URL,
  DEFAULT_YOUTUBE_CHANNEL_URL,
} from "@/lib/constants/social";
import { cn } from "@/lib/utils/cn";

interface SocialIconBarProps {
  links: SiteSocialLinks;
  locale: Locale;
  variant?: "light" | "dark" | "navy" | "colored";
  size?: "bar" | "compact";
  className?: string;
}

interface SocialPlatformItem {
  key: keyof SiteSocialLinks;
  labelEn: string;
  coloredClass: string;
  icon: ReactNode;
}

const SOCIAL_ITEMS: ReadonlyArray<SocialPlatformItem> = [
  {
    key: "whatsappUrl",
    labelEn: "WhatsApp",
    coloredClass:
      "bg-[#25D366] text-white hover:bg-[#1EB956] border border-white/20",
    icon: <WhatsAppLineIcon />,
  },
  {
    key: "facebookUrl",
    labelEn: "Facebook",
    coloredClass:
      "bg-[#1877F2] text-white hover:bg-[#1464D0] border border-white/20",
    icon: <FacebookLineIcon />,
  },
  {
    key: "instagramUrl",
    labelEn: "Instagram",
    coloredClass:
      "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white hover:opacity-90 border border-white/20",
    icon: <InstagramLineIcon />,
  },
  {
    key: "youtubeChannelUrl",
    labelEn: "YouTube",
    coloredClass:
      "bg-[#FF0000] text-white hover:bg-[#D90000] border border-white/20",
    icon: <YouTubeLineIcon />,
  },
  {
    key: "twitterUrl",
    labelEn: "X (Twitter)",
    coloredClass:
      "bg-[#18181B] text-white hover:bg-black border border-white/25",
    icon: <XLineIcon />,
  },
];

export function SocialIconBar({
  links,
  locale,
  variant = "light",
  size = "bar",
  className,
}: SocialIconBarProps) {
  const baseSizeClass =
    size === "compact"
      ? "h-6 w-6 rounded-full [&_svg]:h-3.5 [&_svg]:w-3.5"
      : "h-8 w-8 rounded-full [&_svg]:h-4 [&_svg]:w-4";

  return (
    <div
      className={cn("flex flex-wrap items-center gap-1.5", className)}
      aria-label="Social media links"
    >
      {SOCIAL_ITEMS.map((item) => {
        const rawHref = links[item.key]?.trim();
        const effectiveHref =
          rawHref && rawHref !== "#"
            ? rawHref
            : item.key === "youtubeChannelUrl"
              ? DEFAULT_YOUTUBE_CHANNEL_URL
              : item.key === "whatsappUrl"
                ? DEFAULT_WHATSAPP_CHANNEL_URL
                : null;
        const platformName = item.labelEn;

        const tileClass = cn(
          "inline-flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
          variant === "colored"
            ? cn(item.coloredClass, baseSizeClass)
            : variant === "navy"
              ? cn(
                  "rounded border border-white/20 bg-white/10 text-white hover:border-[#D71920] hover:bg-[#D71920]",
                  size === "compact"
                    ? SOCIAL_TILE_SIZE_CLASSES.compact
                    : SOCIAL_TILE_SIZE_CLASSES.bar
                )
              : variant === "dark"
                ? cn(
                    "rounded border border-zinc-700 bg-zinc-800 text-zinc-100 hover:border-[#D71920] hover:bg-[#D71920] hover:text-white",
                    size === "compact"
                      ? SOCIAL_TILE_SIZE_CLASSES.compact
                      : SOCIAL_TILE_SIZE_CLASSES.bar
                  )
                : cn(
                    SOCIAL_TILE_BASE_CLASSES,
                    size === "compact"
                      ? SOCIAL_TILE_SIZE_CLASSES.compact
                      : SOCIAL_TILE_SIZE_CLASSES.bar
                  )
        );

        if (!effectiveHref) {
          const fallbackLabel = `Connect with Telangana Coverage (${platformName})`;
          return (
            <Link
              key={item.key}
              href={`/${locale}/contact`}
              aria-label={fallbackLabel}
              title={fallbackLabel}
              className={tileClass}
            >
              {item.icon}
            </Link>
          );
        }

        const activeLabel = `Telangana Coverage on ${platformName}`;

        return (
          <a
            key={item.key}
            href={effectiveHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={activeLabel}
            title={activeLabel}
            className={tileClass}
          >
            {item.icon}
          </a>
        );
      })}
    </div>
  );
}

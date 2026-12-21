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
  variant?: "light" | "dark" | "topbar";
  size?: "bar" | "compact";
  className?: string;
}

interface SocialPlatformItem {
  key: keyof SiteSocialLinks;
  labelEn: string;
  icon: ReactNode;
}

const SOCIAL_ITEMS: ReadonlyArray<SocialPlatformItem> = [
  {
    key: "facebookUrl",
    labelEn: "Facebook",
    icon: <FacebookLineIcon />,
  },
  {
    key: "instagramUrl",
    labelEn: "Instagram",
    icon: <InstagramLineIcon />,
  },
  {
    key: "whatsappUrl",
    labelEn: "WhatsApp",
    icon: <WhatsAppLineIcon />,
  },
  {
    key: "twitterUrl",
    labelEn: "X (Twitter)",
    icon: <XLineIcon />,
  },
  {
    key: "youtubeChannelUrl",
    labelEn: "YouTube",
    icon: <YouTubeLineIcon />,
  },
];

export function SocialIconBar({
  links,
  locale,
  variant = "light",
  size = "bar",
  className,
}: SocialIconBarProps) {
  const tileClass =
    variant === "topbar"
      ? "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white/90 transition-colors hover:border-[#D71920] hover:bg-[#D71920] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD43B]"
      : cn(
          variant === "dark"
            ? "inline-flex items-center justify-center rounded border border-white/25 bg-[#0B2D64] text-white transition-colors hover:border-[#D71920] hover:bg-[#D71920] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            : SOCIAL_TILE_BASE_CLASSES,
          size === "compact"
            ? SOCIAL_TILE_SIZE_CLASSES.compact
            : SOCIAL_TILE_SIZE_CLASSES.bar
        );

  return (
    <div
      className={cn(
        "flex items-center gap-1.5",
        variant === "topbar" ? "shrink-0 flex-nowrap" : "flex-wrap",
        className
      )}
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

import type { Metadata } from "next";
import {
  IBM_Plex_Sans,
  Mallanna,
  Mandali,
  Noto_Sans_Telugu,
  Ramabhadra,
  Source_Sans_3,
} from "next/font/google";
import "@/app/globals.css";
import {
  buildSocialOpenGraphImage,
  resolvePublicSiteUrl,
} from "@/lib/utils/og-image";

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-source-sans-3",
  display: "swap",
  preload: true,
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
  preload: false,
});

const ramabhadra = Ramabhadra({
  subsets: ["telugu", "latin"],
  weight: "400",
  variable: "--font-ramabhadra",
  display: "swap",
  preload: true,
});

const mandali = Mandali({
  subsets: ["telugu", "latin"],
  weight: "400",
  variable: "--font-mandali",
  display: "swap",
  preload: true,
});

const mallanna = Mallanna({
  subsets: ["telugu", "latin"],
  weight: "400",
  variable: "--font-mallanna",
  display: "swap",
  preload: false,
});

const notoSansTelugu = Noto_Sans_Telugu({
  subsets: ["telugu", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-telugu",
  display: "swap",
  preload: true,
});

const siteUrl = resolvePublicSiteUrl();
const defaultOgImage = buildSocialOpenGraphImage(
  null,
  "Telangana Coverage",
  siteUrl
);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: "/manifest.webmanifest",
  title: "Telangana Coverage | Latest News, 33 Districts & Live TV",
  description:
    "Latest Telangana Telugu news across all 33 districts — Politics, Hyderabad, Crime, Agriculture, Education, Jobs, and Live TV.",
  icons: {
    icon: [
      { url: "/icon", sizes: "64x64", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Telangana Coverage | Latest News, 33 Districts & Live TV",
    description:
      "Latest Telangana Telugu news across all 33 districts — Politics, Hyderabad, Crime, Agriculture, Education, Jobs, and Live TV.",
    url: siteUrl,
    siteName: "Telangana Coverage",
    type: "website",
    images: [defaultOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Telangana Coverage | Latest News, 33 Districts & Live TV",
    description:
      "Latest Telangana Telugu news across all 33 districts — Politics, Hyderabad, Crime, Agriculture, Education, Jobs, and Live TV.",
    images: [{ url: defaultOgImage.url, alt: "Telangana Coverage" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="te"
      suppressHydrationWarning
      className={`${sourceSans3.variable} ${ibmPlexSans.variable} ${ramabhadra.variable} ${mandali.variable} ${mallanna.variable} ${notoSansTelugu.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-tc-white text-[#0B2D64] font-sans antialiased"
      >
        {children}
      </body>
    </html>
  );
}

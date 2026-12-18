import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { FooterSkylineSilhouette } from "@/components/layout/HeritageAccents";
import { AdSlot } from "@/components/shared/AdSlot";
import { ScrollToTopButton } from "@/components/shared/ScrollToTopButton";
import { SocialIconBar } from "@/components/shared/SocialIconBar";
import { getPublicSiteSettings } from "@/data/site-settings";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_CONTACT_PHONE,
  formatTelHref,
} from "@/lib/constants/social";
import type { Category } from "@/types/database";

interface FooterProps {
  locale: Locale;
  categories?: Category[];
}

export async function Footer({ locale, categories: _categories }: FooterProps) {
  void _categories;
  const currentYear = new Date().getFullYear();
  const siteSettings = await getPublicSiteSettings();

  const contactEmail = siteSettings.contactEmail || DEFAULT_CONTACT_EMAIL;
  const contactPhone = siteSettings.contactPhone || DEFAULT_CONTACT_PHONE;

  return (
    <footer className="mt-10 border-t-4 border-[#D71920] bg-[#0B2545] text-white">
      {/* Footer Leaderboard Ad Slot */}
      <div className="border-b border-white/10 bg-[#081D38]">
        <div className="mx-auto w-full max-w-[1320px] px-4 py-4 sm:px-6 lg:px-8">
          <AdSlot placement="footer_banner" locale={locale} />
        </div>
      </div>

      {/* Main 3-Column Deep Navy Footer with Subtle White Skyline Silhouette */}
      <div className="relative overflow-hidden bg-[#0B2545]">
        <FooterSkylineSilhouette className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full select-none text-white opacity-[0.07]" />

        <div className="relative z-10 mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
          {/* Left Column: మమ్మల్ని సంప్రదించండి */}
          <div className="space-y-3">
            <h3
              lang="te"
              className="inline-block border-b-2 border-[#D71920] pb-1.5 text-base font-extrabold text-white"
            >
              మమ్మల్ని సంప్రదించండి
            </h3>

            <div className="space-y-2 text-xs sm:text-sm text-blue-100">
              <p className="flex items-center gap-2">
                <Mail
                  className="h-4 w-4 shrink-0 text-[#FACC15]"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${contactEmail}`}
                  className="break-all font-medium hover:text-white hover:underline"
                >
                  {contactEmail}
                </a>
              </p>

              <p className="flex items-center gap-2">
                <Phone
                  className="h-4 w-4 shrink-0 text-[#FACC15]"
                  aria-hidden="true"
                />
                <a
                  href={formatTelHref(contactPhone)}
                  className="font-semibold hover:text-white hover:underline"
                >
                  {contactPhone}
                </a>
              </p>

              {siteSettings.officeAddress && (
                <p className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]"
                    aria-hidden="true"
                  />
                  <span>{siteSettings.officeAddress}</span>
                </p>
              )}
            </div>
          </div>

          {/* Center Column: TELANGANA COVERAGE + Gold/Yellow Telugu Tagline */}
          <div className="flex flex-col items-start justify-center space-y-2.5 md:items-center md:text-center">
            <Link
              href={`/${locale}`}
              className="text-xl font-extrabold tracking-wide text-white hover:text-[#FACC15] sm:text-2xl"
            >
              TELANGANA COVERAGE
            </Link>
            <p
              lang="te"
              className="text-sm font-bold tracking-wide text-[#FACC15] sm:text-base"
            >
              ప్రజల గొంతుక.. ప్రజల కోసం..
            </p>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-2 text-xs text-blue-200 md:justify-center">
              <Link
                href={`/${locale}/about`}
                className="hover:text-white hover:underline"
              >
                About Us
              </Link>
              <Link
                href={`/${locale}/privacy`}
                className="hover:text-white hover:underline"
              >
                Privacy Policy
              </Link>
              <Link
                href={`/${locale}/terms`}
                className="hover:text-white hover:underline"
              >
                Terms
              </Link>
              <Link
                href={`/${locale}/editorial-policy`}
                className="hover:text-white hover:underline"
              >
                Editorial Policy
              </Link>
              <Link
                href={`/${locale}/grievance`}
                className="hover:text-white hover:underline"
              >
                Grievance Redressal
              </Link>
              <Link
                href={`/${locale}/contact`}
                className="hover:text-white hover:underline"
              >
                Contact Us
              </Link>
              <Link
                href="/reporter/login"
                className="hover:text-white hover:underline"
              >
                Reporter
              </Link>
              <Link
                href="/admin/login"
                className="hover:text-white hover:underline"
              >
                Admin
              </Link>
            </div>
          </div>

          {/* Right Column: Follow Us : */}
          <div className="flex flex-col items-start space-y-3 md:items-end">
            <h3 className="inline-block border-b-2 border-[#D71920] pb-1.5 text-base font-extrabold text-white">
              Follow Us :
            </h3>

            <SocialIconBar
              links={siteSettings.social}
              locale={locale}
              variant="colored"
              size="bar"
            />

            <div className="pt-1">
              <ScrollToTopButton locale={locale} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Strip in Deep Red */}
      <div className="bg-[#D71920] text-white">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-3 text-xs font-semibold sm:flex-row sm:px-6 lg:px-8">
          <p className="text-center sm:text-left">
            © {currentYear} Telangana Coverage. All Rights Reserved.
          </p>
          <p className="text-center sm:text-right text-red-100">
            Designed for a Better Telangana
          </p>
        </div>
      </div>
    </footer>
  );
}

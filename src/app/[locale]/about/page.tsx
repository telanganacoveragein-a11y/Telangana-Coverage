import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd } from "@/components/shared/BreadcrumbJsonLd";
import { getPublicSiteSettings } from "@/data/site-settings";
import { isValidLocale } from "@/i18n/config";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_CONTACT_PHONE,
  formatTelHref,
} from "@/lib/constants/social";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: "About Us | Telangana Coverage",
    description:
      "An independent digital newsroom dedicated to verified Telugu journalism across all 33 districts of Telangana.",
    alternates: {
      canonical: `/${locale}/about`,
      languages: {
        "te-IN": "/te/about",
      },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const pageTitle = "About Telangana Coverage";

  let contactEmail = DEFAULT_CONTACT_EMAIL;
  let contactPhone = DEFAULT_CONTACT_PHONE;
  let officeAddress = "Hyderabad, Telangana, India";
  let grievanceOfficerName = "Rathnam Salavadi";

  try {
    const siteSettings = await getPublicSiteSettings();
    if (siteSettings?.contactEmail) {
      contactEmail = siteSettings.contactEmail;
    }
    if (siteSettings?.contactPhone) {
      contactPhone = siteSettings.contactPhone;
    }
    if (siteSettings?.officeAddress) {
      officeAddress = siteSettings.officeAddress;
    }
    if (siteSettings?.grievanceOfficerName) {
      grievanceOfficerName = siteSettings.grievanceOfficerName;
    }
  } catch {
    // Use fallback contact info
  }

  return (
    <div className="mx-auto w-full max-w-[72rem] px-3 py-6 sm:px-4 sm:py-8">
      <div className="max-w-4xl space-y-6 sm:space-y-8">
        <BreadcrumbJsonLd
          items={[
            { name: "Home", path: `/${locale}` },
            { name: pageTitle, path: `/${locale}/about` },
          ]}
        />

        <div className="border-b-2 border-tc-red pb-4">
          <div className="text-xs text-[#475569]">
            <Link href={`/${locale}`} className="hover:text-tc-red">
              Home
            </Link>{" "}
            / <span>{pageTitle}</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-[#0B2D64] sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-2 text-base text-[#475569]">
            An independent digital newsroom dedicated to verified Telugu
            journalism across all 33 districts of Telangana.
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Last updated: December 2026 • Telangana Coverage (telanganacoverage.in)
          </p>
        </div>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-[#E2E8F0] bg-tc-white p-5">
            <h2 className="text-lg font-bold text-[#0B2D64]">
              Our Editorial Mission
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              From rural mandals to Greater Hyderabad, our mission is to deliver
              accurate, timely, and unbiased Telugu reporting to readers across
              Telangana.
            </p>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-tc-white p-5">
            <h2 className="text-lg font-bold text-[#0B2D64]">
              Editorial Standards
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Every dispatch filed by our district correspondents undergoes
              multi-stage editorial review and fact verification before
              publication.
            </p>
          </div>
        </section>

        <section className="rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-6">
          <h2 className="text-lg font-bold text-[#0B2D64]">
            Connect With Our Newsroom
          </h2>
          <p className="mt-2 text-sm text-[#475569]">
            Have a local news tip, correction request, or reader feedback? Reach
            our editorial desk directly.
          </p>
          <p className="mt-2 text-xs text-[#475569]">
            Founder &amp; Grievance Redressal Officer: {grievanceOfficerName} •{" "}
            <a
              href={`mailto:${contactEmail}`}
              className="font-medium text-tc-red hover:underline"
            >
              {contactEmail}
            </a>{" "}
            •{" "}
            <a
              href={formatTelHref(contactPhone)}
              className="font-medium text-tc-red hover:underline"
            >
              {contactPhone}
            </a>{" "}
            • {officeAddress}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/contact`}
              className="inline-block rounded bg-tc-red px-5 py-2.5 text-sm font-semibold text-tc-white transition-colors hover:bg-tc-red-dark"
            >
              Contact &amp; Send Feedback
            </Link>
            <Link
              href={`/${locale}/grievance`}
              className="inline-block rounded border border-[#E2E8F0] bg-tc-white px-5 py-2.5 text-sm font-semibold text-[#0B2D64] transition-colors hover:border-tc-red hover:text-tc-red"
            >
              Grievance Redressal
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export type PublicIssueStatus =
  | "pending"
  | "in_review"
  | "published"
  | "resolved";

export const PUBLIC_ISSUE_STATUSES: ReadonlyArray<PublicIssueStatus> = [
  "pending",
  "in_review",
  "published",
  "resolved",
];

export const PUBLIC_ISSUE_STATUS_META: Record<
  PublicIssueStatus,
  {
    labelTe: string;
    labelEn: string;
    badgeClass: string;
  }
> = {
  pending: {
    labelTe: "పెండింగ్‌లో ఉంది",
    labelEn: "Pending",
    badgeClass: "bg-amber-100 text-amber-900 border border-amber-300",
  },
  in_review: {
    labelTe: "పరిశీలనలో ఉంది",
    labelEn: "In Review",
    badgeClass: "bg-blue-100 text-blue-900 border border-blue-300",
  },
  published: {
    labelTe: "ప్రచురించబడింది",
    labelEn: "Published",
    badgeClass: "bg-purple-100 text-purple-900 border border-purple-300",
  },
  resolved: {
    labelTe: "పరిష్కరించబడింది",
    labelEn: "Resolved",
    badgeClass: "bg-emerald-100 text-emerald-900 border border-emerald-300",
  },
};

export interface PublicIssueDistrictRef {
  id?: string;
  name_te: string;
  name_en: string;
  slug: string;
}

export interface TrackedPublicIssue {
  tracking_id: string;
  title: string;
  district: PublicIssueDistrictRef | null;
  location_detail: string;
  status: PublicIssueStatus;
  admin_note: string | null;
  updated_at: string;
}

export interface ResolvedPublicIssue {
  id: string;
  tracking_id: string;
  title: string;
  description: string;
  district: PublicIssueDistrictRef | null;
  location_detail: string;
  evidence_url: string | null;
  status: PublicIssueStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

export const TRACKING_ID_REGEX = /^TC-\d{4}-\d{4}$/;

export function normalizeTrackingId(raw: string): string {
  return raw.trim().toUpperCase();
}

import type {
  PublicIssueDistrictRef,
  PublicIssueStatus,
} from "@/lib/issues/constants";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export interface AdminPublicIssueRow {
  id: string;
  tracking_id: string;
  is_anonymous: boolean;
  reporter_name: string | null;
  reporter_phone: string | null;
  district_id: string | null;
  district: PublicIssueDistrictRef | null;
  location_detail: string;
  title: string;
  description: string;
  evidence_url: string | null;
  status: PublicIssueStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

interface RawAdminIssueRow extends Omit<AdminPublicIssueRow, "district"> {
  district: PublicIssueDistrictRef | PublicIssueDistrictRef[] | null;
}

export async function getAdminPublicIssuesList(
  statusFilter: string = "all"
): Promise<AdminPublicIssueRow[]> {
  try {
    const supabase = isServiceRoleConfigured()
      ? createAdminClient()
      : await createClient();

    let query = supabase
      .from("public_issues")
      .select(
        `
        id,
        tracking_id,
        is_anonymous,
        reporter_name,
        reporter_phone,
        district_id,
        location_detail,
        title,
        description,
        evidence_url,
        status,
        admin_note,
        created_at,
        updated_at,
        district:districts ( id, name_te, name_en, slug )
      `
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (
      statusFilter === "pending" ||
      statusFilter === "in_review" ||
      statusFilter === "published" ||
      statusFilter === "resolved"
    ) {
      query = query.eq("status", statusFilter);
    }

    const { data, error } = await query;

    if (error || !data) {
      if (error) {
        console.error("[admin/getAdminPublicIssuesList] Query error:", error);
      }
      return [];
    }

    return (data as unknown as RawAdminIssueRow[]).map((row) => ({
      ...row,
      district: Array.isArray(row.district)
        ? (row.district[0] ?? null)
        : row.district,
    }));
  } catch {
    return [];
  }
}

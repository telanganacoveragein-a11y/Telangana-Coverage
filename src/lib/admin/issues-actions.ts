"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminActionResult } from "@/lib/admin/actions";
import { formatAdminError } from "@/lib/admin/error-utils";
import { requireOwner } from "@/lib/auth/guards";
import { createAdminClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const updatePublicIssueSchema = z.object({
  issueId: z.string().uuid("Invalid issue ID."),
  status: z.enum(["pending", "in_review", "published", "resolved"]),
  adminNote: z.string().trim().max(1500, "Admin note is too long.").optional().default(""),
});

async function getIssuesAdminDb() {
  return isServiceRoleConfigured() ? createAdminClient() : await createClient();
}

function revalidateIssuesPaths() {
  revalidatePath("/admin/issues");
  revalidatePath("/te/issues");
  revalidatePath("/en/issues");
}

export async function updatePublicIssueAction(
  input: z.input<typeof updatePublicIssueSchema>
): Promise<AdminActionResult> {
  try {
    const { user } = await requireOwner();
    const parsed = updatePublicIssueSchema.safeParse(input);
    if (!parsed.success) {
      return {
        status: "error",
        message: parsed.error.issues[0]?.message || "Invalid issue update payload.",
      };
    }

    const { issueId, status, adminNote } = parsed.data;
    const supabase = await getIssuesAdminDb();

    const { data: updated, error } = await supabase
      .from("public_issues")
      .update({
        status,
        admin_note: adminNote || null,
      })
      .eq("id", issueId)
      .select("id, tracking_id")
      .maybeSingle();

    if (error || !updated) {
      return {
        status: "error",
        message: error?.message || "Public issue not found.",
      };
    }

    try {
      await supabase.from("audit_logs").insert({
        actor_id: user.id,
        action: "public_issue.updated",
        entity_type: "public_issue",
        entity_id: issueId,
        metadata: {
          tracking_id: updated.tracking_id,
          status,
        },
      });
    } catch {
      // Non-fatal audit logging
    }

    revalidateIssuesPaths();

    return {
      status: "success",
      message: `Updated ${updated.tracking_id} to "${status}".`,
    };
  } catch (err) {
    return {
      status: "error",
      message: formatAdminError(err, "Unable to update public issue."),
    };
  }
}

export async function deletePublicIssueAction(
  issueId: string
): Promise<AdminActionResult> {
  try {
    const { user } = await requireOwner();
    if (!z.string().uuid().safeParse(issueId).success) {
      return { status: "error", message: "Invalid issue ID." };
    }

    const supabase = await getIssuesAdminDb();
    const { error } = await supabase
      .from("public_issues")
      .delete()
      .eq("id", issueId);

    if (error) {
      return {
        status: "error",
        message: error.message || "Failed to delete public issue.",
      };
    }

    try {
      await supabase.from("audit_logs").insert({
        actor_id: user.id,
        action: "public_issue.deleted",
        entity_type: "public_issue",
        entity_id: issueId,
        metadata: {},
      });
    } catch {
      // Non-fatal audit logging
    }

    revalidateIssuesPaths();

    return {
      status: "success",
      message: "Public issue deleted.",
    };
  } catch (err) {
    return {
      status: "error",
      message: formatAdminError(err, "Unable to delete public issue."),
    };
  }
}

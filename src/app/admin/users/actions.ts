"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/authGuard";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";

const ALLOWED_ROLES = ["superadmin", "admin", "editor", "writer", "contributor"];

export async function updateMemberRoleAction(userId: string, role: string) {
  const caller = await requireAdmin();
  if (!["superadmin", "admin"].includes(caller.role)) {
    return { error: "Only admins can update team roles." };
  }

  const nextRole = role.toLowerCase();
  if (!ALLOWED_ROLES.includes(nextRole)) {
    return { error: "Invalid role." };
  }

  if (nextRole === "superadmin" && caller.role !== "superadmin") {
    return { error: "Only a superadmin can assign the superadmin role." };
  }

  const admin = getServerSupabaseAdmin();
  const { error } = await admin
    .from("profiles")
    .update({ role: nextRole, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (error) return { error: error.message };

  await admin.auth.admin.updateUserById(userId, {
    user_metadata: { role: nextRole },
  });

  revalidatePath("/admin/users");
  return { success: true };
}

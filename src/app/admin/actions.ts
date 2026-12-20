"use server";

import { getServerSupabase, getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { requireAdmin } from "@/lib/authGuard";
import { redirect } from "next/navigation";

export interface RegisterAdminInput {
  name: string;
  email: string;
  password: string;
  role?: string;
}

const ASSIGNABLE_ROLES = ["admin", "editor", "author", "writer", "contributor"];

/**
 * SECURED server action to create a new admin/editorial account.
 * ONLY an already-authenticated superadmin or admin can invoke this.
 * Public sign-up is strictly disabled.
 */
export async function registerAdminAccountAction(input: RegisterAdminInput) {
  const caller = await requireAdmin();

  if (!["superadmin", "admin"].includes(caller.role)) {
    return { error: "Forbidden: only admins can create new team accounts." };
  }

  const { name, email, password, role = "editor" } = input;

  if (!email || !password || !name) {
    return { error: "Please provide name, email, and password." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }

  const requestedRole = role.toLowerCase();
  if (requestedRole === "superadmin" && caller.role !== "superadmin") {
    return { error: "Forbidden: only a superadmin can assign the superadmin role." };
  }

  const finalRole =
    requestedRole === "superadmin" && caller.role === "superadmin"
      ? "superadmin"
      : ASSIGNABLE_ROLES.includes(requestedRole)
        ? requestedRole
        : "editor";

  try {
    const admin = getServerSupabaseAdmin();

    // Prevent blindly overwriting existing user passwords
    const { data: existingUserList } = await admin.auth.admin.listUsers();
    const existing = existingUserList?.users?.find(
      (u) => u.email?.toLowerCase() === email.trim().toLowerCase()
    );

    if (existing) {
      return {
        error: "An account with this email already exists. Reset its password from Supabase Dashboard if needed.",
      };
    }

    const { data: newUser, error: createError } = await admin.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
      user_metadata: { name: name.trim(), role: finalRole },
    });

    if (createError || !newUser?.user) {
      return { error: createError?.message || "Failed to create authentication user." };
    }

    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: newUser.user.id,
        name: name.trim(),
        email: email.trim(),
        role: finalRole,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (profileError) {
      return { error: `User created but profile role assignment failed: ${profileError.message}` };
    }

    return { success: true, email: email.trim(), userId: newUser.user.id, role: finalRole };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create account";
    return { error: message };
  }
}

/**
 * Server action to log out of the admin panel.
 */
export async function logoutAdminAction() {
  const supabase = await getServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

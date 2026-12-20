"use server";

import { getServerSupabase, getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { redirect } from "next/navigation";

export interface RegisterAdminInput {
  name: string;
  email: string;
  password: string;
  role?: string;
}

/**
 * Server action to register a new administrator or editor account.
 * Uses service role to automatically confirm email and seed public.profiles.
 */
export async function registerAdminAccountAction(input: RegisterAdminInput) {
  const { name, email, password, role = "superadmin" } = input;

  if (!email || !password || !name) {
    return { error: "Please provide your name, email, and password." };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters long." };
  }

  try {
    const admin = getServerSupabaseAdmin();

    // 1. Check if user already exists
    const { data: existingUserList } = await admin.auth.admin.listUsers();
    const existing = existingUserList?.users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    let userId: string;

    if (existing) {
      userId = existing.id;
      // Update password and metadata if existing
      await admin.auth.admin.updateUserById(userId, {
        password,
        email_confirm: true,
        user_metadata: { name, role },
      });
    } else {
      // Create new user with email pre-confirmed
      const { data: newUser, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, role },
      });

      if (createError || !newUser?.user) {
        return { error: createError?.message || "Failed to create authentication user." };
      }
      userId = newUser.user.id;
    }

    // 2. Ensure profile exists in public.profiles table
    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        name,
        email,
        role,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (profileError) {
      console.error("Warning: Profile upsert error:", profileError.message);
      // Profile table might have unique constraints or trigger, proceed if user is created
    }

    return { success: true, email, userId };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to register account";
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

"use server";

import { redirect } from "next/navigation";
import { getServerSupabase, getServerSupabaseAdmin } from "@/lib/supabaseServer";

const ALLOWED_ADMIN_ROLES = [
  "superadmin",
  "admin",
  "editor",
  "author",
  "writer",
  "contributor",
];

/**
 * STRICT fail-closed admin guard.
 * - Requires an active Supabase Auth session.
 * - Requires an explicit profile row in public.profiles with an allowed editorial role.
 * - NEVER auto-promotes users or fails open on errors.
 */
export async function requireAdmin() {
  const supabase = await getServerSupabase();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/login");
  }

  let profile: { role: string; name: string; email: string } | null = null;

  try {
    const admin = getServerSupabaseAdmin();
    const { data, error: profileError } = await admin
      .from("profiles")
      .select("role, name, email")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      redirect("/admin/login?error=auth_verification_failed");
    }

    profile = data;
  } catch {
    redirect("/admin/login?error=auth_verification_failed");
  }

  if (!profile || !ALLOWED_ADMIN_ROLES.includes(profile.role)) {
    redirect("/admin/login?error=unauthorized_role");
  }

  return { user, role: profile.role, profile };
}

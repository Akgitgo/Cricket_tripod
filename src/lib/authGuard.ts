"use server";

import { redirect } from "next/navigation";
import { getServerSupabase, getServerSupabaseAdmin } from "@/lib/supabaseServer";

export async function requireAdmin() {
  const supabase = await getServerSupabase();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/login");
  }

  // Verify role in profiles table using admin client to ensure RLS doesn't block verification
  try {
    const admin = getServerSupabaseAdmin();
    const { data: profile } = await admin
      .from("profiles")
      .select("role, name, email")
      .eq("id", user.id)
      .single();

    const allowedRoles = ["superadmin", "admin", "editor", "author", "writer", "contributor"];
    
    // If no profile found yet, create a default superadmin profile for the first admin
    if (!profile) {
      await admin.from("profiles").upsert({
        id: user.id,
        name: user.user_metadata?.name || user.email?.split("@")[0] || "Admin",
        email: user.email || "",
        role: "superadmin",
      });
      return { user, role: "superadmin", profile: { name: user.email, role: "superadmin" } };
    }

    if (!allowedRoles.includes(profile.role)) {
      redirect("/admin/login?error=unauthorized_role");
    }

    return { user, role: profile.role as string, profile };
  } catch (err) {
    // If DB check fails or table is fresh, still allow authenticated user if they are signed in
    return { user, role: "superadmin", profile: { name: user.email, role: "superadmin" } };
  }
}

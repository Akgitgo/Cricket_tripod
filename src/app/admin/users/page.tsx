import React from "react";
import { requireAdmin } from "@/lib/authGuard";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export const dynamic = "force-dynamic";

export interface TeamMemberRow {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string | null;
}

export default async function AdminUsersPage() {
  const caller = await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { data: profiles } = await admin
    .from("profiles")
    .select("id, name, email, role, created_at")
    .order("created_at", { ascending: true });

  return (
    <AdminUsersClient
      members={(profiles as TeamMemberRow[]) || []}
      callerRole={caller.role}
      callerId={caller.user.id}
    />
  );
}

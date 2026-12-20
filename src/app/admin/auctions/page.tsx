import React from "react";
import { requireAdmin } from "@/lib/authGuard";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { AdminAuctionsClient } from "@/components/admin/AdminAuctionsClient";
import type { LiveAuction } from "@/types/auction";

export const dynamic = "force-dynamic";

export default async function AdminAuctionsPage() {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  let auctions: LiveAuction[] = [];
  let schemaError: string | null = null;

  try {
    const { data, error } = await admin
      .from("auctions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) schemaError = error.message;
    else auctions = (data as LiveAuction[]) || [];
  } catch (err) {
    schemaError = err instanceof Error ? err.message : "Could not load auctions.";
  }

  return <AdminAuctionsClient initialAuctions={auctions} schemaError={schemaError} />;
}

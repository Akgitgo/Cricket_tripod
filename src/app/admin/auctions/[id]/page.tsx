import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/authGuard";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { AuctionSetupClient } from "@/components/admin/AuctionSetupClient";
import type {
  AuctionRegistration,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";

export const dynamic = "force-dynamic";

export default async function AdminAuctionSetupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("id", id)
    .single();

  if (!auction) notFound();

  const [{ data: players }, { data: teams }, { data: registrations }] = await Promise.all([
    admin
      .from("auction_players")
      .select("*")
      .eq("auction_id", id)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    admin
      .from("auction_teams")
      .select("*")
      .eq("auction_id", id)
      .order("team_code", { ascending: true }),
    admin
      .from("auction_registrations")
      .select("*")
      .eq("auction_id", id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <AuctionSetupClient
      auction={auction as LiveAuction}
      players={(players as LiveAuctionPlayer[]) || []}
      teams={(teams as LiveAuctionTeam[]) || []}
      registrations={(registrations as AuctionRegistration[]) || []}
    />
  );
}

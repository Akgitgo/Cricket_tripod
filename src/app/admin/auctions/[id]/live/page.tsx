import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/authGuard";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { AuctioneerLiveConsole } from "@/components/admin/AuctioneerLiveConsole";
import type {
  AuctionBidLog,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";

export const dynamic = "force-dynamic";

export default async function AuctioneerLivePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ set?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { set: initialSet } = await searchParams;
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("id", id)
    .single();

  if (!auction) notFound();

  const [{ data: players }, { data: teams }, { data: logs }] = await Promise.all([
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
      .from("auction_bids_log")
      .select("*")
      .eq("auction_id", id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return (
    <AuctioneerLiveConsole
      initialAuction={auction as LiveAuction}
      initialPlayers={(players as LiveAuctionPlayer[]) || []}
      initialTeams={(teams as LiveAuctionTeam[]) || []}
      initialLogs={(logs as AuctionBidLog[]) || []}
      initialSet={initialSet}
    />
  );
}

import React from "react";
import { notFound } from "next/navigation";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { LiveBroadcastBoard } from "@/components/auction/LiveBroadcastBoard";
import type {
  AuctionBidLog,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";

export const dynamic = "force-dynamic";

export default async function AuctionLiveBroadcastPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!auction) notFound();

  const [{ data: players }, { data: teams }, { data: logs }] = await Promise.all([
    admin
      .from("auction_players")
      .select("*")
      .eq("auction_id", auction.id)
      .order("sort_order", { ascending: true }),
    admin
      .from("auction_teams")
      .select("*")
      .eq("auction_id", auction.id)
      .order("team_code", { ascending: true }),
    admin
      .from("auction_bids_log")
      .select("*")
      .eq("auction_id", auction.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <LiveBroadcastBoard
      initialAuction={auction as LiveAuction}
      initialPlayers={(players as LiveAuctionPlayer[]) || []}
      initialTeams={(teams as LiveAuctionTeam[]) || []}
      initialLogs={(logs as AuctionBidLog[]) || []}
    />
  );
}

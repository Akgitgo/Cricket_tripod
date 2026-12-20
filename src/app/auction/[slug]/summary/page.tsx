import React from "react";
import { notFound } from "next/navigation";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { AuctionSummaryClient } from "@/components/auction/AuctionSummaryClient";
import type { LiveAuction, LiveAuctionPlayer, LiveAuctionTeam } from "@/types/auction";

export const dynamic = "force-dynamic";

export default async function AuctionSummaryPage({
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

  const [{ data: players }, { data: teams }] = await Promise.all([
    admin.from("auction_players").select("*").eq("auction_id", auction.id),
    admin.from("auction_teams").select("*").eq("auction_id", auction.id).order("team_code"),
  ]);

  return (
    <AuctionSummaryClient
      auction={auction as LiveAuction}
      players={(players as LiveAuctionPlayer[]) || []}
      teams={(teams as LiveAuctionTeam[]) || []}
    />
  );
}

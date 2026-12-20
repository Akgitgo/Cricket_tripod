import React from "react";
import { notFound } from "next/navigation";
import { getServerSupabase, getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { ParticipantDeskClient } from "@/components/auction/ParticipantDeskClient";
import type {
  AuctionRegistration,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";

export const dynamic = "force-dynamic";

export default async function ParticipantDeskPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = getServerSupabaseAdmin();
  const supabase = await getServerSupabase();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!auction) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: teams }, { data: players }] = await Promise.all([
    admin
      .from("auction_teams")
      .select("*")
      .eq("auction_id", auction.id)
      .order("team_code", { ascending: true }),
    admin
      .from("auction_players")
      .select("*")
      .eq("auction_id", auction.id)
      .order("sort_order", { ascending: true }),
  ]);

  let registration: AuctionRegistration | null = null;
  if (user) {
    const { data: reg } = await admin
      .from("auction_registrations")
      .select("*")
      .eq("auction_id", auction.id)
      .eq("user_id", user.id)
      .maybeSingle();
    registration = (reg as AuctionRegistration) || null;
  }

  return (
    <ParticipantDeskClient
      auction={auction as LiveAuction}
      initialTeams={(teams as LiveAuctionTeam[]) || []}
      initialPlayers={(players as LiveAuctionPlayer[]) || []}
      initialUser={user ? { id: user.id, email: user.email || "" } : null}
      initialRegistration={registration}
    />
  );
}

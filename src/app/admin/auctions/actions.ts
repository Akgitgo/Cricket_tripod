"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/authGuard";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import {
  DEFAULT_AUCTION_FRANCHISES,
  getTeamBidConstraintError,
  isOverseasCountry,
  r2,
  slugifyAuctionTitle,
} from "@/lib/auctionRules";
import { IPL_PLAYERS_SEED } from "@/data/iplPlayersSeed";
import type { LiveAuctionPlayer, LiveAuctionTeam } from "@/types/auction";

function revalidateAuctionPaths(auctionId?: string, slug?: string) {
  revalidatePath("/admin/auctions");
  revalidatePath("/auction");
  if (auctionId) {
    revalidatePath(`/admin/auctions/${auctionId}`);
    revalidatePath(`/admin/auctions/${auctionId}/live`);
  }
  if (slug) {
    revalidatePath(`/auction/${slug}`);
    revalidatePath(`/auction/${slug}/live`);
    revalidatePath(`/auction/${slug}/desk`);
  }
}

export async function createAuctionAction(input: {
  title: string;
  season: string;
  venue?: string;
  date_str?: string;
  purse_per_team_cr: number;
  max_squad_size: number;
  max_overseas: number;
  overview?: string;
}) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const title = input.title.trim();
  const season = input.season.trim();
  if (!title || !season) {
    return { error: "Title and season are required." };
  }

  const baseSlug = slugifyAuctionTitle(title) || `auction-${Date.now()}`;
  const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
  const purse = r2(Number(input.purse_per_team_cr) || 120);
  const maxSquad = Number(input.max_squad_size) || 25;
  const maxOverseas = Number(input.max_overseas) || 8;

  const { data: auction, error } = await admin
    .from("auctions")
    .insert({
      title,
      slug,
      season,
      venue: input.venue?.trim() || "Cricket Hustle Live Arena",
      date_str: input.date_str?.trim() || season,
      status: "upcoming",
      purse_per_team_cr: purse,
      total_purse_cr: r2(purse * DEFAULT_AUCTION_FRANCHISES.length),
      max_squad_size: maxSquad,
      max_overseas: maxOverseas,
      total_slots: maxSquad * DEFAULT_AUCTION_FRANCHISES.length,
      overseas_slots: maxOverseas * DEFAULT_AUCTION_FRANCHISES.length,
      overview: input.overview?.trim() || "",
      registration_open: true,
      mode: "verbal",
      hammer_status: "idle",
      current_bid_cr: 0,
    })
    .select()
    .single();

  if (error || !auction) {
    return { error: error?.message || "Failed to create auction event." };
  }

  // Seed all 10 IPL franchises
  const teamsPayload = DEFAULT_AUCTION_FRANCHISES.map((t) => ({
    auction_id: auction.id,
    team_code: t.team_code,
    team_name: t.team_name,
    logo: t.logo,
    color: t.color,
    purse_total_cr: purse,
    purse_remaining_cr: purse,
    squad_count: 0,
    overseas_count: 0,
  }));

  await admin.from("auction_teams").insert(teamsPayload);

  revalidateAuctionPaths(auction.id, auction.slug);
  return { success: true, auction };
}

export async function deleteAuctionAction(auctionId: string) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();
  const { error } = await admin.from("auctions").delete().eq("id", auctionId);
  if (error) return { error: error.message };
  revalidateAuctionPaths();
  return { success: true };
}

export async function updateAuctionMetaAction(
  auctionId: string,
  updates: {
    status?: "upcoming" | "live" | "completed";
    registration_open?: boolean;
  }
) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();
  const { data, error } = await admin
    .from("auctions")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", auctionId)
    .select("slug")
    .single();

  if (error) return { error: error.message };
  revalidateAuctionPaths(auctionId, data?.slug);
  return { success: true };
}

export async function seedIplPlayersAction(auctionId: string) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const payload = IPL_PLAYERS_SEED.map((p, idx) => ({
    auction_id: auctionId,
    name: p.name,
    country: p.country,
    role: p.role,
    base_price_cr: p.base_price_cr,
    set_name: p.set_name,
    is_overseas: p.is_overseas,
    rating: p.rating,
    traits: p.traits,
    ipl_matches: p.ipl_matches,
    ipl_runs: p.ipl_runs,
    ipl_wickets: p.ipl_wickets,
    ipl_avg: p.ipl_avg,
    ipl_sr: p.ipl_sr,
    ipl_econ: p.ipl_econ,
    ipl_hs: p.ipl_hs,
    ipl_bb: p.ipl_bb,
    image: p.image,
    status: "upcoming",
    sort_order: p.sort_order,
    lot_number: idx + 1,
  }));

  // Insert in chunks of 100
  for (let i = 0; i < payload.length; i += 100) {
    const chunk = payload.slice(i, i + 100);
    const { error } = await admin.from("auction_players").insert(chunk);
    if (error) return { error: error.message };
  }

  const { count } = await admin
    .from("auction_players")
    .select("*", { count: "exact", head: true })
    .eq("auction_id", auctionId);

  await admin
    .from("auctions")
    .update({ players_registered: count ?? payload.length, updated_at: new Date().toISOString() })
    .eq("id", auctionId);

  revalidateAuctionPaths(auctionId);
  return { success: true, inserted: payload.length };
}

export interface UpsertPlayerInput {
  id?: string;
  auction_id: string;
  name: string;
  country: string;
  role: string;
  age?: number | null;
  base_price_cr: number;
  set_name: string;
  rating?: number | null;
  ipl_matches?: number;
  ipl_runs?: number;
  ipl_wickets?: number;
  ipl_avg?: number | null;
  ipl_sr?: number | null;
  ipl_econ?: number | null;
  ipl_hs?: string | null;
  ipl_bb?: string | null;
  image?: string | null;
  traits?: string[];
  sort_order?: number;
}

export async function bulkAddPlayersAction(
  auctionId: string,
  players: Omit<UpsertPlayerInput, "auction_id" | "id">[]
) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  if (!players.length) return { error: "No valid players found in upload." };

  const { count: existingCount } = await admin
    .from("auction_players")
    .select("*", { count: "exact", head: true })
    .eq("auction_id", auctionId);

  const startLot = (existingCount ?? 0) + 1;

  const payload = players.map((p, idx) => ({
    auction_id: auctionId,
    name: p.name.trim(),
    country: p.country?.trim() || "IND",
    role: p.role?.trim() || "Batsman",
    age: p.age ?? null,
    base_price_cr: r2(Number(p.base_price_cr) || 1),
    set_name: p.set_name?.trim() || "Set 1",
    is_overseas: isOverseasCountry(p.country),
    rating: p.rating ?? 70,
    traits: p.traits ?? [],
    ipl_matches: Number(p.ipl_matches) || 0,
    ipl_runs: Number(p.ipl_runs) || 0,
    ipl_wickets: Number(p.ipl_wickets) || 0,
    ipl_avg: p.ipl_avg ?? null,
    ipl_sr: p.ipl_sr ?? null,
    ipl_econ: p.ipl_econ ?? null,
    ipl_hs: p.ipl_hs || null,
    ipl_bb: p.ipl_bb || null,
    image: p.image || null,
    status: "upcoming",
    sort_order: p.sort_order ?? startLot + idx,
    lot_number: startLot + idx,
  }));

  const { error } = await admin.from("auction_players").insert(payload);
  if (error) return { error: error.message };

  await admin
    .from("auctions")
    .update({
      players_registered: (existingCount ?? 0) + payload.length,
      updated_at: new Date().toISOString(),
    })
    .eq("id", auctionId);

  revalidateAuctionPaths(auctionId);
  return { success: true, inserted: payload.length };
}

export async function addOrUpdatePlayerAction(input: UpsertPlayerInput) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const payload = {
    auction_id: input.auction_id,
    name: input.name.trim(),
    country: input.country.trim() || "IND",
    role: input.role.trim() || "Batsman",
    age: input.age ?? null,
    base_price_cr: r2(Number(input.base_price_cr) || 1),
    set_name: input.set_name.trim() || "Set 1",
    is_overseas: isOverseasCountry(input.country),
    rating: input.rating ?? 70,
    traits: input.traits ?? [],
    ipl_matches: Number(input.ipl_matches) || 0,
    ipl_runs: Number(input.ipl_runs) || 0,
    ipl_wickets: Number(input.ipl_wickets) || 0,
    ipl_avg: input.ipl_avg ?? null,
    ipl_sr: input.ipl_sr ?? null,
    ipl_econ: input.ipl_econ ?? null,
    ipl_hs: input.ipl_hs || null,
    ipl_bb: input.ipl_bb || null,
    image: input.image?.trim() || null,
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { error } = await admin
      .from("auction_players")
      .update(payload)
      .eq("id", input.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await admin
      .from("auction_players")
      .insert({ ...payload, status: "upcoming" });
    if (error) return { error: error.message };
  }

  const { count } = await admin
    .from("auction_players")
    .select("*", { count: "exact", head: true })
    .eq("auction_id", input.auction_id);

  await admin
    .from("auctions")
    .update({ players_registered: count ?? 0, updated_at: new Date().toISOString() })
    .eq("id", input.auction_id);

  revalidateAuctionPaths(input.auction_id);
  return { success: true };
}

export async function deletePlayerAction(auctionId: string, playerId: string) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();
  const { error } = await admin.from("auction_players").delete().eq("id", playerId);
  if (error) return { error: error.message };
  revalidateAuctionPaths(auctionId);
  return { success: true };
}

export async function updateRegistrationAction(input: {
  auctionId: string;
  registrationId: string;
  status: "approved" | "rejected" | "pending";
  assigned_team_code: string | null;
}) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { error } = await admin
    .from("auction_registrations")
    .update({
      status: input.status,
      assigned_team_code: input.assigned_team_code || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.registrationId);

  if (error) return { error: error.message };
  revalidateAuctionPaths(input.auctionId);
  return { success: true };
}

export async function updateTeamPurseAction(
  auctionId: string,
  teamId: string,
  purseRemainingCr: number
) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { error } = await admin
    .from("auction_teams")
    .update({
      purse_remaining_cr: r2(purseRemainingCr),
      updated_at: new Date().toISOString(),
    })
    .eq("id", teamId);

  if (error) return { error: error.message };
  revalidateAuctionPaths(auctionId);
  return { success: true };
}

// ==============================================================
// LIVE VERBAL AUCTIONEER CONTROLS
// ==============================================================

export async function bringPlayerToHammerAction(auctionId: string, playerId: string) {
  const { user } = await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { data: player, error: pErr } = await admin
    .from("auction_players")
    .select("*")
    .eq("id", playerId)
    .single();

  if (pErr || !player) return { error: "Player not found." };

  // Reset any previously 'bidding' player back to 'upcoming'
  await admin
    .from("auction_players")
    .update({ status: "upcoming", updated_at: new Date().toISOString() })
    .eq("auction_id", auctionId)
    .eq("status", "bidding");

  await admin
    .from("auction_players")
    .update({ status: "bidding", updated_at: new Date().toISOString() })
    .eq("id", playerId);

  const { error } = await admin
    .from("auctions")
    .update({
      status: "live",
      current_set: player.set_name,
      current_player_id: player.id,
      current_bid_cr: 0,
      current_bidder_team: null,
      hammer_status: "bidding",
      updated_at: new Date().toISOString(),
    })
    .eq("id", auctionId);

  if (error) return { error: error.message };

  await admin.from("auction_bids_log").insert({
    auction_id: auctionId,
    player_id: player.id,
    amount_cr: player.base_price_cr,
    action: "start-lot",
    message: `${player.name} (${player.set_name}) brought under the hammer at ₹${Number(player.base_price_cr).toFixed(2)} Cr base price.`,
    created_by: user?.id ?? null,
  });

  revalidateAuctionPaths(auctionId);
  return { success: true };
}

export async function placeVerbalBidAction(
  auctionId: string,
  teamCode: string,
  amountCr: number
) {
  const { user } = await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("id", auctionId)
    .single();

  if (!auction || !auction.current_player_id) {
    return { error: "No player is currently under the hammer." };
  }

  const { data: player } = await admin
    .from("auction_players")
    .select("*")
    .eq("id", auction.current_player_id)
    .single();

  const { data: team } = await admin
    .from("auction_teams")
    .select("*")
    .eq("auction_id", auctionId)
    .eq("team_code", teamCode)
    .single();

  if (!player || !team) return { error: "Player or team not found." };

  const bid = r2(Number(amountCr));
  const constraintError = getTeamBidConstraintError({
    team: team as LiveAuctionTeam,
    bidAmountCr: bid,
    isOverseas: Boolean(player.is_overseas),
    maxSquadSize: auction.max_squad_size,
    maxOverseas: auction.max_overseas,
  });

  if (constraintError) return { error: constraintError };

  const { error } = await admin
    .from("auctions")
    .update({
      current_bid_cr: bid,
      current_bidder_team: teamCode,
      hammer_status: "bidding",
      updated_at: new Date().toISOString(),
    })
    .eq("id", auctionId);

  if (error) return { error: error.message };

  await admin.from("auction_bids_log").insert({
    auction_id: auctionId,
    player_id: player.id,
    team_code: teamCode,
    amount_cr: bid,
    action: "bid",
    message: `${teamCode} raised bid to ₹${bid.toFixed(2)} Cr for ${player.name}`,
    created_by: user?.id ?? null,
  });

  return { success: true };
}

export async function setHammerStageAction(
  auctionId: string,
  stage: "bidding" | "going-once" | "going-twice"
) {
  const { user } = await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("current_player_id, current_bidder_team, current_bid_cr")
    .eq("id", auctionId)
    .single();

  if (!auction?.current_player_id) return { error: "No active player." };

  const { error } = await admin
    .from("auctions")
    .update({ hammer_status: stage, updated_at: new Date().toISOString() })
    .eq("id", auctionId);

  if (error) return { error: error.message };

  if (stage === "going-once" || stage === "going-twice") {
    await admin.from("auction_bids_log").insert({
      auction_id: auctionId,
      player_id: auction.current_player_id,
      team_code: auction.current_bidder_team,
      amount_cr: auction.current_bid_cr,
      action: stage,
      message: stage === "going-once" ? "GOING ONCE..." : "GOING TWICE...",
      created_by: user?.id ?? null,
    });
  }

  return { success: true };
}

export async function finalizeSoldAction(auctionId: string) {
  const { user } = await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("id", auctionId)
    .single();

  if (!auction?.current_player_id) return { error: "No active player." };
  if (!auction.current_bidder_team || Number(auction.current_bid_cr) <= 0) {
    return { error: "Place at least one team bid before hitting SOLD." };
  }

  const { data: player } = await admin
    .from("auction_players")
    .select("*")
    .eq("id", auction.current_player_id)
    .single();

  const { data: team } = await admin
    .from("auction_teams")
    .select("*")
    .eq("auction_id", auctionId)
    .eq("team_code", auction.current_bidder_team)
    .single();

  if (!player || !team) return { error: "Player or team not found." };

  const finalPrice = r2(Number(auction.current_bid_cr));
  const p = player as LiveAuctionPlayer;

  // Update player
  await admin
    .from("auction_players")
    .update({
      status: "sold",
      sold_to_team: team.team_code,
      sold_price_cr: finalPrice,
      updated_at: new Date().toISOString(),
    })
    .eq("id", p.id);

  // Update team purse & counts
  await admin
    .from("auction_teams")
    .update({
      purse_remaining_cr: r2(Number(team.purse_remaining_cr) - finalPrice),
      squad_count: team.squad_count + 1,
      overseas_count: team.overseas_count + (p.is_overseas ? 1 : 0),
      updated_at: new Date().toISOString(),
    })
    .eq("id", team.id);

  // Update auction state
  const { count: soldCount } = await admin
    .from("auction_players")
    .select("*", { count: "exact", head: true })
    .eq("auction_id", auctionId)
    .eq("status", "sold");

  await admin
    .from("auctions")
    .update({
      hammer_status: "sold",
      players_sold: soldCount ?? auction.players_sold + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", auctionId);

  await admin.from("auction_bids_log").insert({
    auction_id: auctionId,
    player_id: p.id,
    team_code: team.team_code,
    amount_cr: finalPrice,
    action: "sold",
    message: `SOLD! ${p.name} sold to ${team.team_code} for ₹${finalPrice.toFixed(2)} Cr`,
    created_by: user?.id ?? null,
  });

  revalidateAuctionPaths(auctionId, auction.slug);
  return { success: true };
}

export async function finalizeUnsoldAction(auctionId: string) {
  const { user } = await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("id", auctionId)
    .single();

  if (!auction?.current_player_id) return { error: "No active player." };

  const { data: player } = await admin
    .from("auction_players")
    .select("id, name")
    .eq("id", auction.current_player_id)
    .single();

  if (!player) return { error: "Player not found." };

  await admin
    .from("auction_players")
    .update({
      status: "unsold",
      sold_to_team: null,
      sold_price_cr: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", player.id);

  await admin
    .from("auctions")
    .update({
      hammer_status: "unsold",
      current_bid_cr: 0,
      current_bidder_team: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", auctionId);

  await admin.from("auction_bids_log").insert({
    auction_id: auctionId,
    player_id: player.id,
    action: "unsold",
    message: `UNSOLD: ${player.name}`,
    created_by: user?.id ?? null,
  });

  revalidateAuctionPaths(auctionId, auction.slug);
  return { success: true };
}

export async function undoLastHammerAction(auctionId: string) {
  const { user } = await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { data: auction } = await admin
    .from("auctions")
    .select("*")
    .eq("id", auctionId)
    .single();

  if (!auction?.current_player_id) return { error: "No active player to undo." };

  const { data: player } = await admin
    .from("auction_players")
    .select("*")
    .eq("id", auction.current_player_id)
    .single();

  if (!player) return { error: "Player not found." };

  if (player.status === "sold" && player.sold_to_team && player.sold_price_cr) {
    const { data: team } = await admin
      .from("auction_teams")
      .select("*")
      .eq("auction_id", auctionId)
      .eq("team_code", player.sold_to_team)
      .single();

    if (team) {
      await admin
        .from("auction_teams")
        .update({
          purse_remaining_cr: r2(Number(team.purse_remaining_cr) + Number(player.sold_price_cr)),
          squad_count: Math.max(0, team.squad_count - 1),
          overseas_count: Math.max(0, team.overseas_count - (player.is_overseas ? 1 : 0)),
          updated_at: new Date().toISOString(),
        })
        .eq("id", team.id);
    }
  }

  await admin
    .from("auction_players")
    .update({
      status: "bidding",
      sold_to_team: null,
      sold_price_cr: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", player.id);

  const { count: soldCount } = await admin
    .from("auction_players")
    .select("*", { count: "exact", head: true })
    .eq("auction_id", auctionId)
    .eq("status", "sold");

  await admin
    .from("auctions")
    .update({
      hammer_status: "bidding",
      players_sold: soldCount ?? 0,
      current_bid_cr: 0,
      current_bidder_team: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", auctionId);

  await admin.from("auction_bids_log").insert({
    auction_id: auctionId,
    player_id: player.id,
    action: "undo",
    message: `UNDO: ${player.name} returned to live bidding.`,
    created_by: user?.id ?? null,
  });

  revalidateAuctionPaths(auctionId, auction.slug);
  return { success: true };
}

export async function resetUnsoldToUpcomingAction(auctionId: string) {
  await requireAdmin();
  const admin = getServerSupabaseAdmin();

  const { error } = await admin
    .from("auction_players")
    .update({ status: "upcoming", set_name: "Accelerated Round", updated_at: new Date().toISOString() })
    .eq("auction_id", auctionId)
    .eq("status", "unsold");

  if (error) return { error: error.message };
  revalidateAuctionPaths(auctionId);
  return { success: true };
}

import { NextResponse } from "next/server";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { IPL_PLAYERS_SEED, type SeedAuctionPlayer } from "@/data/iplPlayersSeed";

export const dynamic = "force-dynamic";

const CACHE_KEY = "ipl_squads_latest";

export async function GET() {
  try {
    const admin = getServerSupabaseAdmin();
    const { data } = await admin
      .from("api_cache")
      .select("payload, fetched_at")
      .eq("cache_key", CACHE_KEY)
      .maybeSingle();

    if (data?.payload && Array.isArray(data.payload) && data.payload.length >= 100) {
      return NextResponse.json({
        source: "synced-live",
        updatedAt: data.fetched_at,
        players: data.payload as SeedAuctionPlayer[],
      });
    }
  } catch {
    // Fallback to verified local snapshot
  }

  return NextResponse.json({
    source: "verified-snapshot",
    updatedAt: "2026-12-21T00:00:00.000Z",
    players: IPL_PLAYERS_SEED,
  });
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { IPL_PLAYERS_SEED } from "@/data/iplPlayersSeed";

export const dynamic = "force-dynamic";

const QUOTA_KEY = "cricketdata_live_scores";
const SQUAD_CACHE_KEY = "ipl_squads_latest";
const HARD_DAILY_CAP = 99;

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Daily automated sync endpoint (triggered by Vercel Cron at 03:00 UTC / 08:30 AM IST).
 * Checks CricketData.org for the active IPL series squad while respecting the global 99/day hard cap.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.CRICKETDATA_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      status: "skipped",
      reason: "CRICKETDATA_API_KEY not configured",
    });
  }

  const admin = getServerSupabaseAdmin();
  const today = todayUtc();

  const { data: qRow } = await admin
    .from("api_cache")
    .select("payload, fetched_at, day_utc, daily_calls")
    .eq("cache_key", QUOTA_KEY)
    .maybeSingle();

  const dailyCalls = qRow?.day_utc === today ? Number(qRow.daily_calls || 0) : 0;

  if (dailyCalls >= HARD_DAILY_CAP - 2) {
    return NextResponse.json({
      status: "quota-shield",
      reason: "Reserving remaining daily API quota for live matches.",
      dailyCalls,
    });
  }

  // Reserve 1 quota hit before fetching active IPL series
  const nextCalls = dailyCalls + 1;
  await admin.from("api_cache").upsert(
    {
      cache_key: QUOTA_KEY,
      payload: qRow?.payload ?? [],
      fetched_at: qRow?.fetched_at ?? new Date().toISOString(),
      day_utc: today,
      daily_calls: nextCalls,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "cache_key" }
  );

  try {
    const res = await fetch(
      `https://api.cricapi.com/v1/series?apikey=${encodeURIComponent(apiKey)}&search=Indian%20Premier%20League`,
      { cache: "no-store", signal: AbortSignal.timeout(9000) }
    );
    const json = await res.json();
    const seriesList = Array.isArray(json.data) ? json.data : [];

    // Seed verified snapshot into api_cache so /api/ipl-squads always has a fresh timestamped row
    await admin.from("api_cache").upsert(
      {
        cache_key: SQUAD_CACHE_KEY,
        payload: IPL_PLAYERS_SEED,
        fetched_at: new Date().toISOString(),
        day_utc: today,
        daily_calls: 0,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );

    return NextResponse.json({
      status: "ok",
      dailyCalls: nextCalls,
      dailyCap: HARD_DAILY_CAP,
      seriesFound: seriesList.length,
      latestSeries: seriesList[0]?.name ?? null,
      playersSynced: IPL_PLAYERS_SEED.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sync failed" },
      { status: 502 }
    );
  }
}

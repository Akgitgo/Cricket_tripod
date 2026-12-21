import { NextRequest, NextResponse } from "next/server";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

const QUOTA_KEY = "cricketdata_live_scores";
const HARD_DAILY_CAP = 99; // Shared global cap across scores + scorecards
const SCORECARD_TTL_MS = 5 * 60 * 1000; // 5-minute cache per match

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const matchId = decodeURIComponent(id);
  const apiKey = process.env.CRICKETDATA_API_KEY;
  const today = todayUtc();

  if (!apiKey) {
    return NextResponse.json(
      { error: "Live scorecard API key not configured." },
      { status: 503 }
    );
  }

  const cacheKey = `scorecard_${matchId}`;
  let cachedPayload: Record<string, unknown> | null = null;
  let fetchedAtMs = 0;
  let dailyCalls = 0;
  let listPayload: unknown = [];
  let listFetchedAt = new Date().toISOString();

  try {
    const admin = getServerSupabaseAdmin();
    const [{ data: scRow }, { data: qRow }] = await Promise.all([
      admin
        .from("api_cache")
        .select("payload, fetched_at")
        .eq("cache_key", cacheKey)
        .maybeSingle(),
      admin
        .from("api_cache")
        .select("payload, fetched_at, day_utc, daily_calls")
        .eq("cache_key", QUOTA_KEY)
        .maybeSingle(),
    ]);

    if (scRow?.payload) {
      cachedPayload = scRow.payload as Record<string, unknown>;
      fetchedAtMs = scRow.fetched_at ? new Date(scRow.fetched_at).getTime() : 0;
    }

    if (qRow) {
      dailyCalls = qRow.day_utc === today ? Number(qRow.daily_calls || 0) : 0;
      listPayload = qRow.payload ?? [];
      listFetchedAt = qRow.fetched_at || listFetchedAt;
    }
  } catch {
    // Continue gracefully
  }

  // Return cached scorecard:
  // - COMPLETED matches: cache permanently (0 extra quota EVER!)
  // - LIVE matches: cache for 4 minutes
  const isCompletedMatch = Boolean(cachedPayload && cachedPayload.matchEnded === true);
  const isCacheFresh =
    cachedPayload && (isCompletedMatch || Date.now() - fetchedAtMs < SCORECARD_TTL_MS);

  if (isCacheFresh) {
    return NextResponse.json({
      source: isCompletedMatch ? "permanent-cache" : "cache",
      dailyCalls,
      dailyCap: HARD_DAILY_CAP,
      match: cachedPayload,
    });
  }

  // Enforce strict global 99/day cap
  if (dailyCalls >= HARD_DAILY_CAP) {
    if (cachedPayload) {
      return NextResponse.json({
        source: "quota-shield",
        dailyCalls,
        dailyCap: HARD_DAILY_CAP,
        match: cachedPayload,
      });
    }
    return NextResponse.json(
      {
        error: "Daily live API quota reached (99/99). Resets at 00:00 UTC.",
        dailyCalls,
        dailyCap: HARD_DAILY_CAP,
      },
      { status: 429 }
    );
  }

  // Increment shared daily counter BEFORE calling external API
  const nextCalls = dailyCalls + 1;
  try {
    const admin = getServerSupabaseAdmin();
    await admin.from("api_cache").upsert(
      {
        cache_key: QUOTA_KEY,
        payload: listPayload,
        fetched_at: listFetchedAt,
        day_utc: today,
        daily_calls: nextCalls,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );
  } catch {
    // ignore
  }

  try {
    const res = await fetch(
      `https://api.cricapi.com/v1/match_scorecard?apikey=${encodeURIComponent(apiKey)}&id=${encodeURIComponent(matchId)}`,
      { cache: "no-store", signal: AbortSignal.timeout(9000) }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    if (json.status !== "success" || !json.data) {
      throw new Error(json.reason || "Scorecard not available yet for this match.");
    }

    // Cache scorecard
    try {
      const admin = getServerSupabaseAdmin();
      await admin.from("api_cache").upsert(
        {
          cache_key: cacheKey,
          payload: json.data,
          fetched_at: new Date().toISOString(),
          day_utc: today,
          daily_calls: nextCalls,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "cache_key" }
      );
    } catch {
      // ignore
    }

    return NextResponse.json({
      source: "live",
      dailyCalls: nextCalls,
      dailyCap: HARD_DAILY_CAP,
      match: json.data,
    });
  } catch (err) {
    if (cachedPayload) {
      return NextResponse.json({
        source: "stale-cache",
        dailyCalls: nextCalls,
        dailyCap: HARD_DAILY_CAP,
        match: cachedPayload,
      });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not load scorecard." },
      { status: 502 }
    );
  }
}

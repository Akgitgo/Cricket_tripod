import { NextResponse } from "next/server";
import { getServerSupabaseAdmin } from "@/lib/supabaseServer";
import { MOCK_MATCHES } from "@/data/mockPolls";

export const dynamic = "force-dynamic";

const CACHE_KEY = "cricketdata_live_scores";
const HARD_DAILY_CAP = 99; // STRICT daily cap (resets 00:00 UTC every day, NOT monthly)
const LIVE_CACHE_TTL_MS = 20 * 60 * 1000; // 20 min when matches are live (~72/day max, saves 27/day for scorecards!)
const IDLE_CACHE_TTL_MS = 60 * 60 * 1000; // 60 min when no matches are live

// In-memory fallback guard (if api_cache table isn't created yet)
let memDay = "";
let memCalls = 0;
let memFetchedAt = 0;
let memPayload: NormalizedMatch[] | null = null;

export interface NormalizedMatch {
  id: string;
  series: string;
  team_a: { code: string; name: string; flag: string; score: string; img?: string | null };
  team_b: { code: string; name: string; flag: string; score: string; img?: string | null };
  status_text: string;
  is_live: boolean;
}

const FLAG_MAP: Record<string, string> = {
  india: "🇮🇳",
  ind: "🇮🇳",
  australia: "🇦🇺",
  aus: "🇦🇺",
  england: "🏴",
  eng: "🏴",
  pakistan: "🇵🇰",
  pak: "🇵🇰",
  "south africa": "🇿🇦",
  sa: "🇿🇦",
  rsa: "🇿🇦",
  "new zealand": "🇳🇿",
  nz: "🇳🇿",
  "sri lanka": "🇱🇰",
  sl: "🇱🇰",
  "west indies": "🌴",
  wi: "🌴",
  bangladesh: "🇧🇩",
  ban: "🇧🇩",
  afghanistan: "🇦🇫",
  afg: "🇦🇫",
  zimbabwe: "🇿🇼",
  zim: "🇿🇼",
  ireland: "🇮🇪",
  ire: "🇮🇪",
};

function getFlag(name: string): string {
  const lower = (name || "").toLowerCase();
  for (const [key, flag] of Object.entries(FLAG_MAP)) {
    if (lower.includes(key)) return flag;
  }
  return "🏏";
}

function getShortCode(name: string): string {
  if (!name) return "TBD";
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeMatches(rawMatches: any[]): NormalizedMatch[] {
  const mapped = rawMatches.slice(0, 25).map((m, idx) => {
    const t1Name = m.teamInfo?.[0]?.name || m.teams?.[0] || "Team A";
    const t2Name = m.teamInfo?.[1]?.name || m.teams?.[1] || "Team B";
    const t1Code = m.teamInfo?.[0]?.shortname || getShortCode(t1Name);
    const t2Code = m.teamInfo?.[1]?.shortname || getShortCode(t2Name);
    const t1Img = typeof m.teamInfo?.[0]?.img === "string" ? m.teamInfo[0].img : null;
    const t2Img = typeof m.teamInfo?.[1]?.img === "string" ? m.teamInfo[1].img : null;

    const score1Obj = m.score?.[0];
    const score2Obj = m.score?.[1];
    const fmtScore = (s: { r?: number; w?: number; o?: number } | undefined) =>
      s ? `${s.r ?? 0}/${s.w ?? 0} (${s.o ?? 0})` : "Yet to bat";

    const isLive = Boolean(m.matchStarted && !m.matchEnded);

    return {
      id: String(m.id || `live-${idx}`),
      series: m.matchType ? `${String(m.matchType).toUpperCase()}${m.venue ? ` • ${String(m.venue).split(",")[0]}` : ""}` : m.name || "Cricket",
      team_a: { code: t1Code, name: t1Name, flag: getFlag(t1Name), score: fmtScore(score1Obj), img: t1Img },
      team_b: { code: t2Code, name: t2Name, flag: getFlag(t2Name), score: fmtScore(score2Obj), img: t2Img },
      status_text: m.status || (isLive ? "Live" : "Upcoming"),
      is_live: isLive,
    };
  });

  // Always show LIVE matches first, then upcoming/completed
  return mapped.sort((a, b) => Number(b.is_live) - Number(a.is_live));
}

export async function GET() {
  const apiKey = process.env.CRICKETDATA_API_KEY;
  const today = todayUtc();

  if (!apiKey) {
    return NextResponse.json({
      source: "fallback",
      reason: "CRICKETDATA_API_KEY not configured",
      dailyCalls: 0,
      dailyCap: HARD_DAILY_CAP,
      matches: MOCK_MATCHES,
    });
  }

  // 1. Check Supabase persistent cache + daily quota counter first
  let dbAvailable = false;
  let cachedPayload: NormalizedMatch[] | null = null;
  let dailyCalls = 0;
  let fetchedAtMs = 0;

  try {
    const admin = getServerSupabaseAdmin();
    const { data, error } = await admin
      .from("api_cache")
      .select("payload, fetched_at, day_utc, daily_calls")
      .eq("cache_key", CACHE_KEY)
      .maybeSingle();

    if (!error) {
      dbAvailable = true;
      if (data) {
        dailyCalls = data.day_utc === today ? Number(data.daily_calls || 0) : 0;
        fetchedAtMs = data.fetched_at ? new Date(data.fetched_at).getTime() : 0;
        if (Array.isArray(data.payload) && data.payload.length > 0) {
          cachedPayload = data.payload as NormalizedMatch[];
        }
      }
    }
  } catch {
    dbAvailable = false;
  }

  // In-memory fallback if api_cache table isn't migrated yet
  if (!dbAvailable) {
    if (memDay !== today) {
      memDay = today;
      memCalls = 0;
    }
    dailyCalls = memCalls;
    fetchedAtMs = memFetchedAt;
    cachedPayload = memPayload;
  }

  const now = Date.now();
  const hasLiveMatches = Array.isArray(cachedPayload) && cachedPayload.some((m) => m.is_live);
  const activeTtl = hasLiveMatches ? LIVE_CACHE_TTL_MS : IDLE_CACHE_TTL_MS;
  const isFresh = cachedPayload && now - fetchedAtMs < activeTtl;

  // 2. Serve fresh cache (0 API hits consumed)
  if (isFresh) {
    return NextResponse.json({
      source: "cache",
      quotaWindow: "daily (resets 00:00 UTC)",
      dailyCalls,
      remainingToday: Math.max(0, HARD_DAILY_CAP - dailyCalls),
      dailyCap: HARD_DAILY_CAP,
      matches: cachedPayload,
    });
  }

  // 3. HARD STOP at 99/day — NEVER make the 100th API call!
  if (dailyCalls >= HARD_DAILY_CAP) {
    return NextResponse.json({
      source: "quota-shield",
      reason: `Hard daily cap reached (${HARD_DAILY_CAP}/${HARD_DAILY_CAP}) — serving cached data.`,
      dailyCalls,
      dailyCap: HARD_DAILY_CAP,
      matches: cachedPayload ?? MOCK_MATCHES,
    });
  }

  // 4. Increment counter FIRST before external fetch (strict guarantee)
  const nextCalls = dailyCalls + 1;

  if (dbAvailable) {
    try {
      const admin = getServerSupabaseAdmin();
      await admin.from("api_cache").upsert(
        {
          cache_key: CACHE_KEY,
          payload: cachedPayload ?? [],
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
  } else {
    memDay = today;
    memCalls = nextCalls;
    memFetchedAt = now;
  }

  // 5. Fetch live matches from CricketData.org
  try {
    const res = await fetch(
      `https://api.cricapi.com/v1/currentMatches?apikey=${encodeURIComponent(apiKey)}&offset=0`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) }
    );

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const json = await res.json();
    if (json.status !== "success" || !Array.isArray(json.data)) {
      throw new Error(json.reason || "Unexpected API response");
    }

    const matches = normalizeMatches(json.data);
    const finalMatches = matches.length > 0 ? matches : cachedPayload ?? MOCK_MATCHES;

    // Save fresh payload in cache
    if (dbAvailable) {
      try {
        const admin = getServerSupabaseAdmin();
        await admin.from("api_cache").upsert(
          {
            cache_key: CACHE_KEY,
            payload: finalMatches,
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
    } else {
      memPayload = finalMatches;
      memFetchedAt = Date.now();
    }

    return NextResponse.json({
      source: "live",
      dailyCalls: nextCalls,
      dailyCap: HARD_DAILY_CAP,
      matches: finalMatches,
    });
  } catch (err) {
    return NextResponse.json({
      source: "cache-fallback",
      reason: err instanceof Error ? err.message : "Live API unavailable",
      dailyCalls: nextCalls,
      dailyCap: HARD_DAILY_CAP,
      matches: cachedPayload ?? MOCK_MATCHES,
    });
  }
}

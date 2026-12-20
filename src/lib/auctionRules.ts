import type { LiveAuctionTeam } from "@/types/auction";

/**
 * Round a numeric value to two decimal places (for ₹ Cr purse & bid calculations).
 */
export function r2(value: number): number {
  const num = Number.isFinite(value) ? value : 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Format a crore value cleanly (e.g., 12.5 -> "₹12.50 Cr").
 */
export function formatCr(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "₹0.00 Cr";
  }
  return `₹${Number(value).toFixed(2)} Cr`;
}

/**
 * Canonical IPL overseas rule: only IND is domestic.
 */
export function isOverseasCountry(country: string | null | undefined): boolean {
  if (!country) return true;
  const normalized = country.trim().toUpperCase();
  return normalized !== "IND" && normalized !== "INDIA";
}

/**
 * Ported from crickauction: IPL bid increment slabs.
 * - First bid opens at basePrice.
 * - Below ₹5 Cr: +₹0.20 Cr
 * - ₹5 Cr and above: +₹0.25 Cr (or optional custom step in auctioneer console)
 */
export function getNextBidAmount(basePriceCr: number, currentBidCr: number): number {
  const current = Number.isFinite(currentBidCr) ? currentBidCr : 0;
  if (current <= 0) return r2(basePriceCr);
  const step = current < 5 ? 0.2 : current < 10 ? 0.25 : 0.5;
  return r2(current + step);
}

/**
 * Validate whether a franchise can legally win a bid given purse, squad size, and overseas limits.
 */
export function getTeamBidConstraintError(params: {
  team: LiveAuctionTeam;
  bidAmountCr: number;
  isOverseas: boolean;
  maxSquadSize: number;
  maxOverseas: number;
}): string | null {
  const { team, bidAmountCr, isOverseas, maxSquadSize, maxOverseas } = params;

  if (team.squad_count >= maxSquadSize) {
    return `${team.team_code} squad is full (${team.squad_count}/${maxSquadSize})`;
  }
  if (isOverseas && team.overseas_count >= maxOverseas) {
    return `${team.team_code} overseas limit reached (${team.overseas_count}/${maxOverseas})`;
  }
  if (bidAmountCr > Number(team.purse_remaining_cr)) {
    return `${team.team_code} has insufficient purse (${formatCr(team.purse_remaining_cr)} left)`;
  }
  return null;
}

/**
 * Default ordered set priority for auctioneer display.
 */
export function sortSetNames(sets: string[]): string[] {
  const score = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("marquee")) return 0;
    const match = lower.match(/set\s*(\d+)/);
    if (match) return parseInt(match[1], 10);
    if (lower.includes("uncapped")) return 50;
    if (lower.includes("legend")) return 90;
    return 40;
  };

  return [...sets].sort((a, b) => {
    const diff = score(a) - score(b);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
}

/**
 * Default 10 IPL franchises seeded for every new auction.
 */
export const DEFAULT_AUCTION_FRANCHISES = [
  { team_code: "CSK", team_name: "Chennai Super Kings", logo: "🦁", color: "#F59E0B" },
  { team_code: "MI", team_name: "Mumbai Indians", logo: "⚡", color: "#0284C7" },
  { team_code: "RCB", team_name: "Royal Challengers Bengaluru", logo: "👑", color: "#DC2626" },
  { team_code: "KKR", team_name: "Kolkata Knight Riders", logo: "🛡️", color: "#7C3AED" },
  { team_code: "SRH", team_name: "Sunrisers Hyderabad", logo: "🦅", color: "#EA580C" },
  { team_code: "RR", team_name: "Rajasthan Royals", logo: "👑", color: "#EC4899" },
  { team_code: "DC", team_name: "Delhi Capitals", logo: "🐯", color: "#2563EB" },
  { team_code: "GT", team_name: "Gujarat Titans", logo: "⚡", color: "#0F766E" },
  { team_code: "LSG", team_name: "Lucknow Super Giants", logo: "🦅", color: "#06B6D4" },
  { team_code: "PBKS", team_name: "Punjab Kings", logo: "🦁", color: "#E11D48" },
] as const;

export function slugifyAuctionTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Parse a simple CSV string into player objects for bulk upload.
 * Expected headers (case-insensitive):
 * name, country, role, base_price_cr, set_name, age, rating, ipl_matches, ipl_runs, ipl_wickets, ipl_avg, ipl_sr, ipl_econ, ipl_hs, ipl_bb, image, traits
 */
export function parsePlayersCsv(csvText: string) {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const splitRow = (line: string): string[] => {
    const out: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));

  const get = (row: string[], ...keys: string[]) => {
    for (const k of keys) {
      const idx = headers.indexOf(k);
      if (idx !== -1 && row[idx] !== undefined && row[idx] !== "") {
        return row[idx];
      }
    }
    return "";
  };

  const toNum = (val: string, fallback: number | null = null): number | null => {
    if (!val) return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  };

  return lines
    .slice(1)
    .map((line, i) => {
      const row = splitRow(line);
      const name = get(row, "name", "player_name", "player");
      if (!name) return null;

      const country = get(row, "country", "nationality") || "IND";
      const role = get(row, "role", "type") || "Batsman";
      const basePrice = toNum(get(row, "base_price_cr", "base_price", "baseprice"), 1.0) ?? 1.0;
      const setName = get(row, "set_name", "set") || "Set 1";
      const traitsRaw = get(row, "traits");

      return {
        name,
        country,
        role,
        base_price_cr: r2(basePrice),
        set_name: setName,
        is_overseas: isOverseasCountry(country),
        age: toNum(get(row, "age")),
        rating: toNum(get(row, "rating"), 70),
        ipl_matches: toNum(get(row, "ipl_matches", "matches"), 0) ?? 0,
        ipl_runs: toNum(get(row, "ipl_runs", "runs"), 0) ?? 0,
        ipl_wickets: toNum(get(row, "ipl_wickets", "wickets"), 0) ?? 0,
        ipl_avg: toNum(get(row, "ipl_avg", "avg")),
        ipl_sr: toNum(get(row, "ipl_sr", "sr")),
        ipl_econ: toNum(get(row, "ipl_econ", "econ")),
        ipl_hs: get(row, "ipl_hs", "hs") || null,
        ipl_bb: get(row, "ipl_bb", "bb") || null,
        image: get(row, "image", "photo", "avatar") || null,
        traits: traitsRaw ? traitsRaw.split("|").map((t) => t.trim()).filter(Boolean) : [],
        sort_order: i + 1,
      };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null);
}

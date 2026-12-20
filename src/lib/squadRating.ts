import type { LiveAuctionPlayer, LiveAuctionTeam } from "@/types/auction";

export interface TeamSquadRating {
  team: LiveAuctionTeam;
  players: LiveAuctionPlayer[];
  score: number; // 0-100
  grade: "A+" | "A" | "A-" | "B+" | "B" | "C+" | "C" | "D";
  verdict: string;
  strengths: string[];
  weaknesses: string[];
  bestBuy: LiveAuctionPlayer | null;
  topSpend: LiveAuctionPlayer | null;
  roleCounts: {
    batsmen: number;
    bowlers: number;
    allRounders: number;
    keepers: number;
  };
  avgRating: number;
  spentCr: number;
}

function classifyRole(role: string): "bat" | "bowl" | "ar" | "wk" {
  const r = (role || "").toLowerCase();
  if (r.includes("wicket") || r.includes("keeper") || r.includes("wk")) return "wk";
  if (r.includes("all")) return "ar";
  if (r.includes("bowl")) return "bowl";
  return "bat";
}

function toGrade(score: number): TeamSquadRating["grade"] {
  if (score >= 90) return "A+";
  if (score >= 84) return "A";
  if (score >= 78) return "A-";
  if (score >= 72) return "B+";
  if (score >= 66) return "B";
  if (score >= 58) return "C+";
  if (score >= 50) return "C";
  return "D";
}

export function evaluateAuctionSquads(
  teams: LiveAuctionTeam[],
  players: LiveAuctionPlayer[]
): TeamSquadRating[] {
  const results = teams.map((team) => {
    const squad = players.filter((p) => p.status === "sold" && p.sold_to_team === team.team_code);

    const roleCounts = { batsmen: 0, bowlers: 0, allRounders: 0, keepers: 0 };
    for (const p of squad) {
      const k = classifyRole(p.role);
      if (k === "wk") roleCounts.keepers++;
      else if (k === "ar") roleCounts.allRounders++;
      else if (k === "bowl") roleCounts.bowlers++;
      else roleCounts.batsmen++;
    }

    const avgRating =
      squad.length > 0
        ? Math.round(squad.reduce((sum, p) => sum + (p.rating ?? 70), 0) / squad.length)
        : 0;

    const spentCr = Number(
      squad.reduce((sum, p) => sum + Number(p.sold_price_cr ?? 0), 0).toFixed(2)
    );

    const bestBuy =
      squad.length > 0
        ? [...squad].sort((a, b) => {
            const aVal = (a.rating ?? 70) / Math.max(0.5, Number(a.sold_price_cr ?? 1));
            const bVal = (b.rating ?? 70) / Math.max(0.5, Number(b.sold_price_cr ?? 1));
            return bVal - aVal;
          })[0]
        : null;

    const topSpend =
      squad.length > 0
        ? [...squad].sort((a, b) => Number(b.sold_price_cr ?? 0) - Number(a.sold_price_cr ?? 0))[0]
        : null;

    // Score components (0–100)
    const qualityScore = Math.min(40, (avgRating / 90) * 40);
    const sizeScore = Math.min(20, (squad.length / 11) * 20);
    const balanceScore =
      (roleCounts.keepers >= 1 ? 7 : 0) +
      (roleCounts.bowlers >= 3 ? 7 : roleCounts.bowlers * 2) +
      (roleCounts.allRounders >= 2 ? 6 : roleCounts.allRounders * 3) +
      (roleCounts.batsmen >= 3 ? 5 : roleCounts.batsmen * 1.5);
    const efficiencyBonus =
      spentCr > 0 && squad.length >= 4
        ? Math.min(15, ((Number(team.purse_total_cr) - spentCr) / Number(team.purse_total_cr)) * 20 + 5)
        : 0;

    const score =
      squad.length === 0
        ? 0
        : Math.max(30, Math.min(98, Math.round(qualityScore + sizeScore + balanceScore + efficiencyBonus)));

    const strengths: string[] = [];
    const weaknesses: string[] = [];

    if (avgRating >= 80) strengths.push("Elite star power & match-winners");
    if (roleCounts.allRounders >= 2) strengths.push("Strong all-rounder flexibility");
    if (roleCounts.bowlers >= 4) strengths.push("Deep bowling attack");
    if (roleCounts.keepers >= 1) strengths.push("Specialist wicket-keeper locked");
    if (Number(team.purse_remaining_cr) >= 15) strengths.push("Healthy purse flexibility remaining");

    if (squad.length < 11) weaknesses.push(`Needs ${11 - squad.length} more players for a full XI`);
    if (roleCounts.keepers === 0) weaknesses.push("No wicket-keeper drafted yet");
    if (roleCounts.bowlers < 3) weaknesses.push("Light on frontline bowling options");
    if (roleCounts.allRounders === 0) weaknesses.push("Missing multi-skill all-rounders");

    const verdict =
      squad.length === 0
        ? "No players drafted yet — waiting for first winning bid."
        : score >= 84
          ? "Title contender. Balanced XI with high-impact star quality across departments."
          : score >= 70
            ? "Competitive squad with a solid core; one or two tactical additions complete it."
            : "Work in progress — address squad balance gaps in the next round.";

    return {
      team,
      players: squad,
      score,
      grade: squad.length === 0 ? "D" : toGrade(score),
      verdict,
      strengths: strengths.slice(0, 3),
      weaknesses: weaknesses.slice(0, 3),
      bestBuy,
      topSpend,
      roleCounts,
      avgRating,
      spentCr,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

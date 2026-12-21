"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, RefreshCw, Trophy, Flame } from "lucide-react";
import { TeamBadge } from "@/components/common/TeamBadge";

interface BattingRow {
  batsman?: { name?: string };
  "dismissal-text"?: string;
  r?: number;
  b?: number;
  "4s"?: number;
  "6s"?: number;
  sr?: number;
}

interface BowlingRow {
  bowler?: { name?: string };
  o?: number;
  m?: number;
  r?: number;
  w?: number;
  eco?: number;
}

interface ScorecardInning {
  inning?: string;
  batting?: BattingRow[];
  bowling?: BowlingRow[];
  extras?: { r?: number; b?: number; lb?: number; w?: number; nb?: number; p?: number };
  totals?: { R?: number; O?: number; W?: number };
}

interface MatchDetail {
  id?: string;
  name?: string;
  matchType?: string;
  status?: string;
  venue?: string;
  date?: string;
  tossWinner?: string;
  tossChoice?: string;
  matchStarted?: boolean;
  matchEnded?: boolean;
  teamInfo?: { name?: string; shortname?: string; img?: string }[];
  score?: { r?: number; w?: number; o?: number; inning?: string }[];
  scorecard?: ScorecardInning[];
}

function calcRunRate(runs?: number, overs?: number): string | null {
  if (runs === undefined || overs === undefined || overs <= 0) return null;
  const whole = Math.floor(overs);
  const balls = Math.round((overs - whole) * 10);
  const decimalOvers = whole + balls / 6;
  if (decimalOvers <= 0) return null;
  return (runs / decimalOvers).toFixed(2);
}

function findInningForTeam(
  list: { inning?: string }[] | undefined,
  teamName: string,
  fallbackIndex: number
) {
  if (!list || list.length === 0) return undefined;
  const needle = teamName.toLowerCase().trim();
  const found = list.find((item) => item.inning?.toLowerCase().includes(needle));
  return found ?? list[fallbackIndex];
}

export default function MatchScorecardPage() {
  const params = useParams<{ id: string }>();
  const matchId = params?.id;
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [mainTab, setMainTab] = useState<"scorecard" | "performers">("scorecard");
  const [selectedTeamIdx, setSelectedTeamIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadScorecard = () => {
    if (!matchId) return;
    setLoading(true);
    setError(null);
    fetch(`/api/live-scores/${encodeURIComponent(matchId)}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Scorecard unavailable");
        const m = data.match as MatchDetail;
        setMatch(m);
        // Auto-select the 2nd team tab if 2nd innings is in progress
        if ((m.scorecard?.length ?? 0) >= 2 && m.matchStarted && !m.matchEnded) {
          setSelectedTeamIdx(1);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load scorecard.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadScorecard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId]);

  const isLive = Boolean(match?.matchStarted && !match?.matchEnded);
  const teamA = match?.teamInfo?.[0] ?? { name: "Team A", shortname: "T1" };
  const teamB = match?.teamInfo?.[1] ?? { name: "Team B", shortname: "T2" };

  const scoreA = findInningForTeam(match?.score, teamA.name || "", 0) as MatchDetail["score"] extends (infer U)[] | undefined ? U | undefined : never;
  const scoreB = findInningForTeam(match?.score, teamB.name || "", 1) as MatchDetail["score"] extends (infer U)[] | undefined ? U | undefined : never;

  const inningA = findInningForTeam(match?.scorecard, teamA.name || "", 0) as ScorecardInning | undefined;
  const inningB = findInningForTeam(match?.scorecard, teamB.name || "", 1) as ScorecardInning | undefined;

  const inningsList = [
    { team: teamA, score: scoreA, inning: inningA },
    { team: teamB, score: scoreB, inning: inningB },
  ];

  const activeEntry = inningsList[selectedTeamIdx] ?? inningsList[0];
  const activeScore = activeEntry?.score;
  const activeInning = activeEntry?.inning;

  // Currently batting batters (not out) for live banner
  const activeNotOuts = useMemo(() => {
    const latestInn = match?.scorecard?.[match.scorecard.length - 1];
    if (!latestInn || !isLive) return [];
    return (latestInn.batting || [])
      .filter((b) => {
        const d = (b["dismissal-text"] || "").toLowerCase();
        return d === "batting" || d.includes("not out") || d === "";
      })
      .slice(0, 2);
  }, [match?.scorecard, isLive]);

  // Top performers across all innings
  const { topBatters, topBowlers } = useMemo(() => {
    const batters: BattingRow[] = [];
    const bowlers: BowlingRow[] = [];
    for (const inn of match?.scorecard || []) {
      for (const b of inn.batting || []) if (b.batsman?.name) batters.push(b);
      for (const bw of inn.bowling || []) if (bw.bowler?.name) bowlers.push(bw);
    }
    batters.sort((a, b) => (b.r ?? 0) - (a.r ?? 0) || (b.sr ?? 0) - (a.sr ?? 0));
    bowlers.sort((a, b) => (b.w ?? 0) - (a.w ?? 0) || (a.r ?? 999) - (b.r ?? 999));
    return { topBatters: batters.slice(0, 4), topBowlers: bowlers.slice(0, 4) };
  }, [match?.scorecard]);

  const crrA = calcRunRate(scoreA?.r, scoreA?.o);
  const crrB = calcRunRate(scoreB?.r, scoreB?.o);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/live-scores"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#111827]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Live Scores
        </Link>
        <button
          onClick={loadScorecard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#F04438] text-xs font-bold text-[#111827] transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading && !match && (
        <div className="editorial-card rounded-2xl p-12 text-center text-sm text-[#64748B]">
          Loading scorecard...
        </div>
      )}

      {error && (
        <div className="editorial-card rounded-2xl p-8 text-center space-y-2 border border-rose-500/30">
          <h2 className="text-base font-bold text-[#111827]">Scorecard Unavailable</h2>
          <p className="text-xs text-[#64748B]">{error}</p>
        </div>
      )}

      {match && (
        <div className="editorial-card rounded-2xl overflow-hidden">
          {/* Google/Cricbuzz-Style Match Hero Header */}
          <div className="p-5 sm:p-6 space-y-5 border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#64748B] truncate pr-3">
                {match.name || `${(match.matchType || "Match").toUpperCase()}`}
              </span>
              {isLive ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#159B68] shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#159B68] animate-pulse" />
                  Live
                </span>
              ) : (
                <span className="text-[11px] font-bold text-[#64748B] uppercase shrink-0">
                  {match.matchEnded ? "Completed" : "Upcoming"}
                </span>
              )}
            </div>

            {/* Dual-Team Score Showdown */}
            <div className="grid grid-cols-2 gap-4 items-center">
              {/* Team A */}
              <div className="flex items-center justify-between sm:justify-start gap-4">
                <div className="flex flex-col items-center sm:items-start gap-2">
                  <TeamBadge
                    code={teamA.shortname || teamA.name || "T1"}
                    name={teamA.name}
                    imgUrl={teamA.img}
                    size="lg"
                  />
                  <span className="text-xs sm:text-sm font-bold text-[#111827] text-center sm:text-left">
                    {teamA.name}
                  </span>
                </div>
                <div className="text-right sm:text-left">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#111827] tabular-nums">
                    {scoreA ? `${scoreA.r ?? 0}${scoreA.w !== undefined ? `/${scoreA.w}` : ""}` : "—"}
                  </div>
                  {scoreA?.o !== undefined && (
                    <div className="text-xs text-[#64748B] tabular-nums">({scoreA.o})</div>
                  )}
                </div>
              </div>

              {/* Team B */}
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-left sm:text-right order-2 sm:order-1">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#111827] tabular-nums">
                    {scoreB ? `${scoreB.r ?? 0}${scoreB.w !== undefined ? `/${scoreB.w}` : ""}` : "Yet to bat"}
                  </div>
                  {scoreB?.o !== undefined && (
                    <div className="text-xs text-[#64748B] tabular-nums">({scoreB.o})</div>
                  )}
                </div>
                <div className="flex flex-col items-center sm:items-end gap-2 order-1 sm:order-2">
                  <TeamBadge
                    code={teamB.shortname || teamB.name || "T2"}
                    name={teamB.name}
                    imgUrl={teamB.img}
                    size="lg"
                  />
                  <span className="text-xs sm:text-sm font-bold text-[#111827] text-center sm:text-right">
                    {teamB.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Centered Status & CRR Line */}
            <div className="text-center space-y-1">
              <div className="text-sm sm:text-base font-bold text-[#111827]">
                {match.status}
                {(crrB || crrA) && (
                  <span className="text-[#64748B] font-semibold">
                    {" "}• CRR: {crrB || crrA}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#64748B]">
                {match.matchType && (
                  <span className="uppercase font-semibold">{match.matchType}</span>
                )}
                {match.venue && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {match.venue}
                  </span>
                )}
                {match.date && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {match.date}
                  </span>
                )}
              </div>
            </div>

            {/* Live Crease Summary */}
            {activeNotOuts.length > 0 && (
              <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                <span className="font-semibold text-[#159B68]">At the crease</span>
                <div className="flex flex-wrap gap-4">
                  {activeNotOuts.map((b, i) => (
                    <span key={i} className="text-[#111827] font-semibold tabular-nums">
                      {b.batsman?.name}: {b.r ?? 0}* ({b.b ?? 0})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary Underline Tabs: SCORECARD | TOP PERFORMERS */}
          <div className="grid grid-cols-2 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <button
              onClick={() => setMainTab("scorecard")}
              className={`py-3.5 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-colors ${
                mainTab === "scorecard"
                  ? "border-[#F04438] text-[#111827]"
                  : "border-transparent text-[#64748B] hover:text-[#111827]"
              }`}
            >
              Scorecard
            </button>
            <button
              onClick={() => setMainTab("performers")}
              className={`py-3.5 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-colors ${
                mainTab === "performers"
                  ? "border-[#F04438] text-[#111827]"
                  : "border-transparent text-[#64748B] hover:text-[#111827]"
              }`}
            >
              Top Performers
            </button>
          </div>

          {mainTab === "scorecard" && (
            <>
              {/* ALWAYS-VISIBLE 2-TEAM INNINGS TOGGLE BAR */}
              <div className="grid grid-cols-2 border-b border-[#E2E8F0]">
                {inningsList.map((entry, idx) => {
                  const active = selectedTeamIdx === idx;
                  const scoreStr = entry.score
                    ? ` (${entry.score.r ?? 0}${entry.score.w !== undefined ? `/${entry.score.w}` : ""})`
                    : "";
                  return (
                    <button
                      key={entry.team.name || idx}
                      onClick={() => setSelectedTeamIdx(idx)}
                      className={`py-3.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors truncate ${
                        active
                          ? "border-[#F04438] text-[#111827] bg-white"
                          : "border-transparent text-[#64748B] hover:text-[#111827]"
                      }`}
                    >
                      {entry.team.name}
                      <span className="tabular-nums text-[11px] opacity-80">{scoreStr}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Team Inning Tables */}
              {activeInning ? (
                <div>
                  {/* Batting Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-semibold">
                        <tr>
                          <th className="px-4 sm:px-5 py-3">Batting</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">R</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">B</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">4s</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">6s</th>
                          <th className="px-3 sm:px-5 py-3 text-right">S/R</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9]">
                        {(activeInning.batting || []).map((b, i) => {
                          const notOut =
                            (b["dismissal-text"] || "").toLowerCase().includes("not out") ||
                            (b["dismissal-text"] || "").toLowerCase() === "batting";
                          return (
                            <tr key={i} className="hover:bg-[#F8FAFC]">
                              <td className="px-4 sm:px-5 py-3">
                                <div className="font-bold text-[#111827]">
                                  {b.batsman?.name || "—"}
                                  {notOut ? "*" : ""}
                                </div>
                                <div className="text-[11px] text-[#64748B] mt-0.5">
                                  {b["dismissal-text"] || ""}
                                </div>
                              </td>
                              <td className="px-2.5 sm:px-4 py-3 text-right font-extrabold text-[#111827] tabular-nums">
                                {b.r ?? 0}
                              </td>
                              <td className="px-2.5 sm:px-4 py-3 text-right text-[#64748B] tabular-nums">
                                {b.b ?? 0}
                              </td>
                              <td className="px-2.5 sm:px-4 py-3 text-right text-[#64748B] tabular-nums">
                                {b["4s"] ?? 0}
                              </td>
                              <td className="px-2.5 sm:px-4 py-3 text-right text-[#64748B] tabular-nums">
                                {b["6s"] ?? 0}
                              </td>
                              <td className="px-3 sm:px-5 py-3 text-right text-[#64748B] tabular-nums">
                                {b.sr !== undefined ? Number(b.sr).toFixed(1) : "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Extras / Total Summary */}
                  {(activeInning.extras || activeScore) && (
                    <div className="px-4 sm:px-5 py-3 border-t border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#64748B]">
                        Extras:{" "}
                        <strong className="text-[#111827] tabular-nums">
                          {activeInning.extras?.r ?? 0}
                        </strong>{" "}
                        {activeInning.extras &&
                          `(b ${activeInning.extras.b ?? 0}, lb ${activeInning.extras.lb ?? 0}, w ${activeInning.extras.w ?? 0}, nb ${activeInning.extras.nb ?? 0})`}
                      </span>
                      {activeScore && (
                        <span className="font-extrabold text-[#111827] tabular-nums">
                          Total: {activeScore.r ?? 0}/{activeScore.w ?? 0} ({activeScore.o ?? 0} ov)
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bowling Table */}
                  <div className="overflow-x-auto pt-2">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-semibold">
                        <tr>
                          <th className="px-4 sm:px-5 py-3">Bowling</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">O</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">M</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">R</th>
                          <th className="px-2.5 sm:px-4 py-3 text-right">W</th>
                          <th className="px-3 sm:px-5 py-3 text-right">Econ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9]">
                        {(activeInning.bowling || []).map((bw, i) => (
                          <tr key={i} className="hover:bg-[#F8FAFC]">
                            <td className="px-4 sm:px-5 py-3 font-bold text-[#111827]">
                              {bw.bowler?.name || "—"}
                            </td>
                            <td className="px-2.5 sm:px-4 py-3 text-right text-[#64748B] tabular-nums">
                              {bw.o ?? 0}
                            </td>
                            <td className="px-2.5 sm:px-4 py-3 text-right text-[#64748B] tabular-nums">
                              {bw.m ?? 0}
                            </td>
                            <td className="px-2.5 sm:px-4 py-3 text-right text-[#64748B] tabular-nums">
                              {bw.r ?? 0}
                            </td>
                            <td className="px-2.5 sm:px-4 py-3 text-right font-extrabold text-[#159B68] tabular-nums">
                              {bw.w ?? 0}
                            </td>
                            <td className="px-3 sm:px-5 py-3 text-right text-[#64748B] tabular-nums">
                              {bw.eco !== undefined ? Number(bw.eco).toFixed(2) : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-10 text-center text-xs text-[#64748B]">
                  Innings scorecard for <strong className="text-[#111827]">{activeEntry?.team.name}</strong> has not been published yet. Check back after the innings begins or click Refresh.
                </div>
              )}
            </>
          )}

          {mainTab === "performers" && (
            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FF8A24]">
                  <Trophy className="w-4 h-4" /> Top Batters
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {topBatters.map((b, i) => (
                    <div key={i} className="py-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-[#111827] text-sm">{b.batsman?.name}</div>
                        <div className="text-[11px] text-[#64748B]">
                          {b["4s"] ?? 0} fours • {b["6s"] ?? 0} sixes • SR {b.sr ?? "—"}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className="text-lg font-extrabold text-[#111827]">{b.r ?? 0}</span>
                        <span className="text-xs text-[#64748B] ml-1">({b.b ?? 0})</span>
                      </div>
                    </div>
                  ))}
                  {topBatters.length === 0 && (
                    <p className="py-6 text-xs text-[#64748B]">No batting stats available yet.</p>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#159B68]">
                  <Flame className="w-4 h-4" /> Top Bowlers
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {topBowlers.map((bw, i) => (
                    <div key={i} className="py-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-[#111827] text-sm">{bw.bowler?.name}</div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">
                          {bw.o ?? 0} ov • {bw.m ?? 0} m • Econ {bw.eco ?? "—"}
                        </div>
                      </div>
                      <div className="text-right font-extrabold text-lg text-[#159B68] tabular-nums">
                        {bw.w ?? 0}/{bw.r ?? 0}
                      </div>
                    </div>
                  ))}
                  {topBowlers.length === 0 && (
                    <p className="py-6 text-xs text-[#64748B]">No bowling stats available yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

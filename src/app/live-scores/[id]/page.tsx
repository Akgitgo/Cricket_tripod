"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, RefreshCw, Radio, Trophy, Flame } from "lucide-react";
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

export default function MatchScorecardPage() {
  const params = useParams<{ id: string }>();
  const matchId = params?.id;
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [inningFilter, setInningFilter] = useState<"all" | number>("all");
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
        setMatch(data.match as MatchDetail);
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

  const innings = match?.scorecard || [];
  const isLive = Boolean(match?.matchStarted && !match?.matchEnded);

  // Extract Top Performers across ALL innings
  const { topBatters, topBowlers } = useMemo(() => {
    const batters: (BattingRow & { inning?: string })[] = [];
    const bowlers: (BowlingRow & { inning?: string })[] = [];

    for (const inn of innings) {
      for (const b of inn.batting || []) {
        if (b.batsman?.name) batters.push({ ...b, inning: inn.inning });
      }
      for (const bw of inn.bowling || []) {
        if (bw.bowler?.name) bowlers.push({ ...bw, inning: inn.inning });
      }
    }

    batters.sort((a, b) => (b.r ?? 0) - (a.r ?? 0) || (b.sr ?? 0) - (a.sr ?? 0));
    bowlers.sort(
      (a, b) =>
        (b.w ?? 0) - (a.w ?? 0) ||
        (a.r ?? 999) - (b.r ?? 999) ||
        (a.eco ?? 99) - (b.eco ?? 99)
    );

    return {
      topBatters: batters.slice(0, 3),
      topBowlers: bowlers.slice(0, 3),
    };
  }, [innings]);

  const visibleInnings =
    inningFilter === "all"
      ? innings.map((inn, idx) => ({ inn, idx }))
      : innings[inningFilter]
        ? [{ inn: innings[inningFilter], idx: inningFilter }]
        : [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/live-scores"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#111827]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Live Scores
        </Link>

        <button
          onClick={loadScorecard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#111827] text-xs font-bold text-[#111827]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading && !match && (
        <div className="editorial-card rounded-2xl p-12 text-center text-sm text-[#64748B]">
          Loading full scorecard...
        </div>
      )}

      {error && (
        <div className="editorial-card rounded-2xl p-8 text-center space-y-2 border border-rose-500/30">
          <h2 className="text-base font-bold text-[#111827]">Scorecard Unavailable</h2>
          <p className="text-xs text-[#64748B]">{error}</p>
        </div>
      )}

      {match && (
        <>
          {/* Match Header Card */}
          <div className="editorial-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                {(match.matchType || "MATCH").toUpperCase()}
              </span>
              {isLive ? (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#159B68] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
                  <Radio className="w-3 h-3 animate-pulse" /> LIVE
                </span>
              ) : (
                <span className="text-[10px] font-bold text-[#64748B] bg-[#F5F6F8] px-2.5 py-0.5 rounded-full">
                  {match.matchEnded ? "RESULT" : "UPCOMING"}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-[#111827]">
              {match.name}
            </h1>

            {/* Team Scores */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(match.teamInfo || []).slice(0, 2).map((t, idx) => {
                const sc = match.score?.[idx];
                return (
                  <div
                    key={t.name || idx}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <TeamBadge
                        code={t.shortname || t.name || "T"}
                        name={t.name}
                        imgUrl={t.img}
                        size="md"
                      />
                      <span className="font-bold text-sm text-[#111827] truncate">{t.name}</span>
                    </div>
                    <span className="font-extrabold text-base text-[#111827] tabular-nums shrink-0">
                      {sc ? `${sc.r ?? 0}/${sc.w ?? 0} (${sc.o ?? 0})` : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="text-sm font-bold text-[#F04438]">{match.status}</div>

            <div className="flex flex-wrap gap-4 text-xs text-[#64748B] pt-3 border-t border-[#E2E8F0]">
              {match.venue && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {match.venue}
                </span>
              )}
              {match.date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {match.date}
                </span>
              )}
              {match.tossWinner && (
                <span>
                  Toss: <strong className="text-[#111827]">{match.tossWinner}</strong> elected to{" "}
                  {match.tossChoice}
                </span>
              )}
            </div>
          </div>

          {/* Top Performers Section */}
          {(topBatters.length > 0 || topBowlers.length > 0) && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="editorial-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FF8A24]">
                  <Trophy className="w-4 h-4" /> Top Batters
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {topBatters.map((b, i) => (
                    <div key={i} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-[#111827] truncate">{b.batsman?.name}</div>
                        <div className="text-[11px] text-[#64748B] truncate">
                          {b["4s"] ?? 0} fours • {b["6s"] ?? 0} sixes • SR {b.sr ?? "—"}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-base font-extrabold text-[#111827] tabular-nums">
                          {b.r ?? 0}
                        </span>
                        <span className="text-[11px] text-[#64748B] ml-1 tabular-nums">
                          ({b.b ?? 0})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="editorial-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#159B68]">
                  <Flame className="w-4 h-4" /> Top Bowlers
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {topBowlers.map((bw, i) => (
                    <div key={i} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-[#111827] truncate">{bw.bowler?.name}</div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">
                          {bw.o ?? 0} overs • {bw.m ?? 0} maidens • Econ {bw.eco ?? "—"}
                        </div>
                      </div>
                      <div className="text-right shrink-0 font-extrabold text-base text-[#159B68] tabular-nums">
                        {bw.w ?? 0}/{bw.r ?? 0}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Filter Tabs — Defaults to ALL INNINGS so both are visible! */}
          {innings.length > 0 ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                <button
                  onClick={() => setInningFilter("all")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    inningFilter === "all"
                      ? "bg-[#F04438] text-white"
                      : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]"
                  }`}
                >
                  All Innings ({innings.length})
                </button>
                {innings.map((inn, idx) => (
                  <button
                    key={inn.inning || idx}
                    onClick={() => setInningFilter(idx)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                      inningFilter === idx
                        ? "bg-[#F04438] text-white"
                        : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]"
                    }`}
                  >
                    {idx + 1}
                    {idx === 0 ? "st" : idx === 1 ? "nd" : idx === 2 ? "rd" : "th"} Innings
                    {inn.inning ? ` — ${inn.inning.split("Inning")[0].trim()}` : ""}
                  </button>
                ))}
              </div>

              {visibleInnings.map(({ inn, idx }) => {
                const label = `${idx + 1}${idx === 0 ? "st" : idx === 1 ? "nd" : idx === 2 ? "rd" : "th"} Innings`;
                return (
                  <section key={inn.inning || idx} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                      <h2 className="text-lg font-extrabold font-heading text-[#111827]">
                        {label}: {inn.inning || `Innings ${idx + 1}`}
                      </h2>
                      {match.score?.[idx] && (
                        <span className="text-sm font-extrabold text-[#F04438] tabular-nums">
                          {match.score[idx].r ?? 0}/{match.score[idx].w ?? 0} ({match.score[idx].o ?? 0})
                        </span>
                      )}
                    </div>

                    {/* Separate Batting Table */}
                    <div className="editorial-card rounded-2xl overflow-x-auto">
                      <div className="px-5 py-3 border-b border-[#E2E8F0] text-xs font-extrabold uppercase tracking-wider text-[#111827]">
                        {label} — Batting
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[10px]">
                          <tr>
                            <th className="px-4 py-2.5">Batter</th>
                            <th className="px-4 py-2.5 text-center">R</th>
                            <th className="px-4 py-2.5 text-center">B</th>
                            <th className="px-4 py-2.5 text-center">4s</th>
                            <th className="px-4 py-2.5 text-center">6s</th>
                            <th className="px-4 py-2.5 text-center">SR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {(inn.batting || []).map((b, i) => (
                            <tr key={i}>
                              <td className="px-4 py-2.5">
                                <div className="font-bold text-[#111827]">{b.batsman?.name || "—"}</div>
                                <div className="text-[11px] text-[#64748B]">
                                  {b["dismissal-text"] || ""}
                                </div>
                              </td>
                              <td className="px-4 py-2.5 text-center font-extrabold text-[#111827] tabular-nums">
                                {b.r ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {b.b ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {b["4s"] ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {b["6s"] ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {b.sr ?? "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Separate Bowling Table */}
                    <div className="editorial-card rounded-2xl overflow-x-auto">
                      <div className="px-5 py-3 border-b border-[#E2E8F0] text-xs font-extrabold uppercase tracking-wider text-[#111827]">
                        {label} — Bowling
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[10px]">
                          <tr>
                            <th className="px-4 py-2.5">Bowler</th>
                            <th className="px-4 py-2.5 text-center">O</th>
                            <th className="px-4 py-2.5 text-center">M</th>
                            <th className="px-4 py-2.5 text-center">R</th>
                            <th className="px-4 py-2.5 text-center">W</th>
                            <th className="px-4 py-2.5 text-center">Econ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {(inn.bowling || []).map((bw, i) => (
                            <tr key={i}>
                              <td className="px-4 py-2.5 font-bold text-[#111827]">
                                {bw.bowler?.name || "—"}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {bw.o ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {bw.m ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {bw.r ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center font-extrabold text-[#159B68] tabular-nums">
                                {bw.w ?? 0}
                              </td>
                              <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">
                                {bw.eco ?? "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="editorial-card rounded-2xl p-8 text-center text-xs text-[#64748B]">
              Detailed scorecard is not available for this fixture yet.
            </div>
          )}
        </>
      )}
    </div>
  );
}

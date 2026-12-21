"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, RefreshCw, Radio } from "lucide-react";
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
  const [activeInning, setActiveInning] = useState(0);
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
  const currentInning = innings[activeInning];
  const isLive = Boolean(match?.matchStarted && !match?.matchEnded);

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
                      <TeamBadge code={t.shortname || t.name || "T"} name={t.name} imgUrl={t.img} size="md" />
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
                  Toss: <strong className="text-[#111827]">{match.tossWinner}</strong> elected to {match.tossChoice}
                </span>
              )}
            </div>
          </div>

          {/* Innings Tabs & Tables */}
          {innings.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                {innings.map((inn, idx) => (
                  <button
                    key={inn.inning || idx}
                    onClick={() => setActiveInning(idx)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                      activeInning === idx
                        ? "bg-[#F04438] text-white"
                        : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]"
                    }`}
                  >
                    {inn.inning || `Innings ${idx + 1}`}
                  </button>
                ))}
              </div>

              {currentInning && (
                <div className="space-y-5">
                  {/* Batting Table */}
                  <div className="editorial-card rounded-2xl overflow-x-auto">
                    <div className="px-5 py-3 border-b border-[#E2E8F0] text-xs font-extrabold uppercase tracking-wider text-[#111827]">
                      Batting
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
                        {(currentInning.batting || []).map((b, i) => (
                          <tr key={i}>
                            <td className="px-4 py-2.5">
                              <div className="font-bold text-[#111827]">{b.batsman?.name || "—"}</div>
                              <div className="text-[11px] text-[#64748B]">{b["dismissal-text"] || ""}</div>
                            </td>
                            <td className="px-4 py-2.5 text-center font-extrabold text-[#111827] tabular-nums">{b.r ?? 0}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{b.b ?? 0}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{b["4s"] ?? 0}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{b["6s"] ?? 0}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{b.sr ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Bowling Table */}
                  <div className="editorial-card rounded-2xl overflow-x-auto">
                    <div className="px-5 py-3 border-b border-[#E2E8F0] text-xs font-extrabold uppercase tracking-wider text-[#111827]">
                      Bowling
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
                        {(currentInning.bowling || []).map((bw, i) => (
                          <tr key={i}>
                            <td className="px-4 py-2.5 font-bold text-[#111827]">{bw.bowler?.name || "—"}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{bw.o ?? 0}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{bw.m ?? 0}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{bw.r ?? 0}</td>
                            <td className="px-4 py-2.5 text-center font-extrabold text-[#159B68] tabular-nums">{bw.w ?? 0}</td>
                            <td className="px-4 py-2.5 text-center text-[#64748B] tabular-nums">{bw.eco ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="editorial-card rounded-2xl p-8 text-center text-xs text-[#64748B]">
              Detailed ball-by-ball scorecard is not available for this fixture yet.
            </div>
          )}
        </>
      )}
    </div>
  );
}

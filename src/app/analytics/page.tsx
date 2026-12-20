"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, Flame, GitCompare, Trophy, Users } from "lucide-react";
import { IPL_PLAYERS_SEED } from "@/data/iplPlayersSeed";

export default function AnalyticsPage() {
  const [p1Name, setP1Name] = useState(IPL_PLAYERS_SEED[0]?.name || "");
  const [p2Name, setP2Name] = useState(IPL_PLAYERS_SEED[1]?.name || "");

  const topBatters = useMemo(
    () =>
      [...IPL_PLAYERS_SEED]
        .filter((p) => p.ipl_runs > 0)
        .sort((a, b) => b.ipl_runs - a.ipl_runs)
        .slice(0, 8),
    []
  );

  const topBowlers = useMemo(
    () =>
      [...IPL_PLAYERS_SEED]
        .filter((p) => p.ipl_wickets > 0)
        .sort((a, b) => b.ipl_wickets - a.ipl_wickets)
        .slice(0, 8),
    []
  );

  const roleBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of IPL_PLAYERS_SEED) {
      counts[p.role] = (counts[p.role] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, []);

  const maxRuns = topBatters[0]?.ipl_runs || 1;
  const maxWickets = topBowlers[0]?.ipl_wickets || 1;

  const p1 = IPL_PLAYERS_SEED.find((p) => p.name === p1Name) || IPL_PLAYERS_SEED[0];
  const p2 = IPL_PLAYERS_SEED.find((p) => p.name === p2Name) || IPL_PLAYERS_SEED[1];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#F04438]">
            IPL Data Lab
          </span>
          <h1 className="text-3xl font-extrabold font-heading text-[#111827] mt-1 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-[#F04438]" />
            Cricket Analytics & Head-to-Head Compare
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Interactive career leaders, role splits & player duels across {IPL_PLAYERS_SEED.length} IPL players.
          </p>
        </div>

        <Link
          href="/ipl/playing-xi"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#111827] hover:bg-[#F04438] text-white text-xs font-bold rounded-lg self-start transition-colors"
        >
          <Users className="w-4 h-4" /> Playing XI Builder
        </Link>
      </div>

      {/* Head-to-Head */}
      <section className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <h2 className="text-lg font-extrabold text-[#111827] flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-[#F04438]" />
            Head-to-Head Player Comparison
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              className="bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg px-3 py-2 text-xs font-semibold text-[#111827]"
            >
              {IPL_PLAYERS_SEED.map((p) => (
                <option key={`p1-${p.name}`} value={p.name}>
                  {p.name} ({p.role})
                </option>
              ))}
            </select>
            <span className="text-xs font-extrabold text-[#64748B]">VS</span>
            <select
              value={p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              className="bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg px-3 py-2 text-xs font-semibold text-[#111827]"
            >
              {IPL_PLAYERS_SEED.map((p) => (
                <option key={`p2-${p.name}`} value={p.name}>
                  {p.name} ({p.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { label: "Overall Rating", a: p1.rating, b: p2.rating },
            { label: "IPL Matches", a: p1.ipl_matches, b: p2.ipl_matches },
            { label: "IPL Runs", a: p1.ipl_runs, b: p2.ipl_runs },
            { label: "IPL Wickets", a: p1.ipl_wickets, b: p2.ipl_wickets },
            { label: "Strike Rate", a: p1.ipl_sr ?? 0, b: p2.ipl_sr ?? 0 },
          ].map((stat) => {
            const total = Math.max(1, stat.a + stat.b);
            const aPct = Math.round((stat.a / total) * 100);
            return (
              <div key={stat.label} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className={stat.a >= stat.b ? "text-[#159B68]" : "text-[#111827]"}>
                    {p1.name}: <span className="tabular-nums">{stat.a}</span>
                  </span>
                  <span className="text-[#64748B] uppercase text-[10px] tracking-wider">{stat.label}</span>
                  <span className={stat.b >= stat.a ? "text-[#F04438]" : "text-[#111827]"}>
                    <span className="tabular-nums">{stat.b}</span> : {p2.name}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden flex">
                  <div className="bg-[#159B68] h-full transition-all" style={{ width: `${aPct}%` }} />
                  <div className="bg-[#F04438] h-full transition-all" style={{ width: `${100 - aPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
          <h2 className="text-lg font-extrabold text-[#111827] flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#FF8A24]" />
            Top IPL Run Scorers
          </h2>
          <div className="space-y-3">
            {topBatters.map((p, idx) => (
              <div key={p.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#111827]">
                    <span className="text-[#64748B] tabular-nums mr-2">#{idx + 1}</span>
                    {p.name}
                  </span>
                  <span className="tabular-nums font-extrabold text-[#111827]">
                    {p.ipl_runs.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#F04438] to-[#FF8A24] rounded-full"
                    style={{ width: `${Math.round((p.ipl_runs / maxRuns) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
          <h2 className="text-lg font-extrabold text-[#111827] flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#0284C7]" />
            Top IPL Wicket Takers
          </h2>
          <div className="space-y-3">
            {topBowlers.map((p, idx) => (
              <div key={p.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#111827]">
                    <span className="text-[#64748B] tabular-nums mr-2">#{idx + 1}</span>
                    {p.name}
                  </span>
                  <span className="tabular-nums font-extrabold text-[#111827]">
                    {p.ipl_wickets} wkts
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0284C7] to-[#159B68] rounded-full"
                    style={{ width: `${Math.round((p.ipl_wickets / maxWickets) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
        <h2 className="text-lg font-extrabold text-[#111827]">Player Pool Breakdown by Role</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {roleBreakdown.map(([role, count]) => (
            <div key={role} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-center">
              <div className="text-xs font-bold uppercase text-[#64748B]">{role}</div>
              <div className="text-3xl font-extrabold text-[#111827] mt-1 tabular-nums">{count}</div>
              <div className="text-[11px] font-semibold text-[#F04438] mt-0.5">
                {Math.round((count / IPL_PLAYERS_SEED.length) * 100)}% of pool
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

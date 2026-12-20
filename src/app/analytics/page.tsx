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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#E53935]">
            IPL Data Lab
          </span>
          <h1 className="text-3xl font-black font-heading text-white mt-1 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-[#F59E0B]" />
            Cricket Analytics & Head-to-Head Compare
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-1">
            Powered by our {IPL_PLAYERS_SEED.length}-player IPL database — interactive leaders, role splits & player duels.
          </p>
        </div>

        <Link
          href="/ipl/playing-xi"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold rounded-xl self-start"
        >
          <Users className="w-4 h-4" /> Playing XI Builder
        </Link>
      </div>

      {/* Head-to-Head Player Comparison */}
      <section className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-[#E53935]" />
            Head-to-Head Player Comparison
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              className="bg-[#111318] border border-[#303640] rounded px-3 py-1.5 text-xs text-white"
            >
              {IPL_PLAYERS_SEED.map((p) => (
                <option key={`p1-${p.name}`} value={p.name}>
                  {p.name} ({p.role})
                </option>
              ))}
            </select>
            <span className="text-xs font-black text-[#A3A8B3]">VS</span>
            <select
              value={p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              className="bg-[#111318] border border-[#303640] rounded px-3 py-1.5 text-xs text-white"
            >
              {IPL_PLAYERS_SEED.map((p) => (
                <option key={`p2-${p.name}`} value={p.name}>
                  {p.name} ({p.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3">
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
              <div key={stat.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className={stat.a >= stat.b ? "text-emerald-400" : "text-white"}>
                    {p1.name}: {stat.a}
                  </span>
                  <span className="text-[#A3A8B3] uppercase text-[10px]">{stat.label}</span>
                  <span className={stat.b >= stat.a ? "text-[#F59E0B]" : "text-white"}>
                    {stat.b}: {p2.name}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#111318] overflow-hidden flex">
                  <div className="bg-emerald-500 h-full transition-all" style={{ width: `${aPct}%` }} />
                  <div className="bg-[#F59E0B] h-full transition-all" style={{ width: `${100 - aPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Run Scorers */}
        <section className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-4">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F59E0B]" />
            Top IPL Run Scorers
          </h2>
          <div className="space-y-3">
            {topBatters.map((p, idx) => (
              <div key={p.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">
                    <span className="text-[#A3A8B3] font-mono mr-2">#{idx + 1}</span>
                    {p.name}
                  </span>
                  <span className="font-mono font-black text-[#F59E0B]">{p.ipl_runs.toLocaleString()}</span>
                </div>
                <div className="h-2 rounded-full bg-[#111318] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#E53935] to-[#F59E0B] rounded-full"
                    style={{ width: `${Math.round((p.ipl_runs / maxRuns) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Top Wicket Takers */}
        <section className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-4">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-sky-400" />
            Top IPL Wicket Takers
          </h2>
          <div className="space-y-3">
            {topBowlers.map((p, idx) => (
              <div key={p.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">
                    <span className="text-[#A3A8B3] font-mono mr-2">#{idx + 1}</span>
                    {p.name}
                  </span>
                  <span className="font-mono font-black text-sky-400">{p.ipl_wickets} wkts</span>
                </div>
                <div className="h-2 rounded-full bg-[#111318] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 rounded-full"
                    style={{ width: `${Math.round((p.ipl_wickets / maxWickets) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Role Distribution */}
      <section className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-4">
        <h2 className="text-lg font-extrabold text-white">Player Pool Breakdown by Role</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {roleBreakdown.map(([role, count]) => (
            <div key={role} className="p-4 rounded-xl bg-[#111318] border border-[#303640] text-center">
              <div className="text-xs font-bold uppercase text-[#A3A8B3]">{role}</div>
              <div className="text-3xl font-black text-white mt-1">{count}</div>
              <div className="text-[11px] text-[#F59E0B] mt-0.5">
                {Math.round((count / IPL_PLAYERS_SEED.length) * 100)}% of pool
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, Repeat, Users, BarChart3 } from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { MOCK_TRADES } from "@/data/mockTrades";
import { IPL_PLAYERS_SEED } from "@/data/iplPlayersSeed";
import { TradeCard } from "@/components/cards/TradeCard";
import { TeamLiveNews } from "@/components/teams/TeamLiveNews";

export function generateStaticParams() {
  return IPL_TEAMS.map((t) => ({ code: t.code.toLowerCase() }));
}

export default async function TeamHubPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const team = IPL_TEAMS.find((t) => t.code.toLowerCase() === code.toLowerCase());
  if (!team) notFound();

  const teamTrades = MOCK_TRADES.filter(
    (tr) =>
      tr.from_team.toLowerCase() === team.code.toLowerCase() ||
      tr.to_team.toLowerCase() === team.code.toLowerCase()
  );

  // Featured high-rating players from the 321-player pool
  const marqueePlayers = [...IPL_PLAYERS_SEED]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <Link
        href="/ipl"
        className="inline-flex items-center gap-1.5 text-xs text-[#A3A8B3] hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to IPL Hub
      </Link>

      {/* Franchise Hero Banner */}
      <div
        className="rounded-2xl p-6 sm:p-10 border border-[#303640] relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${team.primary_color}25 0%, #191D25 55%, #111318 100%)`,
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-4xl">{team.logo}</span>
              <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full bg-white/10 text-white">
                {team.code} • IPL Franchise Hub
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black font-heading text-white">
              {team.name}
            </h1>
            <p className="text-sm text-[#A3A8B3] max-w-2xl">
              Live news wire, trade rumors, auction purse intelligence, and dream Playing XI builder for {team.name}.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="p-4 rounded-xl bg-[#111318]/90 border border-[#303640] text-center">
              <div className="text-[10px] uppercase text-[#A3A8B3] font-bold">Purse Left</div>
              <div className="text-2xl font-black font-mono text-[#F59E0B]">
                ₹{team.remaining_purse_cr} Cr
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#111318]/90 border border-[#303640] text-center">
              <div className="text-[10px] uppercase text-[#A3A8B3] font-bold">Slots Filled</div>
              <div className="text-2xl font-black text-white">
                {team.squad_count}/25
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#111318]/90 border border-[#303640] text-center col-span-2 sm:col-span-1">
              <div className="text-[10px] uppercase text-[#A3A8B3] font-bold">Titles</div>
              <div className="text-2xl font-black text-emerald-400">{team.titles.length}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-white/10">
          <Link
            href={`/ipl/playing-xi?team=${team.code}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold rounded-lg"
          >
            <Users className="w-3.5 h-3.5" /> Build {team.code} Playing XI
          </Link>
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111318] border border-[#303640] hover:border-white text-white text-xs font-bold rounded-lg"
          >
            <BarChart3 className="w-3.5 h-3.5" /> Player Analytics
          </Link>
        </div>
      </div>

      {/* Team Switching Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {IPL_TEAMS.map((t) => (
          <Link
            key={t.code}
            href={`/teams/${t.code.toLowerCase()}`}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
              t.code === team.code
                ? "bg-[#E53935] border-[#E53935] text-white"
                : "bg-[#20242C] border-[#303640] text-[#A3A8B3] hover:text-white"
            }`}
          >
            {t.logo} {t.code}
          </Link>
        ))}
      </div>

      {/* Live Team News */}
      <TeamLiveNews teamCode={team.code} teamName={team.name} />

      {/* Trade Rumors */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold font-heading text-white flex items-center gap-2">
          <Repeat className="w-5 h-5 text-[#E53935]" />
          {team.code} Trade Rumours & Moves ({teamTrades.length})
        </h2>
        {teamTrades.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {teamTrades.map((tr) => (
              <TradeCard key={tr.id} trade={tr} />
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-[#20242C] border border-[#303640] text-xs text-[#A3A8B3]">
            No active trade rumours involving {team.code} right now.
          </div>
        )}
      </section>

      {/* Top Auction Targets */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold font-heading text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#F59E0B]" />
          Marquee Radar Targets
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {marqueePlayers.map((p) => (
            <div
              key={p.name}
              className="p-4 rounded-xl bg-[#20242C] border border-[#303640] space-y-1.5"
            >
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-[#F59E0B]">{p.role}</span>
                <span className="text-emerald-400">OVR {p.rating}</span>
              </div>
              <div className="font-bold text-white text-sm truncate">{p.name}</div>
              <div className="text-[11px] text-[#A3A8B3]">
                {p.ipl_matches}M • {p.ipl_runs}R • {p.ipl_wickets}W
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shield, Repeat, Users, BarChart3, Trophy } from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { MOCK_TRADES } from "@/data/mockTrades";
import { IPL_PLAYERS_SEED } from "@/data/iplPlayersSeed";
import { TradeCard } from "@/components/cards/TradeCard";
import { TeamLiveNews } from "@/components/teams/TeamLiveNews";
import { TeamBadge } from "@/components/common/TeamBadge";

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

  const marqueePlayers = [...IPL_PLAYERS_SEED]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <Link
        href="/ipl"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#111827]"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to IPL Hub
      </Link>

      {/* Franchise Hero Banner */}
      <div
        className="rounded-2xl bg-white p-6 sm:p-10 border border-[#E2E8F0] shadow-sm"
        style={{ borderTop: `4px solid ${team.primary_color}` }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <TeamBadge code={team.code} size="lg" />
              <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#F5F6F8] text-[#111827] border border-[#E2E8F0]">
                {team.code} • IPL Franchise Hub
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-heading text-[#111827]">
              {team.name}
            </h1>
            <p className="text-sm text-[#64748B] max-w-2xl">
              {team.home_venue} • Captain: <strong className="text-[#111827]">{team.captain}</strong> • Coach:{" "}
              <strong className="text-[#111827]">{team.coach}</strong>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-center">
              <div className="text-[10px] uppercase text-[#64748B] font-bold">Purse Left</div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#111827] tabular-nums">
                ₹{team.remaining_purse_cr} Cr
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-center">
              <div className="text-[10px] uppercase text-[#64748B] font-bold">Squad</div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#111827] tabular-nums">
                {team.squad_count}/25
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-center">
              <div className="text-[10px] uppercase text-[#64748B] font-bold">Titles</div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#159B68] inline-flex items-center gap-1">
                <Trophy className="w-4 h-4" />
                {team.titles.length}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-[#E2E8F0]">
          <Link
            href={`/ipl/playing-xi?team=${team.code}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F04438] hover:bg-[#D92D20] text-white text-xs font-bold rounded-lg transition-colors"
          >
            <Users className="w-3.5 h-3.5" /> Build {team.code} Playing XI
          </Link>
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#E2E8F0] hover:border-[#111827] text-[#111827] text-xs font-bold rounded-lg transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" /> Player Analytics
          </Link>
        </div>
      </div>

      {/* Team Switching Strip */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {IPL_TEAMS.map((t) => (
          <Link
            key={t.code}
            href={`/teams/${t.code.toLowerCase()}`}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
              t.code === team.code
                ? "bg-[#111827] border-[#111827] text-white"
                : "bg-white border-[#E2E8F0] text-[#334155] hover:border-[#111827]"
            }`}
          >
            <TeamBadge code={t.code} size="xs" />
            <span>{t.code}</span>
          </Link>
        ))}
      </div>

      {/* Live Team News */}
      <TeamLiveNews teamCode={team.code} teamName={team.name} />

      {/* Trade Rumors */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold font-heading text-[#111827] flex items-center gap-2">
          <Repeat className="w-5 h-5 text-[#F04438]" />
          {team.code} Trade Centre ({teamTrades.length})
        </h2>
        {teamTrades.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamTrades.map((tr) => (
              <TradeCard key={tr.id} trade={tr} />
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-white border border-[#E2E8F0] text-sm text-[#64748B]">
            No active trade reports involving {team.code} right now.
          </div>
        )}
      </section>

      {/* Top Auction Targets */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold font-heading text-[#111827] flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#FF8A24]" />
          Marquee Radar Targets
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {marqueePlayers.map((p) => (
            <div key={p.name} className="editorial-card rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-[#F04438] uppercase">{p.role}</span>
                <span className="text-[#159B68]">OVR {p.rating}</span>
              </div>
              <div className="font-heading font-extrabold text-[#111827] text-sm truncate">
                {p.name}
              </div>
              <div className="text-[11px] text-[#64748B] tabular-nums">
                {p.ipl_matches}M • {p.ipl_runs}R • {p.ipl_wickets}W
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

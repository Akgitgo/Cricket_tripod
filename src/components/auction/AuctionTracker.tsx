"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AuctionEvent, AuctionPlayer } from "@/types";
import { IPL_TEAMS, getTeamByCode } from "@/data/teams";
import { formatCurrencyINR } from "@/lib/utils";
import { Gavel, Trophy, Users, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface AuctionTrackerProps {
  event: AuctionEvent;
  players: AuctionPlayer[];
}

export function AuctionTracker({ event, players }: AuctionTrackerProps) {
  const { t } = useLanguage();
  const [selectedSet, setSelectedSet] = useState<string>("all");
  const [filterRole, setFilterRole] = useState<string>("all");

  const sets = ["all", "Marquee Set 1 (M1)", "All-Rounders Set 1 (AL1)", "Capped Batters Set 1 (BA1)", "Fast Bowlers Set 1 (FA1)"];

  const filteredPlayers = players.filter((player) => {
    const matchesSet = selectedSet === "all" || player.set_name === selectedSet;
    const matchesRole = filterRole === "all" || player.role === filterRole;
    return matchesSet && matchesRole;
  });

  return (
    <div className="space-y-8">
      {/* Event Header Card */}
      <div className="rounded-2xl bg-[#20242C] border border-[#303640] p-6 sm:p-8 space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Hammer Room
              </span>
              <span className="text-xs text-[#A3A8B3]">{event.venue}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
              {event.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#A3A8B3] mt-2 max-w-2xl leading-relaxed">
              {event.overview}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto shrink-0">
            <div className="bg-[#191D25] p-3.5 rounded-xl border border-[#303640] text-center">
              <span className="text-[10px] uppercase text-[#A3A8B3] font-bold block">
                Total Cap
              </span>
              <span className="font-heading font-black text-lg text-white">
                ₹{event.total_purse_cr} Cr
              </span>
            </div>
            <div className="bg-[#191D25] p-3.5 rounded-xl border border-[#303640] text-center">
              <span className="text-[10px] uppercase text-[#A3A8B3] font-bold block">
                Registered
              </span>
              <span className="font-heading font-black text-lg text-white">
                {event.players_registered}
              </span>
            </div>
            <div className="bg-[#191D25] p-3.5 rounded-xl border border-[#303640] text-center col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase text-[#F59E0B] font-bold block">
                Slots Left
              </span>
              <span className="font-heading font-black text-lg text-[#F59E0B]">
                {event.total_slots - event.players_sold}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Record Buys Ribbon */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 mb-4">
          <Trophy className="w-4 h-4 text-[#F59E0B]" />
          <span>Top Record Buys</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {event.top_buys.map((buy, idx) => {
            const team = getTeamByCode(buy.team);
            return (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[#20242C] border border-[#303640] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#A3A8B3] mb-1">
                    <span className="font-bold text-[#E53935]">#{idx + 1}</span>
                    <span className="flex items-center gap-1 font-bold text-white">
                      <span>{team.logo}</span>
                      <span>{team.code}</span>
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate">{buy.player}</h4>
                </div>
                <div className="mt-2 pt-2 border-t border-[#303640] text-right">
                  <span className="font-heading font-black text-sm text-[#F59E0B]">
                    {formatCurrencyINR(buy.amount_cr)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#20242C] border border-[#303640]">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-[#A3A8B3] font-bold uppercase shrink-0">Sets:</span>
          {sets.map((set) => (
            <button
              key={set}
              onClick={() => setSelectedSet(set)}
              className={`px-3 py-1 rounded text-xs font-bold whitespace-nowrap transition-colors ${
                selectedSet === set
                  ? "bg-[#E53935] text-white"
                  : "bg-[#191D25] text-[#A3A8B3] hover:text-white"
              }`}
            >
              {set === "all" ? "All Sets" : set}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#A3A8B3] font-bold uppercase">Role:</span>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="bg-[#111318] border border-[#303640] rounded px-3 py-1 text-xs text-white focus:outline-none focus:border-[#E53935]"
          >
            <option value="all">All Roles</option>
            <option value="Batsman">Batsman</option>
            <option value="Bowler">Bowler</option>
            <option value="All-Rounder">All-Rounder</option>
            <option value="Wicket-Keeper">Wicket-Keeper</option>
          </select>
        </div>
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlayers.map((player) => {
          const soldTeam = player.sold_to_team
            ? getTeamByCode(player.sold_to_team)
            : null;

          return (
            <div
              key={player.id}
              className="p-4 rounded-xl bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#191D25] border border-[#303640] shrink-0">
                      <Image
                        src={player.image}
                        alt={player.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-sm text-white">
                        {player.name}
                      </h3>
                      <p className="text-xs text-[#A3A8B3]">
                        {player.role} • {player.country}
                      </p>
                    </div>
                  </div>

                  {player.status === "sold" ? (
                    <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded font-mono">
                      {t("sold")}
                    </span>
                  ) : player.status === "unsold" ? (
                    <span className="bg-red-500/15 text-red-400 border border-red-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded font-mono">
                      {t("unsold")}
                    </span>
                  ) : (
                    <span className="bg-amber-500/15 text-[#F59E0B] border border-amber-500/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded font-mono">
                      UPCOMING
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#111318] p-2.5 rounded-lg border border-[#303640] mb-3">
                  <div>
                    <span className="text-[#A3A8B3] block">Base Price:</span>
                    <span className="font-mono text-white font-bold">
                      {formatCurrencyINR(player.base_price_cr)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#A3A8B3] block">IPL Caps:</span>
                    <span className="font-mono text-white font-bold">
                      {player.ipl_matches} Matches
                    </span>
                  </div>
                </div>
              </div>

              {player.status === "sold" && soldTeam && player.sold_price_cr && (
                <div className="pt-2 border-t border-[#303640] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-white">
                    <span>{soldTeam.logo}</span>
                    <span className="font-bold">{soldTeam.name}</span>
                  </div>
                  <span className="font-heading font-black text-sm text-[#F59E0B] font-mono">
                    {formatCurrencyINR(player.sold_price_cr)}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

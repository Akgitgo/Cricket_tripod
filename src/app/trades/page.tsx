"use client";

import React, { useState } from "react";
import { Repeat, Search } from "lucide-react";
import { MOCK_TRADES } from "@/data/mockTrades";
import { IPL_TEAMS } from "@/data/teams";
import { TradeCard } from "@/components/cards/TradeCard";
import { useLanguage } from "@/context/LanguageContext";

export default function TradesTrackerPage() {
  const { t } = useLanguage();
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("latest");

  const statuses: { id: string; label: string }[] = [
    { id: "all", label: "All Moves" },
    { id: "official", label: "Officially Confirmed" },
    { id: "confirmed", label: "Officially Reported" },
    { id: "advanced", label: "Advanced Discussions" },
    { id: "in-talks", label: "In Talks" },
    { id: "rumour", label: "Rumoured" },
    { id: "rejected", label: "Ended" },
  ];

  const filteredTrades = MOCK_TRADES.filter((trade) => {
    const matchesStatus =
      selectedStatus === "all" || trade.status.toLowerCase() === selectedStatus.toLowerCase();
    const matchesTeam =
      selectedTeam === "all" ||
      trade.from_team === selectedTeam ||
      trade.to_team === selectedTeam;
    const matchesQuery =
      trade.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trade.from_team.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trade.to_team.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesTeam && matchesQuery;
  }).sort((a, b) => {
    if (sortBy === "valuation") return b.estimated_fee_cr - a.estimated_fee_cr;
    if (sortBy === "confidence") return b.confidence_score - a.confidence_score;
    return new Date(b.reported_at).getTime() - new Date(a.reported_at).getTime();
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-2 border-l-4 border-l-[#F04438]">
        <span className="inline-flex items-center gap-1.5 bg-[#F04438] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded">
          <Repeat className="w-3.5 h-3.5" /> Transfer Central
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-[#111827]">
          IPL Trade Centre
        </h1>
        <p className="text-sm text-[#64748B] max-w-2xl leading-relaxed">
          Every confirmed franchise transfer, official report, advanced negotiation, and verified rumour clearly distinguished.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {statuses.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedStatus(s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                selectedStatus === s.id
                  ? "bg-[#111827] text-white"
                  : "bg-[#F5F6F8] text-[#64748B] hover:text-[#111827]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-[#E2E8F0]">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t("search_player")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg pl-9 pr-3 py-2 text-xs text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#F04438]"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="w-full bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg px-3 py-2 text-xs font-medium text-[#111827] focus:outline-none focus:border-[#F04438]"
            >
              <option value="all">{t("filter_franchise")}</option>
              {IPL_TEAMS.map((team) => (
                <option key={team.id} value={team.code}>
                  {team.name} ({team.code})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg px-3 py-2 text-xs font-medium text-[#111827] focus:outline-none focus:border-[#F04438]"
            >
              <option value="latest">Sort: Latest First</option>
              <option value="valuation">Sort: Highest Value</option>
              <option value="confidence">Sort: Confidence Score</option>
            </select>
          </div>
        </div>
      </div>

      {filteredTrades.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrades.map((trade) => (
            <TradeCard key={trade.id} trade={trade} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-12 text-center text-sm text-[#64748B]">
          No trade reports match your current filters.
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { MOCK_TRADES } from "@/data/mockTrades";
import { IPL_TEAMS } from "@/data/teams";
import { TradeCard } from "@/components/cards/TradeCard";
import { TradeStatus } from "@/types";
import { Flame, ShieldAlert, Search, Filter } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TradesTrackerPage() {
  const { t } = useLanguage();
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("latest");

  const statuses: { id: string; label: string }[] = [
    { id: "all", label: "All Moves" },
    { id: "CONFIRMED", label: "Confirmed" },
    { id: "OFFICIALLY REPORTED", label: "Officially Reported" },
    { id: "ADVANCED DISCUSSIONS", label: "Advanced Discussions" },
    { id: "RUMOURED", label: "Rumoured" },
    { id: "SPECULATION", label: "Speculation" },
    { id: "REJECTED", label: "Rejected" },
  ];

  const filteredTrades = MOCK_TRADES.filter((trade) => {
    const matchesStatus =
      selectedStatus === "all" || trade.status === selectedStatus;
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
    if (sortBy === "valuation") {
      return b.estimated_fee_cr - a.estimated_fee_cr;
    }
    if (sortBy === "confidence") {
      return b.confidence_score - a.confidence_score;
    }
    // Default latest
    return new Date(b.reported_at).getTime() - new Date(a.reported_at).getTime();
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640]">
        <div className="max-w-3xl space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#E53935] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 fill-current" />
              Transfer Central
            </span>
            <span className="text-xs text-[#A3A8B3]">Signature Feature</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
            {t("trade_centre_title")}
          </h1>
          <p className="text-xs sm:text-sm text-[#A3A8B3] leading-relaxed">
            {t("trade_centre_subtitle")}
          </p>

          <div className="pt-2 flex items-center gap-2 text-[11px] text-[#F59E0B]">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>{t("demo_disclaimer")}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-[#20242C] border border-[#303640] space-y-3">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {statuses.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedStatus(s.id)}
              className={`px-3 py-1.5 rounded text-xs font-bold transition-all whitespace-nowrap ${
                selectedStatus === s.id
                  ? "bg-[#E53935] text-white"
                  : "bg-[#191D25] text-[#A3A8B3] hover:text-white hover:bg-[#15181F]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Inputs row: search, team filter, sort */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-[#303640]">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-[#A3A8B3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t("search_player")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#111318] border border-[#303640] rounded pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935]"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#E53935]"
            >
              <option value="all">{t("filter_franchise")}</option>
              {IPL_TEAMS.map((t) => (
                <option key={t.id} value={t.code}>
                  {t.name} ({t.code})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#E53935]"
            >
              <option value="latest">Sort: Latest Update</option>
              <option value="valuation">Sort: Highest Fee</option>
              <option value="confidence">Sort: Confidence Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Trades Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrades.map((trade) => (
          <TradeCard key={trade.id} trade={trade} />
        ))}
      </div>

      {filteredTrades.length === 0 && (
        <div className="p-12 text-center rounded-2xl bg-[#20242C] border border-[#303640]">
          <p className="text-[#A3A8B3] text-sm">
            No active trade records match your filter criteria.
          </p>
        </div>
      )}
    </div>
  );
}

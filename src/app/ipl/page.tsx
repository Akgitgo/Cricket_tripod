"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { IPL_TEAMS, getTeamByCode } from "@/data/teams";
import { NewsCard } from "@/components/cards/NewsCard";
import { Trophy, Shield, Wallet, Users, Flame } from "lucide-react";
import { formatCurrencyINR } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

export default function IPLHubPage() {
  const { t } = useLanguage();
  const [selectedTeamCode, setSelectedTeamCode] = useState<string>("all");

  const iplArticles = MOCK_ARTICLES.filter(
    (a) => a.category === "ipl" || a.tags.some((t) => t.toLowerCase().includes("ipl"))
  );

  const selectedTeam =
    selectedTeamCode !== "all" ? getTeamByCode(selectedTeamCode) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-[#E53935] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded shadow">
              IPL 2026 Headquarters
            </span>
            <span className="text-xs text-[#A3A8B3]">10 Franchises • ₹120 Cr Cap</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
            Indian Premier League News & Intel
          </h1>
          <p className="text-xs sm:text-sm text-[#A3A8B3] mt-2 max-w-2xl leading-relaxed">
            In-depth franchise tactical breakdowns, retention negotiations, squad compositions, and trade corridor leaks.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#191D25] p-4 rounded-xl border border-[#303640] shrink-0">
          <Trophy className="w-8 h-8 text-[#F59E0B]" />
          <div>
            <span className="text-[10px] uppercase font-bold text-[#A3A8B3] block">
              Defending Champions
            </span>
            <span className="font-heading font-black text-sm sm:text-base text-white">
              Kolkata Knight Riders
            </span>
          </div>
        </div>
      </div>

      {/* Franchise Selector Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E53935]" />
            Select Franchise Team:
          </h2>
          {selectedTeamCode !== "all" && (
            <button
              onClick={() => setSelectedTeamCode("all")}
              className="text-xs text-[#E53935] hover:underline font-bold"
            >
              Reset to All Teams
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
          {IPL_TEAMS.map((team) => {
            const isSelected = selectedTeamCode === team.code;
            return (
              <button
                key={team.id}
                onClick={() => setSelectedTeamCode(isSelected ? "all" : team.code)}
                className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? "bg-[#191D25] border-[#E53935] scale-105"
                    : "bg-[#20242C] border-[#303640] hover:border-[#E53935]"
                }`}
              >
                <span className="text-2xl">{team.logo}</span>
                <span className="font-heading font-black text-xs text-white">
                  {team.code}
                </span>
                <span className="text-[10px] text-[#F59E0B] font-mono font-bold">
                  {formatCurrencyINR(team.remaining_purse_cr)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Team Dossier Card */}
      {selectedTeam && (
        <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{selectedTeam.logo}</span>
              <div>
                <h3 className="text-xl font-extrabold font-heading text-white">
                  {selectedTeam.name}
                </h3>
                <p className="text-xs text-[#A3A8B3] mt-0.5">
                  Home: {selectedTeam.home_venue} • Captain: {selectedTeam.captain}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="bg-[#191D25] px-3 py-2 rounded-lg border border-[#303640]">
                <span className="text-[#A3A8B3] block">Remaining Purse</span>
                <span className="font-heading font-black text-base text-[#F59E0B] font-mono">
                  {formatCurrencyINR(selectedTeam.remaining_purse_cr)}
                </span>
              </div>
              <div className="bg-[#191D25] px-3 py-2 rounded-lg border border-[#303640]">
                <span className="text-[#A3A8B3] block">Squad Count</span>
                <span className="font-heading font-black text-base text-white">
                  {selectedTeam.squad_count} / 25
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Articles Grid */}
      <div className="space-y-6">
        <h2 className="text-xl font-extrabold font-heading text-white">
          {selectedTeam ? `${selectedTeam.name} Stories & Updates` : "All IPL Editorial Stories"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {iplArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </div>
  );
}

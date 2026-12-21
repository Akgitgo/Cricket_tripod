"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Trophy, Users } from "lucide-react";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { IPL_TEAMS, getTeamByCode } from "@/data/teams";
import { NewsCard } from "@/components/cards/NewsCard";
import { TeamBadge } from "@/components/common/TeamBadge";
import { formatCurrencyINR } from "@/lib/utils";

export default function IPLHubPage() {
  const [selectedTeamCode, setSelectedTeamCode] = useState<string>("all");

  const iplArticles = MOCK_ARTICLES.filter(
    (a) => a.category === "ipl" || a.tags.some((tag) => tag.toLowerCase().includes("ipl"))
  );

  const selectedTeam = selectedTeamCode !== "all" ? getTeamByCode(selectedTeamCode) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#F04438] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded">
              IPL 2027 • 20th Edition
            </span>
            <span className="text-xs font-semibold text-[#64748B]">10 Franchises • Post Goa Mini-Auction</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-[#111827]">
            Indian Premier League Hub
          </h1>
          <p className="text-sm text-[#64748B] max-w-2xl leading-relaxed">
            Franchise tactical breakdowns, retention intelligence, trade reports, and squad purse trackers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/ipl/playing-xi"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#111827] hover:bg-[#F04438] text-white text-xs font-bold rounded-lg transition-colors"
          >
            <Users className="w-4 h-4" /> Playing XI Builder
          </Link>
          <div className="flex items-center gap-3 bg-[#F8FAFC] px-4 py-2.5 rounded-lg border border-[#E2E8F0]">
            <Trophy className="w-6 h-6 text-[#FF8A24]" />
            <div>
              <span className="text-[10px] uppercase font-bold text-[#64748B] block">
                Defending Champions (2025 &amp; 2026)
              </span>
              <span className="font-heading font-extrabold text-xs text-[#111827]">
                Royal Challengers Bengaluru
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Franchise Selector Grid (Zero Emojis) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#111827]">
            Select Franchise
          </h2>
          {selectedTeamCode !== "all" && (
            <button
              onClick={() => setSelectedTeamCode("all")}
              className="text-xs text-[#F04438] hover:underline font-bold"
            >
              Show All Teams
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
                className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                  isSelected
                    ? "bg-[#111827] border-[#111827] text-white shadow-sm"
                    : "bg-white border-[#E2E8F0] hover:border-[#111827] text-[#111827]"
                }`}
              >
                <TeamBadge code={team.code} size="sm" />
                <span className="font-heading font-extrabold text-xs">{team.code}</span>
                <span className={`text-[10px] font-bold tabular-nums ${isSelected ? "text-[#FF8A24]" : "text-[#64748B]"}`}>
                  {formatCurrencyINR(team.remaining_purse_cr)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Team Dossier */}
      {selectedTeam && (
        <div
          className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ borderLeft: `4px solid ${selectedTeam.primary_color}` }}
        >
          <div className="flex items-center gap-4">
            <TeamBadge code={selectedTeam.code} size="lg" />
            <div>
              <h3 className="text-xl font-extrabold font-heading text-[#111827]">
                {selectedTeam.name}
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                {selectedTeam.home_venue} • Captain: {selectedTeam.captain}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-[#64748B] block">Purse Left</span>
              <span className="font-heading font-extrabold text-lg text-[#111827] tabular-nums">
                {formatCurrencyINR(selectedTeam.remaining_purse_cr)}
              </span>
            </div>
            <Link
              href={`/teams/${selectedTeam.code.toLowerCase()}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F04438] hover:bg-[#D92D20] text-white text-xs font-bold rounded-lg"
            >
              Open Hub <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Stories Grid */}
      <section className="space-y-5">
        <h2 className="text-2xl font-extrabold font-heading text-[#111827]">
          Latest IPL Stories & Tactical Intel
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {iplArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </section>
    </div>
  );
}

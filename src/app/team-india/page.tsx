"use client";

import React from "react";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { NewsCard } from "@/components/cards/NewsCard";
import { Shield, Trophy, Activity } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TeamIndiaPage() {
  const { t } = useLanguage();
  const indiaArticles = MOCK_ARTICLES.filter(
    (a) =>
      a.category === "team-india" ||
      a.tags.some((t) => t.toLowerCase().includes("team india") || t.toLowerCase().includes("india"))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-sky-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded shadow">
              Men & Women in Blue
            </span>
            <span className="text-xs text-[#A3A8B3]">BCCI & International Desk</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
            Team India Newsroom & Tactical HQ
          </h1>
          <p className="text-xs sm:text-sm text-[#A3A8B3] mt-2 max-w-2xl leading-relaxed">
            Uncompromising editorial coverage of the Indian men&apos;s and women&apos;s national cricket teams across Test, ODI, and T20 international arenas.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#191D25] p-4 rounded-xl border border-[#303640] shrink-0">
          <span className="text-3xl">🇮🇳</span>
          <div>
            <span className="text-[10px] uppercase font-bold text-sky-400 block">
              Current Campaign
            </span>
            <span className="font-heading font-black text-sm text-white">
              Border-Gavaskar Trophy & WTC Final Run
            </span>
          </div>
        </div>
      </div>

      {/* Campaign Status Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#20242C] border border-[#303640] flex items-center gap-3">
          <Activity className="w-8 h-8 text-sky-400 shrink-0" />
          <div>
            <span className="text-[10px] text-[#A3A8B3] uppercase font-bold">ICC Test Ranking</span>
            <h4 className="font-heading font-black text-lg text-white">#1 in World</h4>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#20242C] border border-[#303640] flex items-center gap-3">
          <Trophy className="w-8 h-8 text-[#F59E0B] shrink-0" />
          <div>
            <span className="text-[10px] text-[#A3A8B3] uppercase font-bold">T20 World Cup</span>
            <h4 className="font-heading font-black text-lg text-white">Reigning Champions</h4>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#20242C] border border-[#303640] flex items-center gap-3">
          <Shield className="w-8 h-8 text-emerald-400 shrink-0" />
          <div>
            <span className="text-[10px] text-[#A3A8B3] uppercase font-bold">Head Coach</span>
            <h4 className="font-heading font-black text-lg text-white">Gautam Gambhir</h4>
          </div>
        </div>
      </div>

      {/* Stories Grid */}
      <div className="space-y-6">
        <h2 className="text-xl font-extrabold font-heading text-white">
          Latest Team India Analyses & Bulletins
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {indiaArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </div>
  );
}

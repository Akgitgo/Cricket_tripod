"use client";

import React from "react";
import { Shield, Trophy, Activity } from "lucide-react";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { NewsCard } from "@/components/cards/NewsCard";
import { TeamBadge } from "@/components/common/TeamBadge";

export default function TeamIndiaPage() {
  const indiaArticles = MOCK_ARTICLES.filter(
    (a) =>
      a.category === "team-india" ||
      a.tags.some((t) => t.toLowerCase().includes("team india") || t.toLowerCase().includes("india"))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-l-4 border-l-[#0B5ED7]">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#0B5ED7] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded">
              Team India Desk
            </span>
            <span className="text-xs font-semibold text-[#64748B]">BCCI & International Coverage</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-[#111827]">
            Indian Cricket News & Analysis
          </h1>
          <p className="text-sm text-[#64748B] max-w-2xl leading-relaxed">
            In-depth coverage of India&apos;s men&apos;s and women&apos;s national teams across Tests, ODIs, and T20 Internationals.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] shrink-0">
          <TeamBadge code="IND" size="lg" />
          <div>
            <span className="text-[10px] uppercase font-bold text-[#0B5ED7] block">
              Current Campaign
            </span>
            <span className="font-heading font-extrabold text-sm text-[#111827]">
              International Season & WTC
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="editorial-card rounded-xl p-5 flex items-center gap-3.5">
          <Activity className="w-7 h-7 text-[#0B5ED7] shrink-0" />
          <div>
            <span className="text-[10px] text-[#64748B] uppercase font-bold">Formats</span>
            <h4 className="font-heading font-extrabold text-lg text-[#111827]">Test • ODI • T20I</h4>
          </div>
        </div>
        <div className="editorial-card rounded-xl p-5 flex items-center gap-3.5">
          <Trophy className="w-7 h-7 text-[#FF8A24] shrink-0" />
          <div>
            <span className="text-[10px] text-[#64748B] uppercase font-bold">T20 World Cup</span>
            <h4 className="font-heading font-extrabold text-lg text-[#111827]">Reigning Champions</h4>
          </div>
        </div>
        <div className="editorial-card rounded-xl p-5 flex items-center gap-3.5">
          <Shield className="w-7 h-7 text-[#159B68] shrink-0" />
          <div>
            <span className="text-[10px] text-[#64748B] uppercase font-bold">Head Coach</span>
            <h4 className="font-heading font-extrabold text-lg text-[#111827]">Gautam Gambhir</h4>
          </div>
        </div>
      </div>

      <section className="space-y-5">
        <h2 className="text-2xl font-extrabold font-heading text-[#111827]">
          Latest Team India Bulletins
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {indiaArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </section>
    </div>
  );
}

"use client";

import React from "react";
import Image from "next/image";
import { MOCK_ARTICLES, MOCK_AUTHORS } from "@/data/mockArticles";
import { NewsCard } from "@/components/cards/NewsCard";
import { MessageSquareQuote, Flame } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function OpinionsPage() {
  const { t } = useLanguage();
  const opinionArticles = MOCK_ARTICLES.filter(
    (a) => a.category === "opinions" || a.category === "match-analysis"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Page Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640]">
        <div className="max-w-3xl space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#E53935] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <MessageSquareQuote className="w-3.5 h-3.5" />
              The Press Box
            </span>
            <span className="text-xs text-[#A3A8B3]">Unfiltered Editorial Thought</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
            Opinions, Columnists & Tactical Debates
          </h1>
          <p className="text-xs sm:text-sm text-[#A3A8B3] leading-relaxed">
            From the demise of the T20 anchor to biomechanical breakdowns of the 150 kph yorker, our senior correspondents challenge traditional cricket orthodoxy.
          </p>
        </div>
      </div>

      {/* Featured Columnists Strip */}
      <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#A3A8B3] mb-4">
          Cricket Hustle Columnists & Tactics Writers
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.values(MOCK_AUTHORS).map((author) => (
            <div
              key={author.id}
              className="p-4 rounded-xl bg-[#191D25] border border-[#303640] flex items-start gap-3.5"
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-[#111318] shrink-0 border border-[#303640]">
                <Image
                  src={author.avatar}
                  alt={author.name}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
              <div>
                <h4 className="font-heading font-bold text-sm text-white">
                  {author.name}
                </h4>
                <span className="text-[10px] text-[#E53935] font-bold block mb-1">
                  {author.role}
                </span>
                <p className="text-xs text-[#A3A8B3] leading-relaxed line-clamp-2">
                  {author.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Opinions Grid */}
      <div className="space-y-6">
        <h2 className="text-xl font-extrabold font-heading text-white">
          Latest Debates & Analysis
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opinionArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </div>
  );
}

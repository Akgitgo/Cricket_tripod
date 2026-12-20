"use client";

import React from "react";
import Link from "next/link";
import { BREAKING_TICKER_ITEMS } from "@/data/mockArticles";
import { useLanguage } from "@/context/LanguageContext";
import { Zap } from "lucide-react";

export function BreakingNewsTicker() {
  const { language, t } = useLanguage();

  return (
    <div className="bg-[#191D25] border-b border-[#303640] text-xs py-2 px-3 sm:px-6 relative overflow-hidden z-40 select-none">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        {/* Red Breaking News Pill */}
        <div className="flex items-center gap-1.5 bg-[#E53935] text-white font-extrabold px-2.5 py-0.5 rounded tracking-wider uppercase text-[10px] shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span>{t("breaking_news")}</span>
        </div>

        {/* Continuous Smooth Marquee Ticker */}
        <div className="overflow-hidden whitespace-nowrap flex-1 flex relative">
          <div className="animate-ticker flex items-center gap-8 text-[#A3A8B3]">
            {BREAKING_TICKER_ITEMS.map((item, idx) => (
              <span
                key={`ticker-1-${idx}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
              >
                <span>{language === "hi" ? item.hi : item.en}</span>
                <span className="text-[#303640]">•</span>
              </span>
            ))}
            {/* Seamless repetition */}
            {BREAKING_TICKER_ITEMS.map((item, idx) => (
              <span
                key={`ticker-2-${idx}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
              >
                <span>{language === "hi" ? item.hi : item.en}</span>
                <span className="text-[#303640]">•</span>
              </span>
            ))}
          </div>
        </div>

        {/* Quick Auction shortcut */}
        <Link
          href="/auction"
          className="hidden md:flex items-center gap-1 text-[11px] font-bold text-[#F59E0B] hover:text-white transition-colors shrink-0 bg-[#20242C] px-2 py-0.5 rounded border border-[#303640]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
          {t("enter_auction")} →
        </Link>
      </div>
    </div>
  );
}

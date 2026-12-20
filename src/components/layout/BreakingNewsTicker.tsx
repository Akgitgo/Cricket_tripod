"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BREAKING_TICKER_ITEMS } from "@/data/mockArticles";
import { useLanguage } from "@/context/LanguageContext";
import type { LiveNewsItem } from "@/app/api/live-news/route";

export function BreakingNewsTicker() {
  const { language, t } = useLanguage();
  const [liveItems, setLiveItems] = useState<LiveNewsItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/live-news")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setLiveItems(data.items.slice(0, 8));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const tickerEntries =
    liveItems.length > 0
      ? liveItems.map((i) => ({ text: i.title, href: i.link, external: true }))
      : BREAKING_TICKER_ITEMS.map((item) => ({
          text: language === "hi" ? item.hi : item.en,
          href: null as string | null,
          external: false,
        }));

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
            {[...tickerEntries, ...tickerEntries].map((item, idx) =>
              item.href ? (
                <a
                  key={`ticker-${idx}`}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <span>{item.text}</span>
                  <span className="text-[#303640]">•</span>
                </a>
              ) : (
                <span
                  key={`ticker-${idx}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <span>{item.text}</span>
                  <span className="text-[#303640]">•</span>
                </span>
              )
            )}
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

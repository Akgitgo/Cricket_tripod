"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Pause, Play, ArrowRight } from "lucide-react";
import { BREAKING_TICKER_ITEMS } from "@/data/mockArticles";
import { useLanguage } from "@/context/LanguageContext";
import type { LiveNewsItem } from "@/app/api/live-news/route";

export function BreakingNewsTicker() {
  const { language, t } = useLanguage();
  const [liveItems, setLiveItems] = useState<LiveNewsItem[]>([]);
  const [paused, setPaused] = useState(false);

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
      ? liveItems.map((i) => ({
          text: i.title,
          tag: i.category === "ipl" ? "IPL" : i.category === "team-india" ? "INDIA" : "UPDATE",
          href: i.link,
          external: true,
        }))
      : BREAKING_TICKER_ITEMS.map((item) => ({
          text: language === "hi" ? item.hi : item.en,
          tag: "HEADLINE",
          href: null as string | null,
          external: false,
        }));

  return (
    <div className="bg-[#111827] text-white text-xs py-2 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 bg-[#F04438] text-white font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          {t("breaking_news")}
        </span>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="p-1 rounded hover:bg-white/10 text-slate-300 hover:text-white transition-colors shrink-0"
          aria-label={paused ? "Resume news ticker" : "Pause news ticker"}
          title={paused ? "Resume ticker" : "Pause ticker"}
        >
          {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
        </button>

        <div className="overflow-hidden whitespace-nowrap flex-1 relative">
          <div className={`animate-ticker flex items-center gap-8 text-slate-200 ${paused ? "paused" : ""}`}>
            {[...tickerEntries, ...tickerEntries].map((item, idx) =>
              item.href ? (
                <a
                  key={`ticker-${idx}`}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-[#FF8A24]">
                    {item.tag}
                  </span>
                  <span>{item.text}</span>
                </a>
              ) : (
                <span key={`ticker-${idx}`} className="inline-flex items-center gap-2">
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-[#FF8A24]">
                    {item.tag}
                  </span>
                  <span>{item.text}</span>
                </span>
              )
            )}
          </div>
        </div>

        <Link
          href="/auction"
          className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF8A24] hover:text-white transition-colors shrink-0"
        >
          <span>Auction Hub</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}

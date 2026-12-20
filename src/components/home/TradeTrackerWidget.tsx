"use client";

import React from "react";
import Link from "next/link";
import { MOCK_TRADES } from "@/data/mockTrades";
import { TradeCard } from "@/components/cards/TradeCard";
import { Flame, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function TradeTrackerWidget() {
  const { t } = useLanguage();
  const topTrades = MOCK_TRADES.slice(0, 3);

  return (
    <section className="py-8 border-t border-[#303640]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-[#E53935] font-extrabold text-xs uppercase tracking-wider mb-1">
            <Flame className="w-4 h-4 fill-current" />
            <span>Transfer Windows & Rumours</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
            {t("section_trade_tracker")}
          </h2>
          <p className="text-xs sm:text-sm text-[#A3A8B3] mt-1">
            {t("trade_centre_subtitle")}
          </p>
        </div>
        <Link
          href="/trades"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#20242C] hover:bg-[#191D25] px-4 py-2 rounded border border-[#303640] transition-colors shrink-0"
        >
          <span>{t("explore_trades")}</span>
          <ArrowRight className="w-4 h-4 text-[#E53935]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {topTrades.map((trade) => (
          <TradeCard key={trade.id} trade={trade} />
        ))}
      </div>
    </section>
  );
}

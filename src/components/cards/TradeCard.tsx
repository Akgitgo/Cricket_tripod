"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { TradeRumour } from "@/types";
import { getTeamByCode } from "@/data/teams";
import { TradeStatusBadge } from "@/components/common/Badge";
import { formatCurrencyINR, formatTimeAgo } from "@/lib/utils";
import { ArrowRight, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface TradeCardProps {
  trade: TradeRumour;
  compact?: boolean;
}

export function TradeCard({ trade, compact = false }: TradeCardProps) {
  const { language, t } = useLanguage();
  const fromTeam = getTeamByCode(trade.from_team);
  const toTeam = getTeamByCode(trade.to_team);

  const headline = (language === "hi" && trade.headline_hi) ? trade.headline_hi : trade.headline;
  const summary = (language === "hi" && trade.summary_hi) ? trade.summary_hi : trade.summary;

  if (compact) {
    return (
      <Link
        href={`/trades/${trade.slug}`}
        className="block p-3 rounded-lg bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all"
      >
        <div className="flex items-center justify-between mb-2">
          <TradeStatusBadge status={trade.status} />
          <span className="text-xs font-bold text-[#F59E0B] font-mono">
            {formatCurrencyINR(trade.estimated_fee_cr)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#191D25] shrink-0 border border-[#303640]">
            <Image
              src={trade.player_image}
              alt={trade.player_name}
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-white truncate hover:text-[#E53935]">
              {trade.player_name}
            </h4>
            <div className="flex items-center gap-1.5 text-[11px] text-[#A3A8B3] font-bold mt-0.5">
              <span>{fromTeam.code}</span>
              <ArrowRight className="w-3 h-3 text-[#E53935]" />
              <span className="text-white">{toTeam.code}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div className="flex flex-col rounded-xl overflow-hidden bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all card-hover">
      {/* Top Banner: Status & Confidence Score */}
      <div className="px-4 py-3 bg-[#191D25] border-b border-[#303640] flex items-center justify-between gap-2">
        <TradeStatusBadge status={trade.status} />
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#A3A8B3] uppercase tracking-wider font-bold">
            Rating:
          </span>
          <div className="flex items-center gap-1">
            <div className="w-14 h-1.5 bg-[#111318] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  trade.confidence_score >= 80
                    ? "bg-emerald-500"
                    : trade.confidence_score >= 60
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${trade.confidence_score}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-white font-mono">
              {trade.confidence_score}%
            </span>
          </div>
        </div>
      </div>

      {/* Main Trade Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Transfer Visual Strip */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#111318] border border-[#303640] mb-4">
            {/* Origin Franchise */}
            <div className="flex items-center gap-2">
              <span className="text-xl">{fromTeam.logo}</span>
              <div>
                <span className="text-[10px] uppercase text-[#A3A8B3] font-bold block">
                  {t("from_team")}
                </span>
                <span className="font-heading font-black text-sm text-white">
                  {fromTeam.code}
                </span>
              </div>
            </div>

            {/* Middle Fee & Arrow */}
            <div className="flex flex-col items-center px-2">
              <span className="text-[10px] font-bold text-[#F59E0B] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 mb-1 font-mono">
                {formatCurrencyINR(trade.estimated_fee_cr)}
              </span>
              <div className="w-8 h-0.5 bg-[#303640] relative">
                <ArrowRight className="w-3.5 h-3.5 text-[#E53935] absolute -top-1.5 left-1/2 -translate-x-1/2" />
              </div>
            </div>

            {/* Target Franchise */}
            <div className="flex items-center gap-2 text-right">
              <div>
                <span className="text-[10px] uppercase text-[#A3A8B3] font-bold block">
                  {t("to_team")}
                </span>
                <span className="font-heading font-black text-sm text-white">
                  {toTeam.code}
                </span>
              </div>
              <span className="text-xl">{toTeam.logo}</span>
            </div>
          </div>

          {/* Player details */}
          <div className="flex items-start gap-3.5 mb-3">
            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#191D25] shrink-0 border border-[#303640]">
              <Image
                src={trade.player_image}
                alt={trade.player_name}
                fill
                className="object-cover"
                sizes="48px"
              />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-white">
                {trade.player_name}
              </h3>
              <div className="flex items-center gap-2 text-xs text-[#A3A8B3] mt-0.5">
                <span className="text-white font-medium">{trade.role}</span>
                <span>•</span>
                <span>{trade.country}</span>
              </div>
            </div>
          </div>

          {/* Headline & Summary */}
          <Link href={`/trades/${trade.slug}`} className="group block">
            <h4 className="text-sm font-bold text-white group-hover:text-[#E53935] transition-colors line-clamp-2 leading-snug mb-2">
              {headline}
            </h4>
            <p className="text-xs text-[#A3A8B3] line-clamp-2 leading-relaxed">
              {summary}
            </p>
          </Link>
        </div>

        {/* Footer Link & Source */}
        <div className="mt-4 pt-3 border-t border-[#303640] flex items-center justify-between text-xs text-[#A3A8B3]">
          <span className="truncate max-w-[170px] text-[10px] text-[#A3A8B3]">
            Src: {trade.source}
          </span>
          <Link
            href={`/trades/${trade.slug}`}
            className="flex items-center gap-1 text-xs font-bold text-[#E53935] hover:text-white transition-colors"
          >
            <span>Full Intel</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

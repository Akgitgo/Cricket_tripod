import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MOCK_TRADES } from "@/data/mockTrades";
import { getTeamByCode } from "@/data/teams";
import { TradeStatusBadge } from "@/components/common/Badge";
import { formatCurrencyINR, formatTimeAgo, formatDate } from "@/lib/utils";
import { 
  ArrowRight, 
  ArrowLeft, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  Share2,
  Calendar
} from "lucide-react";

export function generateStaticParams() {
  return MOCK_TRADES.map((trade) => ({
    slug: trade.slug,
  }));
}

export default async function TradeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trade = MOCK_TRADES.find((t) => t.slug === slug);

  if (!trade) {
    notFound();
  }

  const fromTeam = getTeamByCode(trade.from_team);
  const toTeam = getTeamByCode(trade.to_team);
  const relatedTrades = MOCK_TRADES.filter((t) => t.id !== trade.id).slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/trades"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A3A8B3] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All IPL Trades</span>
        </Link>
      </div>

      {/* Main Trade Header Dossier */}
      <div className="rounded-2xl overflow-hidden bg-[#20242C] border border-[#303640] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#303640]">
          <div className="flex items-center gap-3">
            <TradeStatusBadge status={trade.status} />
            <span className="text-xs text-[#A3A8B3] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Reported: {formatDate(trade.reported_at)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#A3A8B3] font-bold uppercase">Confidence Rating:</span>
            <span className="font-heading font-black text-lg text-emerald-400 font-mono">
              {trade.confidence_score}%
            </span>
          </div>
        </div>

        {/* Transfer Visual Strip */}
        <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Player Bio */}
          <div className="md:col-span-5 flex items-center gap-4">
            <div className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden bg-[#191D25] shrink-0 border border-[#303640]">
              <Image
                src={trade.player_image}
                alt={trade.player_name}
                fill
                className="object-cover"
                sizes="120px"
              />
            </div>
            <div>
              <span className="text-xs font-bold text-[#E53935] uppercase tracking-wider block">
                {trade.role} • {trade.country}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-white mt-1">
                {trade.player_name}
              </h1>
              <p className="text-xs text-[#A3A8B3] mt-1 font-mono">
                Estimated Fee:{" "}
                <strong className="text-[#F59E0B] font-bold">
                  {formatCurrencyINR(trade.estimated_fee_cr)}
                </strong>
              </p>
            </div>
          </div>

          {/* Franchise Corridor */}
          <div className="md:col-span-7 flex items-center justify-between p-4 rounded-xl bg-[#111318] border border-[#303640]">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{fromTeam.logo}</span>
              <div>
                <span className="text-[10px] text-[#A3A8B3] uppercase font-bold block">
                  Releasing Franchise
                </span>
                <span className="font-heading font-bold text-base text-white">
                  {fromTeam.name}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center px-4">
              <ArrowRight className="w-5 h-5 text-[#E53935]" />
              <span className="text-[9px] font-mono font-bold text-[#A3A8B3] mt-1 uppercase">
                {trade.status}
              </span>
            </div>

            <div className="flex items-center gap-3 text-right">
              <div>
                <span className="text-[10px] text-[#A3A8B3] uppercase font-bold block">
                  Target Franchise
                </span>
                <span className="font-heading font-bold text-base text-white">
                  {toTeam.name}
                </span>
              </div>
              <span className="text-3xl">{toTeam.logo}</span>
            </div>
          </div>
        </div>

        {/* Sample Disclaimer Banner */}
        <div className="p-3 rounded-lg bg-[#191D25] border border-[#303640] flex items-center gap-2 text-xs text-[#F59E0B]">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            Sample Scenario: This record is local demonstration data created for Cricket Hustle Phase 1. It does not reflect verified BCCI/IPL transactions.
          </span>
        </div>

        {/* Key Takeaways */}
        <div className="p-4 rounded-xl bg-[#191D25] border border-[#303640] space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] block">
            Intelligence Wire Takeaways:
          </span>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#FFFFFF]">
            {trade.key_points.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Two Column Layout: Full Story + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Full Intel Story (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#20242C] border border-[#303640] rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
              Tactical & Financial Analysis
            </h2>
            <div className="text-sm text-[#A3A8B3] leading-relaxed space-y-4 whitespace-pre-line font-normal">
              {trade.full_story}
            </div>

            <div className="pt-6 border-t border-[#303640] text-xs text-[#A3A8B3] flex items-center justify-between">
              <span>Source Desk: {trade.source}</span>
              <span>Updated: {formatTimeAgo(trade.reported_at)}</span>
            </div>
          </div>
        </div>

        {/* Timeline & Related Moves (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Rumour Evolution Timeline */}
          <div className="bg-[#20242C] border border-[#303640] rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E53935]" />
              Trade Development Timeline
            </h3>

            <div className="space-y-4 border-l-2 border-[#303640] pl-4 ml-2">
              {trade.timeline.map((item, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#E53935]" />
                  <span className="text-[10px] font-mono text-[#A3A8B3] block">
                    {item.date}
                  </span>
                  <h4 className="text-xs font-bold text-white mt-0.5">{item.stage}</h4>
                  <p className="text-[11px] text-[#A3A8B3] mt-0.5 leading-snug">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Related Rumours */}
          <div className="bg-[#20242C] border border-[#303640] rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Related Trade Moves
            </h3>
            <div className="space-y-2">
              {relatedTrades.map((t) => (
                <Link
                  key={t.id}
                  href={`/trades/${t.slug}`}
                  className="block p-2.5 rounded-lg bg-[#191D25] border border-[#303640] hover:border-[#E53935] transition-colors"
                >
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white hover:text-[#E53935]">
                      {t.player_name}
                    </span>
                    <span className="text-[#F59E0B] font-mono font-bold">
                      {formatCurrencyINR(t.estimated_fee_cr)}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#A3A8B3] mt-1 font-bold">
                    {t.from_team} → {t.to_team}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

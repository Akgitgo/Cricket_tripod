"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TradeRumour } from "@/types";
import { formatTimeAgo } from "@/lib/utils";
import { TeamBadge } from "@/components/common/TeamBadge";
import { EditorialImage } from "@/components/common/EditorialImage";

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  official: { label: "Officially Confirmed", className: "bg-[#ECFDF5] text-[#159B68] border-[#A7F3D0]" },
  confirmed: { label: "Officially Reported", className: "bg-[#ECFDF5] text-[#159B68] border-[#A7F3D0]" },
  advanced: { label: "Advanced Discussions", className: "bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]" },
  "in-talks": { label: "In Talks", className: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]" },
  rumour: { label: "Rumoured", className: "bg-[#FEF2F2] text-[#D92D20] border-[#FECACA]" },
  rejected: { label: "Speculation Ended", className: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]" },
};

export function TradeCard({ trade }: { trade: TradeRumour }) {
  const statusInfo = STATUS_STYLES[trade.status] || {
    label: "Speculation",
    className: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
  };

  return (
    <Link
      href={`/trades/${trade.slug}`}
      className="group editorial-card rounded-xl overflow-hidden flex flex-col h-full"
    >
      <div className="relative">
        <EditorialImage
          src={trade.player_image}
          alt={trade.player_name}
          fallbackSrc="/images/team-india-action.jpg"
          aspectClass="aspect-[16/9]"
          className="group-hover:scale-105"
        />
        <span
          className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${statusInfo.className}`}
        >
          {statusInfo.label}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          {/* Team Transfer Flow */}
          <div className="flex items-center justify-between bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2">
            <div className="flex items-center gap-2">
              <TeamBadge code={trade.from_team} size="xs" />
              <span className="text-xs font-extrabold text-[#111827]">{trade.from_team}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#F04438]" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-[#111827]">{trade.to_team}</span>
              <TeamBadge code={trade.to_team} size="xs" />
            </div>
          </div>

          <div>
            <h3 className="font-heading font-extrabold text-lg text-[#111827] group-hover:text-[#F04438] transition-colors">
              {trade.player_name}
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              {trade.role} • {trade.country}
              {trade.estimated_fee_cr > 0 && (
                <span className="font-bold text-[#111827]">
                  {" "}• Est. ₹{trade.estimated_fee_cr} Cr
                </span>
              )}
            </p>
          </div>

          <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">{trade.headline}</p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9] text-[11px] text-[#64748B]">
          <span>Updated {formatTimeAgo(trade.reported_at)}</span>
          <span className="font-bold text-[#F04438] inline-flex items-center gap-1">
            Full report <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

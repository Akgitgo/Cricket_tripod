"use client";

import React from "react";
import Link from "next/link";
import { AuctionBidRoom } from "@/components/auction/AuctionBidRoom";
import { ArrowLeft, Sparkles, ShieldAlert, Gavel } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function FanAuctionSimulatorPage() {
  const { t } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/auction"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A3A8B3] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Auction Hub</span>
        </Link>
      </div>

      {/* Simulator Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640] relative overflow-hidden">
        <div className="max-w-3xl space-y-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#F59E0B] bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Community Mode
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
            Virtual Fan Auction War Room Simulator
          </h1>
          <p className="text-xs sm:text-sm text-[#A3A8B3] leading-relaxed">
            Manage your franchise purse, place bids on shortlisted marquee players, and outbid computer-simulated rivals in real-time.
          </p>
        </div>

        <div className="mt-4 p-3 rounded-lg bg-[#111318] border border-[#303640] flex items-center gap-2 text-xs text-[#A3A8B3]">
          <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span>
            Notice: This is a client-side demonstration simulation. No real money or official BCCI transactions are involved.
          </span>
        </div>
      </div>

      {/* The Working Simulator Component */}
      <AuctionBidRoom />
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { MOCK_AUCTION_EVENTS, MOCK_AUCTION_PLAYERS } from "@/data/mockAuctions";
import { AuctionTracker } from "@/components/auction/AuctionTracker";
import { Gavel, Sparkles, Trophy, Calendar, CheckCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AuctionLandingPage() {
  const { t } = useLanguage();
  const currentEvent = MOCK_AUCTION_EVENTS[0];
  const fanEvent = MOCK_AUCTION_EVENTS[1];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* 1. Auction Room Hero */}
      <div className="p-8 sm:p-10 rounded-2xl bg-[#20242C] border border-[#303640] relative overflow-hidden">
        <div className="max-w-3xl space-y-3">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#F59E0B] bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20 inline-flex items-center gap-1.5">
            <Gavel className="w-3.5 h-3.5" />
            Mega Event Hub
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading text-white">
            {t("auction_title")}
          </h1>
          <p className="text-sm sm:text-base text-[#A3A8B3] leading-relaxed">
            {t("auction_subtitle")}
          </p>

          {/* Dual Entry Points */}
          <div className="pt-4 flex flex-wrap gap-4">
            <a
              href="#real-auctions"
              className="bg-[#E53935] hover:bg-[#C62828] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded transition-colors flex items-center gap-2"
            >
              <Gavel className="w-4 h-4" />
              <span>Official Mega Auction (Jeddah)</span>
            </a>
            <Link
              href="/auction/fan"
              className="bg-[#191D25] hover:bg-[#111318] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded border border-[#303640] hover:border-[#E53935] transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
              <span>Launch Virtual Fan Simulator</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Upcoming Auctions & Countdown Display */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Real Auction Card */}
        <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-4">
          <div className="flex items-center justify-between">
            <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded">
              REAL AUCTION
            </span>
            <span className="text-xs text-[#A3A8B3] font-mono">{currentEvent.date}</span>
          </div>

          <h3 className="text-xl font-extrabold font-heading text-white">
            {currentEvent.title}
          </h3>
          <p className="text-xs text-[#A3A8B3] leading-relaxed">
            {currentEvent.overview}
          </p>

          {/* Countdown & Purse */}
          <div className="p-4 rounded-xl bg-[#191D25] border border-[#303640] grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <span className="text-[#A3A8B3] text-[10px] uppercase font-bold block">Venue</span>
              <span className="font-bold text-white">Jeddah, KSA</span>
            </div>
            <div>
              <span className="text-[#A3A8B3] text-[10px] uppercase font-bold block">Cap Per Team</span>
              <span className="font-bold text-[#F59E0B]">₹120 Cr</span>
            </div>
            <div>
              <span className="text-[#A3A8B3] text-[10px] uppercase font-bold block">Registered</span>
              <span className="font-bold text-white">574</span>
            </div>
          </div>

          <Link
            href={`/auction/${currentEvent.slug}`}
            className="w-full text-center block py-2.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold rounded transition-colors"
          >
            Enter Event War Room
          </Link>
        </div>

        {/* Fan Auction Card */}
        <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-4">
          <div className="flex items-center justify-between">
            <span className="bg-amber-500/15 text-[#F59E0B] border border-amber-500/30 text-[10px] font-black uppercase px-2.5 py-0.5 rounded">
              FAN SIMULATION
            </span>
            <span className="text-xs text-[#A3A8B3] font-mono">Community War Room</span>
          </div>

          <h3 className="text-xl font-extrabold font-heading text-white">
            {fanEvent.title}
          </h3>
          <p className="text-xs text-[#A3A8B3] leading-relaxed">
            Step into the shoes of franchise directors! Choose your team, allocate your ₹120 Cr virtual purse, and simulate bidding wars against automated franchise algorithms.
          </p>

          {/* Quick Stats */}
          <div className="p-4 rounded-xl bg-[#191D25] border border-[#303640] grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <span className="text-[#A3A8B3] text-[10px] uppercase font-bold block">Franchises</span>
              <span className="font-bold text-white">10 Teams</span>
            </div>
            <div>
              <span className="text-[#A3A8B3] text-[10px] uppercase font-bold block">Mode</span>
              <span className="font-bold text-emerald-400">Interactive</span>
            </div>
            <div>
              <span className="text-[#A3A8B3] text-[10px] uppercase font-bold block">Storage</span>
              <span className="font-bold text-white">Local Demo</span>
            </div>
          </div>

          <Link
            href="/auction/fan"
            className="w-full text-center block py-2.5 bg-[#191D25] hover:bg-[#111318] text-white text-xs font-bold rounded border border-[#303640] hover:border-[#E53935] transition-colors"
          >
            Launch Fan Auction Simulator
          </Link>
        </div>
      </section>

      {/* 3. Official Auction Rules & Regulations */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640] space-y-4">
        <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#E53935]" />
          Official Mega Auction Rules & Directives
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#A3A8B3]">
          {currentEvent.rules?.map((rule, idx) => (
            <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-[#191D25] border border-[#303640]">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-white">{rule}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Live Mega Auction Tracker & Top Buys Section */}
      <section id="real-auctions" className="space-y-6 pt-6 border-t border-[#303640]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[#E53935] uppercase tracking-wider block">
              Official Hammer Pool
            </span>
            <h2 className="text-2xl font-extrabold font-heading text-white mt-0.5">
              Jeddah Mega Auction Tracker
            </h2>
          </div>
          <Link
            href="/auction/results"
            className="text-xs font-bold text-[#F59E0B] hover:text-white flex items-center gap-1 transition-colors"
          >
            <span>View Full Historical Results →</span>
          </Link>
        </div>

        <AuctionTracker event={currentEvent} players={MOCK_AUCTION_PLAYERS} />
      </section>
    </div>
  );
}

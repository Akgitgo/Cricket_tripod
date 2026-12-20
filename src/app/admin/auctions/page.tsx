"use client";

import React from "react";
import { MOCK_AUCTION_EVENTS } from "@/data/mockAuctions";
import { Gavel, Plus, Trophy, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";

export default function AdminAuctionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            IPL Auction Operations & Hammer Controller
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Configure purse allocations, player sets, marquee tiers, and simulation room rules.
          </p>
        </div>
        <button
          onClick={() => alert("Simulation setup ready in Phase 4!")}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Auction Event</span>
        </button>
      </div>

      <div className="space-y-4">
        {MOCK_AUCTION_EVENTS.map((event) => (
          <div
            key={event.id}
            className="p-6 rounded-xl bg-[#20242C] border border-[#303640] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded ${
                    event.status === "live"
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-amber-500/15 text-[#F59E0B] border border-amber-500/30"
                  }`}
                >
                  {event.status}
                </span>
                <span className="text-xs text-[#A3A8B3]">{event.venue}</span>
              </div>
              <h2 className="text-lg font-bold font-heading text-white">{event.title}</h2>
              <p className="text-xs text-[#A3A8B3] mt-1 max-w-2xl">{event.overview}</p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <span className="text-xs text-[#A3A8B3] block">Total Purse:</span>
                <span className="font-heading font-black text-lg text-[#F59E0B] font-mono">
                  ₹{event.total_purse_cr} Cr
                </span>
              </div>
              <Link
                href="/auction"
                target="_blank"
                className="px-4 py-2 bg-[#191D25] hover:bg-[#111318] text-white rounded text-xs font-bold border border-[#303640] transition-colors"
              >
                Launch War Room
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

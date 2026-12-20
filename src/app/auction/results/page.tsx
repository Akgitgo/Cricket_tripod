"use client";

import React from "react";
import Link from "next/link";
import { MOCK_AUCTION_EVENTS, MOCK_AUCTION_PLAYERS } from "@/data/mockAuctions";
import { getTeamByCode } from "@/data/teams";
import { formatCurrencyINR } from "@/lib/utils";
import { ArrowLeft, Trophy, ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function AuctionResultsPage() {
  const soldPlayers = MOCK_AUCTION_PLAYERS.filter((p) => p.status === "sold");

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

      <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640]">
        <div className="flex items-center gap-2 mb-2">
          <Trophy className="w-5 h-5 text-[#F59E0B]" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
            Official Hammer Ledger
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
          IPL Auction Historical Results & Records
        </h1>
        <p className="text-xs sm:text-sm text-[#A3A8B3] mt-2 max-w-2xl leading-relaxed">
          Full breakdown of confirmed hammer prices, franchise expenditure, and squad acquisitions from the mega auction cycles.
        </p>
      </div>

      {/* Sold Players Table */}
      <div className="rounded-xl bg-[#20242C] border border-[#303640] overflow-hidden">
        <div className="p-4 border-b border-[#303640] flex items-center justify-between">
          <h2 className="font-heading font-bold text-sm text-white">
            Confirmed Player Purchases ({soldPlayers.length})
          </h2>
          <span className="text-xs text-[#A3A8B3] font-mono">Currency: INR Crores</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#191D25] text-[#A3A8B3] uppercase font-bold tracking-wider border-b border-[#303640]">
              <tr>
                <th className="p-4">Player & Country</th>
                <th className="p-4">Role</th>
                <th className="p-4">Base Price</th>
                <th className="p-4">Sold Price</th>
                <th className="p-4">Winning Franchise</th>
                <th className="p-4">Auction Set</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303640]">
              {soldPlayers.map((player) => {
                const team = player.sold_to_team ? getTeamByCode(player.sold_to_team) : null;
                return (
                  <tr key={player.id} className="hover:bg-[#191D25] transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#111318] shrink-0 border border-[#303640]">
                          <Image
                            src={player.image}
                            alt={player.name}
                            fill
                            className="object-cover"
                            sizes="36px"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-white block">{player.name}</span>
                          <span className="text-[10px] text-[#A3A8B3]">{player.country}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-white font-medium">{player.role}</td>
                    <td className="p-4 font-mono text-[#A3A8B3]">
                      {formatCurrencyINR(player.base_price_cr)}
                    </td>
                    <td className="p-4 font-mono font-black text-sm text-[#F59E0B]">
                      {player.sold_price_cr ? formatCurrencyINR(player.sold_price_cr) : "N/A"}
                    </td>
                    <td className="p-4">
                      {team ? (
                        <div className="flex items-center gap-1.5 font-bold text-white">
                          <span>{team.logo}</span>
                          <span>{team.name}</span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="p-4 text-[#A3A8B3]">{player.set_name}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

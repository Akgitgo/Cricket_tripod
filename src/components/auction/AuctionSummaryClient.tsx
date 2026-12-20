"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Sparkles, Trophy } from "lucide-react";
import type { LiveAuction, LiveAuctionPlayer, LiveAuctionTeam } from "@/types/auction";
import { evaluateAuctionSquads, type TeamSquadRating } from "@/lib/squadRating";
import { formatCr } from "@/lib/auctionRules";

interface Props {
  auction: LiveAuction;
  players: LiveAuctionPlayer[];
  teams: LiveAuctionTeam[];
}

function downloadSquadPoster(auctionTitle: string, rating: TeamSquadRating) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#0B0D12");
  grad.addColorStop(1, "#191D25");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  // Top accent bar
  ctx.fillStyle = rating.team.color || "#E53935";
  ctx.fillRect(0, 0, 1080, 18);

  // Branding
  ctx.fillStyle = "#E53935";
  ctx.font = "900 34px sans-serif";
  ctx.fillText("CRICKET HUSTLE • AI SCOUT REPORT", 70, 95);

  ctx.fillStyle = "#A3A8B3";
  ctx.font = "600 26px sans-serif";
  ctx.fillText(auctionTitle, 70, 140);

  // Team Name
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 68px sans-serif";
  ctx.fillText(`${rating.team.team_code} — ${rating.team.team_name}`.slice(0, 28), 70, 245);

  // Grade Badge
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(70, 285, 220, 120);
  ctx.fillStyle = "#0B0D12";
  ctx.font = "900 72px sans-serif";
  ctx.fillText(rating.grade, 125, 370);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 52px sans-serif";
  ctx.fillText(`Score: ${rating.score}/100`, 330, 345);
  ctx.fillStyle = "#A3A8B3";
  ctx.font = "600 26px sans-serif";
  ctx.fillText(`Spent: ${formatCr(rating.spentCr)} | Left: ${formatCr(rating.team.purse_remaining_cr)}`, 330, 392);

  // Verdict
  ctx.fillStyle = "#E5E7EB";
  ctx.font = "500 26px sans-serif";
  ctx.fillText(rating.verdict.slice(0, 62), 70, 470);

  // Divider
  ctx.fillStyle = "#303640";
  ctx.fillRect(70, 505, 940, 2);

  // Squad list header
  ctx.fillStyle = "#F59E0B";
  ctx.font = "800 28px sans-serif";
  ctx.fillText(`DRAFTED SQUAD (${rating.players.length})`, 70, 558);

  const sorted = [...rating.players].sort(
    (a, b) => Number(b.sold_price_cr ?? 0) - Number(a.sold_price_cr ?? 0)
  );
  sorted.slice(0, 12).forEach((p, idx) => {
    const y = 615 + idx * 54;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 28px sans-serif";
    ctx.fillText(`${idx + 1}. ${p.name}`, 70, y);

    ctx.fillStyle = "#A3A8B3";
    ctx.font = "500 22px sans-serif";
    ctx.fillText(`${p.role} (${p.country})`, 520, y);

    ctx.fillStyle = "#F59E0B";
    ctx.font = "800 26px sans-serif";
    ctx.fillText(formatCr(p.sold_price_cr), 830, y);
  });

  // Footer
  ctx.fillStyle = "#6B7280";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("Generated on Cricket Hustle • The Game Never Stops.", 70, 1300);

  const link = document.createElement("a");
  link.download = `${rating.team.team_code.toLowerCase()}-auction-poster.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function AuctionSummaryClient({ auction, players, teams }: Props) {
  const ratings = useMemo(() => evaluateAuctionSquads(teams, players), [teams, players]);
  const winner = ratings[0]?.score > 0 ? ratings[0] : null;

  return (
    <div className="min-h-screen bg-[#111318] text-white py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={`/auction/${auction.slug}/live`}
              className="inline-flex items-center gap-1 text-xs text-[#A3A8B3] hover:text-white mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Live Screen
            </Link>
            <h1 className="text-3xl font-black font-heading flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-[#F59E0B]" />
              <span>AI Scout Ratings & Squad Posters</span>
            </h1>
            <p className="text-xs text-[#A3A8B3] mt-1">{auction.title} • Automated tactical grades (0–100)</p>
          </div>
        </div>

        {/* Tournament Favorite Crown */}
        {winner && (
          <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-amber-500/20 via-[#20242C] to-[#20242C] border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#F59E0B]">
                <Trophy className="w-4 h-4" /> AI Scout Tournament Favorite
              </span>
              <h2 className="text-3xl sm:text-4xl font-black font-heading text-white">
                {winner.team.logo} {winner.team.team_name} ({winner.grade})
              </h2>
              <p className="text-sm text-[#A3A8B3] max-w-2xl">{winner.verdict}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs uppercase text-[#A3A8B3] font-bold">Scout Score</div>
                <div className="text-5xl font-black font-mono text-[#F59E0B]">{winner.score}</div>
              </div>
              <button
                onClick={() => downloadSquadPoster(auction.title, winner)}
                className="flex items-center gap-2 px-4 py-3 bg-[#F59E0B] hover:bg-amber-400 text-black font-black text-xs uppercase rounded-xl"
              >
                <Download className="w-4 h-4" /> Download Poster
              </button>
            </div>
          </div>
        )}

        {/* All Franchise Rating Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ratings.map((r, idx) => (
            <div
              key={r.team.id}
              className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#A3A8B3]">Rank #{idx + 1}</span>
                  <h3 className="text-xl font-black text-white mt-0.5">
                    {r.team.logo} {r.team.team_name}
                  </h3>
                  <p className="text-xs text-[#A3A8B3] mt-1">{r.verdict}</p>
                </div>
                <div className="text-center bg-[#111318] border border-[#303640] px-4 py-2 rounded-xl shrink-0">
                  <div className="text-2xl font-black text-[#F59E0B]">{r.grade}</div>
                  <div className="text-[10px] font-mono text-[#A3A8B3]">{r.score}/100</div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                  <div className="text-[10px] text-[#A3A8B3]">BAT</div>
                  <div className="font-bold text-white">{r.roleCounts.batsmen}</div>
                </div>
                <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                  <div className="text-[10px] text-[#A3A8B3]">BOWL</div>
                  <div className="font-bold text-white">{r.roleCounts.bowlers}</div>
                </div>
                <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                  <div className="text-[10px] text-[#A3A8B3]">AR</div>
                  <div className="font-bold text-white">{r.roleCounts.allRounders}</div>
                </div>
                <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                  <div className="text-[10px] text-[#A3A8B3]">WK</div>
                  <div className="font-bold text-white">{r.roleCounts.keepers}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-t border-[#303640] pt-3">
                <div className="text-[#A3A8B3]">
                  Spent: <strong className="text-[#F59E0B] font-mono">{formatCr(r.spentCr)}</strong> • Players:{" "}
                  <strong className="text-white">{r.players.length}</strong>
                  {r.bestBuy && (
                    <>
                      {" "}
                      • Best Buy: <strong className="text-emerald-400">{r.bestBuy.name}</strong>
                    </>
                  )}
                </div>
                <button
                  onClick={() => downloadSquadPoster(auction.title, r)}
                  disabled={r.players.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#191D25] hover:bg-[#E53935] border border-[#303640] text-white rounded text-[11px] font-bold disabled:opacity-40 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> PNG Poster
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

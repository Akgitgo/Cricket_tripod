"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Search, Trophy, Users, X } from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { IPL_PLAYERS_SEED, type SeedAuctionPlayer } from "@/data/iplPlayersSeed";
import { TeamBadge } from "@/components/common/TeamBadge";

const POINTS_TABLE_2026 = IPL_TEAMS.map((t, idx) => ({
  rank: idx + 1,
  code: t.code,
  name: t.name,
  p: 0,
  w: 0,
  l: 0,
  nr: 0,
  nrr: "0.000",
  pts: 0,
}));

function downloadXiPoster(teamName: string, xi: SeedAuctionPlayer[], impact: SeedAuctionPlayer | null) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#111827");
  grad.addColorStop(1, "#1E293B");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.fillStyle = "#F04438";
  ctx.fillRect(0, 0, 1080, 18);

  ctx.fillStyle = "#F04438";
  ctx.font = "900 32px sans-serif";
  ctx.fillText("CRICKET HUSTLE • PLAYING XI", 70, 95);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 60px sans-serif";
  ctx.fillText(teamName.slice(0, 26), 70, 175);

  ctx.fillStyle = "#334155";
  ctx.fillRect(70, 210, 940, 2);

  xi.forEach((p, idx) => {
    const y = 275 + idx * 72;
    ctx.fillStyle = idx < 11 ? "#1E293B" : "#0F172A";
    ctx.fillRect(70, y - 42, 940, 58);

    ctx.fillStyle = "#FF8A24";
    ctx.font = "900 28px sans-serif";
    ctx.fillText(`${idx + 1}.`, 95, y);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 30px sans-serif";
    ctx.fillText(p.name, 155, y);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(`${p.role} • ${p.country}${p.is_overseas ? " (OS)" : ""}`, 650, y);
  });

  if (impact) {
    ctx.fillStyle = "#FF8A24";
    ctx.font = "800 28px sans-serif";
    ctx.fillText(`IMPACT PLAYER: ${impact.name} (${impact.role})`, 70, 1130);
  }

  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("Built on Cricket Hustle • The Game Never Stops.", 70, 1295);

  const link = document.createElement("a");
  link.download = `${teamName.toLowerCase().replace(/\s+/g, "-")}-playing-xi.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function PlayingXiInner() {
  const searchParams = useSearchParams();
  const initialTeam = searchParams.get("team")?.toUpperCase() || "RCB";
  const [teamCode, setTeamCode] = useState(
    IPL_TEAMS.some((t) => t.code === initialTeam) ? initialTeam : "RCB"
  );
  const [xi, setXi] = useState<SeedAuctionPlayer[]>([]);
  const [impact, setImpact] = useState<SeedAuctionPlayer | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const activeTeam = IPL_TEAMS.find((t) => t.code === teamCode) || IPL_TEAMS[0];
  const overseasCount = xi.filter((p) => p.is_overseas).length;

  const filteredPool = useMemo(() => {
    const q = search.trim().toLowerCase();
    return IPL_PLAYERS_SEED.filter((p) => {
      if (roleFilter !== "ALL" && p.role !== roleFilter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q);
    }).slice(0, 40);
  }, [search, roleFilter]);

  const addPlayer = (p: SeedAuctionPlayer) => {
    if (xi.some((x) => x.name === p.name) || impact?.name === p.name) return;
    if (xi.length < 11) {
      if (p.is_overseas && overseasCount >= 4) {
        alert("Max 4 overseas players allowed in the Playing XI.");
        return;
      }
      setXi((prev) => [...prev, p]);
    } else if (!impact) {
      setImpact(p);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#F04438]">
            Interactive Squad Builder
          </span>
          <h1 className="text-3xl font-extrabold font-heading text-[#111827] mt-1 flex items-center gap-2">
            <Users className="w-7 h-7 text-[#F04438]" />
            IPL Playing XI Builder & Points Table
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Select your Playing XI (max 4 overseas) plus an Impact Player and export a clean PNG card.
          </p>
        </div>

        <button
          onClick={() => downloadXiPoster(activeTeam.name, xi, impact)}
          disabled={xi.length === 0}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#111827] hover:bg-[#F04438] text-white font-bold text-xs uppercase rounded-lg disabled:opacity-40 transition-colors"
        >
          <Download className="w-4 h-4" /> Download XI Poster
        </button>
      </div>

      {/* Team Picker */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {IPL_TEAMS.map((t) => (
          <button
            key={t.code}
            onClick={() => setTeamCode(t.code)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
              teamCode === t.code
                ? "bg-[#111827] border-[#111827] text-white"
                : "bg-white border-[#E2E8F0] text-[#334155] hover:border-[#111827]"
            }`}
          >
            <TeamBadge code={t.code} size="xs" />
            <span>{t.code}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#111827] inline-flex items-center gap-2">
              <TeamBadge code={activeTeam.code} size="xs" />
              <span>{activeTeam.code} Playing XI ({xi.length}/11)</span>
            </h2>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                overseasCount >= 4
                  ? "bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]"
                  : "bg-[#F5F6F8] text-[#64748B]"
              }`}
            >
              Overseas: {overseasCount}/4
            </span>
          </div>

          <div className="space-y-2">
            {Array.from({ length: 11 }).map((_, idx) => {
              const p = xi[idx];
              return (
                <div
                  key={idx}
                  className="px-3 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  {p ? (
                    <>
                      <div>
                        <span className="text-[#F04438] font-bold tabular-nums mr-2">{idx + 1}.</span>
                        <span className="font-bold text-[#111827]">{p.name}</span>{" "}
                        <span className="text-[#64748B]">
                          ({p.role} • {p.country}{p.is_overseas ? " • OS" : ""})
                        </span>
                      </div>
                      <button
                        onClick={() => setXi((prev) => prev.filter((x) => x.name !== p.name))}
                        className="text-[#64748B] hover:text-[#F04438]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <span className="text-[#94A3B8]">{idx + 1}. Click a player from the pool</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-lg bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-[#C2410C] block">
                Impact Player
              </span>
              <span className="font-bold text-[#111827]">
                {impact ? `${impact.name} (${impact.role})` : "Pick 12th player"}
              </span>
            </div>
            {impact && (
              <button onClick={() => setImpact(null)} className="text-[#64748B] hover:text-[#F04438]">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search IPL players..."
                className="w-full bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg pl-9 pr-3 py-2 text-xs text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#F04438]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg px-3 py-2 text-xs font-semibold text-[#111827]"
            >
              <option value="ALL">All Roles</option>
              <option value="Batsman">Batsman</option>
              <option value="Bowler">Bowler</option>
              <option value="All-Rounder">All-Rounder</option>
              <option value="Wicket-Keeper">Wicket-Keeper</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredPool.map((p) => {
              const selected = xi.some((x) => x.name === p.name) || impact?.name === p.name;
              return (
                <button
                  key={p.name}
                  onClick={() => addPlayer(p)}
                  disabled={selected || (xi.length >= 11 && Boolean(impact))}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selected
                      ? "bg-[#ECFDF5] border-[#A7F3D0] opacity-70"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#F04438]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#111827] truncate">{p.name}</span>
                    <span className="text-[10px] font-bold text-[#159B68]">OVR {p.rating}</span>
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                    {p.role} • {p.country}{p.is_overseas ? " • OS" : ""} • {p.ipl_matches}M
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Points Table */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] overflow-x-auto">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#FF8A24]" />
          <h2 className="text-lg font-extrabold text-[#111827]">IPL 2027 Points Table</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[10px] border-b border-[#E2E8F0]">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3 text-center">P</th>
              <th className="px-4 py-3 text-center">W</th>
              <th className="px-4 py-3 text-center">L</th>
              <th className="px-4 py-3 text-center">NR</th>
              <th className="px-4 py-3 text-center">NRR</th>
              <th className="px-4 py-3 text-center">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {POINTS_TABLE_2026.map((row) => (
              <tr key={row.code} className="hover:bg-[#F8FAFC]">
                <td className="px-4 py-3 tabular-nums text-[#64748B] font-semibold">{row.rank}</td>
                <td className="px-4 py-3 font-bold text-[#111827]">
                  <span className="inline-flex items-center gap-2.5">
                    <TeamBadge code={row.code} size="xs" />
                    <span>{row.name}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-center tabular-nums">{row.p}</td>
                <td className="px-4 py-3 text-center tabular-nums">{row.w}</td>
                <td className="px-4 py-3 text-center tabular-nums">{row.l}</td>
                <td className="px-4 py-3 text-center tabular-nums">{row.nr}</td>
                <td className="px-4 py-3 text-center tabular-nums">{row.nrr}</td>
                <td className="px-4 py-3 text-center font-extrabold text-[#111827] tabular-nums">{row.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default function PlayingXiPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F6F8]" />}>
      <PlayingXiInner />
    </Suspense>
  );
}

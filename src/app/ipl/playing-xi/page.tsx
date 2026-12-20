"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Search, Trophy, Users, X } from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { IPL_PLAYERS_SEED, type SeedAuctionPlayer } from "@/data/iplPlayersSeed";

const POINTS_TABLE_2026 = IPL_TEAMS.map((t, idx) => ({
  rank: idx + 1,
  code: t.code,
  name: t.name,
  logo: t.logo,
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
  grad.addColorStop(0, "#0B0D12");
  grad.addColorStop(1, "#1C212B");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.fillStyle = "#E53935";
  ctx.fillRect(0, 0, 1080, 18);

  ctx.fillStyle = "#E53935";
  ctx.font = "900 32px sans-serif";
  ctx.fillText("CRICKET HUSTLE • PLAYING XI", 70, 95);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 60px sans-serif";
  ctx.fillText(teamName.slice(0, 26), 70, 175);

  ctx.fillStyle = "#303640";
  ctx.fillRect(70, 210, 940, 2);

  xi.forEach((p, idx) => {
    const y = 275 + idx * 72;
    ctx.fillStyle = idx < 11 ? "#191D25" : "#20242C";
    ctx.fillRect(70, y - 42, 940, 58);

    ctx.fillStyle = "#F59E0B";
    ctx.font = "900 28px sans-serif";
    ctx.fillText(`${idx + 1}.`, 95, y);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 30px sans-serif";
    ctx.fillText(p.name, 155, y);

    ctx.fillStyle = "#A3A8B3";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(`${p.role} • ${p.country}${p.is_overseas ? " ✈" : ""}`, 650, y);
  });

  if (impact) {
    ctx.fillStyle = "#F59E0B";
    ctx.font = "800 28px sans-serif";
    ctx.fillText(`IMPACT PLAYER: ${impact.name} (${impact.role})`, 70, 1130);
  }

  ctx.fillStyle = "#6B7280";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("Build yours on Cricket Hustle • The Game Never Stops.", 70, 1295);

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
        alert("Max 4 overseas players allowed in the Playing XI!");
        return;
      }
      setXi((prev) => [...prev, p]);
    } else if (!impact) {
      setImpact(p);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#E53935]">
            Interactive Fan Tool
          </span>
          <h1 className="text-3xl font-black font-heading text-white mt-1 flex items-center gap-2">
            <Users className="w-7 h-7 text-[#F59E0B]" />
            IPL Playing XI Builder & Points Table
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-1">
            Pick your dream Playing XI (max 4 overseas) + 1 Impact Player and download a shareable PNG graphic.
          </p>
        </div>

        <button
          onClick={() => downloadXiPoster(activeTeam.name, xi, impact)}
          disabled={xi.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F59E0B] hover:bg-amber-400 text-black font-black text-xs uppercase rounded-xl disabled:opacity-40"
        >
          <Download className="w-4 h-4" /> Download XI Poster
        </button>
      </div>

      {/* Team Picker */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {IPL_TEAMS.map((t) => (
          <button
            key={t.code}
            onClick={() => setTeamCode(t.code)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
              teamCode === t.code
                ? "bg-[#E53935] border-[#E53935] text-white"
                : "bg-[#20242C] border-[#303640] text-[#A3A8B3] hover:text-white"
            }`}
          >
            {t.logo} {t.code}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: Selected Playing XI */}
        <div className="lg:col-span-5 bg-[#20242C] border border-[#303640] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {activeTeam.logo} {activeTeam.code} Playing XI ({xi.length}/11)
            </h2>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded ${
                overseasCount >= 4 ? "bg-amber-500/20 text-[#F59E0B]" : "bg-[#111318] text-[#A3A8B3]"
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
                  className="px-3 py-2.5 rounded-lg bg-[#111318] border border-[#303640] flex items-center justify-between text-xs"
                >
                  {p ? (
                    <>
                      <div>
                        <span className="text-[#F59E0B] font-mono mr-2">{idx + 1}.</span>
                        <span className="font-bold text-white">{p.name}</span>{" "}
                        <span className="text-[#A3A8B3]">
                          ({p.role} • {p.country}{p.is_overseas ? " ✈" : ""})
                        </span>
                      </div>
                      <button
                        onClick={() => setXi((prev) => prev.filter((x) => x.name !== p.name))}
                        className="text-[#A3A8B3] hover:text-rose-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <span className="text-[#6B7280]">{idx + 1}. Empty slot — click a player to add</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Impact Player Slot */}
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] font-black uppercase text-[#F59E0B] block">Impact Player</span>
              <span className="font-bold text-white">{impact ? `${impact.name} (${impact.role})` : "Pick 12th player"}</span>
            </div>
            {impact && (
              <button onClick={() => setImpact(null)} className="text-[#A3A8B3] hover:text-rose-400">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* RIGHT: Player Pool */}
        <div className="lg:col-span-7 bg-[#20242C] border border-[#303640] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#A3A8B3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 321 IPL players..."
                className="w-full bg-[#111318] border border-[#303640] rounded pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#E53935]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-[#111318] border border-[#303640] rounded px-3 py-2 text-xs text-white"
            >
              <option value="ALL">All Roles</option>
              <option value="Batsman">Batsman</option>
              <option value="Bowler">Bowler</option>
              <option value="All-Rounder">All-Rounder</option>
              <option value="Wicket-Keeper">Wicket-Keeper</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredPool.map((p) => {
              const selected = xi.some((x) => x.name === p.name) || impact?.name === p.name;
              return (
                <button
                  key={p.name}
                  onClick={() => addPlayer(p)}
                  disabled={selected || (xi.length >= 11 && Boolean(impact))}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selected
                      ? "bg-emerald-500/15 border-emerald-500/40 opacity-60"
                      : "bg-[#111318] border-[#303640] hover:border-[#E53935]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white truncate">{p.name}</span>
                    <span className="text-[10px] font-bold text-emerald-400">OVR {p.rating}</span>
                  </div>
                  <div className="text-[11px] text-[#A3A8B3] mt-0.5">
                    {p.role} • {p.country}{p.is_overseas ? " ✈" : ""} • {p.ipl_matches}M
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* IPL Points Table */}
      <section className="rounded-2xl bg-[#20242C] border border-[#303640] overflow-x-auto">
        <div className="px-5 py-4 border-b border-[#303640] flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#F59E0B]" />
          <h2 className="text-lg font-extrabold text-white">IPL 2026 Points Table (Pre-Season)</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-[#191D25] text-[#A3A8B3] uppercase text-[10px]">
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
          <tbody className="divide-y divide-[#303640]">
            {POINTS_TABLE_2026.map((row) => (
              <tr key={row.code} className="hover:bg-[#191D25]/60">
                <td className="px-4 py-3 font-mono text-[#A3A8B3]">{row.rank}</td>
                <td className="px-4 py-3 font-bold text-white">
                  {row.logo} {row.name}
                </td>
                <td className="px-4 py-3 text-center">{row.p}</td>
                <td className="px-4 py-3 text-center">{row.w}</td>
                <td className="px-4 py-3 text-center">{row.l}</td>
                <td className="px-4 py-3 text-center">{row.nr}</td>
                <td className="px-4 py-3 text-center font-mono">{row.nrr}</td>
                <td className="px-4 py-3 text-center font-black text-[#F59E0B]">{row.pts}</td>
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
    <Suspense fallback={<div className="min-h-screen bg-[#111318]" />}>
      <PlayingXiInner />
    </Suspense>
  );
}

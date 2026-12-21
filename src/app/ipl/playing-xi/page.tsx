"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  Instagram,
  Search,
  Share2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { IPL_PLAYERS_SEED, type SeedAuctionPlayer } from "@/data/iplPlayersSeed";
import { TeamBadge } from "@/components/common/TeamBadge";

const SITE_URL = "https://cricket-tripod.vercel.app";

const POINTS_TABLE_2027 = IPL_TEAMS.map((t, idx) => ({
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

function downloadXiPoster(
  teamName: string,
  teamCode: string,
  xi: SeedAuctionPlayer[],
  impact: SeedAuctionPlayer | null
) {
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
  ctx.font = "900 30px sans-serif";
  ctx.fillText("CRICHUB 11 BUILDER • PROBABLE XII", 70, 92);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 58px sans-serif";
  ctx.fillText(`${teamCode} — ${teamName}`.slice(0, 28), 70, 172);

  ctx.fillStyle = "#334155";
  ctx.fillRect(70, 206, 940, 2);

  xi.forEach((p, idx) => {
    const y = 272 + idx * 72;
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(70, y - 42, 940, 58);

    ctx.fillStyle = "#FF8A24";
    ctx.font = "900 28px sans-serif";
    ctx.fillText(`${idx + 1}.`, 95, y);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 30px sans-serif";
    ctx.fillText(p.name, 155, y);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 22px sans-serif";
    const meta = p.is_overseas ? `${p.role} • Overseas` : `${p.role} • IND`;
    ctx.fillText(meta, 680, y);
  });

  if (impact) {
    ctx.fillStyle = "#FF8A24";
    ctx.font = "800 28px sans-serif";
    ctx.fillText(`IMPACT PLAYER: ${impact.name} (${impact.role})`, 70, 1135);
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 24px sans-serif";
  ctx.fillText("Create yours at cricket-tripod.vercel.app/ipl/playing-xi", 70, 1270);
  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 20px sans-serif";
  ctx.fillText("Cricket Hustle • The Game Never Stops.", 70, 1308);

  const link = document.createElement("a");
  link.download = `${teamCode.toLowerCase()}-probable-xi.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function PlayingXiInner() {
  const searchParams = useSearchParams();
  const initialTeam = searchParams.get("team")?.toUpperCase() || "RCB";
  const [teamCode, setTeamCode] = useState(
    IPL_TEAMS.some((t) => t.code === initialTeam) ? initialTeam : "RCB"
  );
  const [allPlayers, setAllPlayers] = useState<SeedAuctionPlayer[]>(IPL_PLAYERS_SEED);
  const [xi, setXi] = useState<SeedAuctionPlayer[]>([]);
  const [impact, setImpact] = useState<SeedAuctionPlayer | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showAllPool, setShowAllPool] = useState(false);
  const [copied, setCopied] = useState(false);
  const [igNotice, setIgNotice] = useState(false);

  // Auto-load latest synced squads from /api/ipl-squads
  useEffect(() => {
    let active = true;
    fetch("/api/ipl-squads")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.players) && data.players.length > 0) {
          setAllPlayers(data.players as SeedAuctionPlayer[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeTeam = IPL_TEAMS.find((t) => t.code === teamCode) || IPL_TEAMS[0];
  const overseasCount = xi.filter((p) => p.is_overseas).length;

  const teamSquad = useMemo(
    () =>
      allPlayers
        .filter((p) => p.team && p.team.toUpperCase() === teamCode.toUpperCase())
        .sort((a, b) => b.rating - a.rating),
    [allPlayers, teamCode]
  );

  const filteredPool = useMemo(() => {
    const basePool = showAllPool ? allPlayers : teamSquad;
    const q = search.trim().toLowerCase();
    return basePool
      .filter((p) => {
        if (roleFilter !== "ALL" && p.role !== roleFilter) return false;
        if (!q) return true;
        return p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q);
      })
      .slice(0, showAllPool ? 40 : 30);
  }, [showAllPool, allPlayers, teamSquad, search, roleFilter]);

  const handleSelectTeam = (code: string) => {
    if (code === teamCode) return;
    setTeamCode(code);
    setXi([]);
    setImpact(null);
    setShowAllPool(false);
    setSearch("");
  };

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

  const shareUrl = `${SITE_URL}/ipl/playing-xi?team=${teamCode}`;
  const shareText = useMemo(() => {
    const lineList = xi.map((p, i) => `${i + 1}. ${p.name}`).join("\n");
    const impactLine = impact ? `\nImpact: ${impact.name}` : "";
    const squadBlock = xi.length > 0 ? `\n\n${teamCode} XI:\n${lineList}${impactLine}\n` : "\n";
    return `I created my probable 11 using crichub 11 builder create yours 👇${squadBlock}\n${shareUrl}`;
  }, [xi, impact, teamCode, shareUrl]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `My ${teamCode} Probable XI`,
          text: `I created my probable 11 using crichub 11 builder create yours 👇`,
          url: shareUrl,
        });
        return;
      } catch {}
    }
    handleCopyShare();
  };

  const handleInstagramShare = async () => {
    downloadXiPoster(activeTeam.name, activeTeam.code, xi, impact);
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {}
    setIgNotice(true);
    setTimeout(() => setIgNotice(false), 4000);
  };

  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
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
            Pick a franchise to load its latest squad ({teamSquad.length} players), select your Probable XI (max 4 OS) + Impact Player, and share on social media.
          </p>
        </div>

        <button
          onClick={() => downloadXiPoster(activeTeam.name, activeTeam.code, xi, impact)}
          disabled={xi.length === 0}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#111827] hover:bg-[#F04438] text-white font-bold text-xs uppercase rounded-lg disabled:opacity-40 transition-colors shrink-0"
        >
          <Download className="w-4 h-4" /> Download XI Poster
        </button>
      </div>

      {/* Team Picker */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {IPL_TEAMS.map((t) => (
          <button
            key={t.code}
            onClick={() => handleSelectTeam(t.code)}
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
        {/* LEFT: Selected XI + Share Bar */}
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
                      <div className="min-w-0">
                        <span className="text-[#F04438] font-bold tabular-nums mr-2">{idx + 1}.</span>
                        <span className="font-bold text-[#111827]">{p.name}</span>{" "}
                        <span className="text-[#64748B]">
                          ({p.role} • {p.is_overseas ? "OS" : "IND"})
                        </span>
                      </div>
                      <button
                        onClick={() => setXi((prev) => prev.filter((x) => x.name !== p.name))}
                        className="text-[#64748B] hover:text-[#F04438] shrink-0"
                        aria-label={`Remove ${p.name}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <span className="text-[#94A3B8]">{idx + 1}. Click a player from the squad</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-lg bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-[#C2410C] block">
                Impact Player (12th)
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

          {/* Viral Social Share Bar */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Share Your Probable XII
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#159B68] hover:bg-[#117A52] text-white text-xs font-bold transition-colors"
              >
                WhatsApp
              </a>
              <a
                href={twitterHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#111827] hover:bg-black text-white text-xs font-bold transition-colors"
              >
                Post on X
              </a>
              <button
                type="button"
                onClick={handleInstagramShare}
                disabled={xi.length === 0}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-gradient-to-r from-[#F04438] to-[#FF8A24] text-white text-xs font-bold disabled:opacity-40 transition-opacity"
              >
                <Instagram className="w-3.5 h-3.5" /> Instagram
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#F5F6F8] border border-[#E2E8F0] hover:border-[#111827] text-[#111827] text-xs font-bold transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#159B68]" /> : <Share2 className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Share / Link"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopyShare}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold text-[#64748B] hover:text-[#111827]"
            >
              <Copy className="w-3 h-3" /> Copy caption &amp; link
            </button>
            {igNotice && (
              <p className="text-[11px] font-semibold text-[#159B68] text-center">
                Poster downloaded &amp; caption copied — upload it to Instagram Stories!
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Team Squad Pool */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-extrabold text-[#111827]">
              {showAllPool
                ? `All IPL Players (${filteredPool.length})`
                : `${activeTeam.code} Latest Squad (${teamSquad.length} players)`}
            </div>
            <button
              type="button"
              onClick={() => setShowAllPool((v) => !v)}
              className="text-xs font-bold text-[#F04438] hover:underline"
            >
              {showAllPool ? `Show Only ${activeTeam.code} Squad` : "Include Other Teams / Wildcards"}
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${showAllPool ? "all IPL" : activeTeam.code} players...`}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredPool.map((p) => {
              const selected = xi.some((x) => x.name === p.name) || impact?.name === p.name;
              const countryLabel = p.country === "Overseas" ? "OS" : p.country;
              return (
                <button
                  key={`${p.name}-${p.team ?? "pool"}`}
                  onClick={() => addPlayer(p)}
                  disabled={selected || (xi.length >= 11 && Boolean(impact))}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selected
                      ? "bg-[#ECFDF5] border-[#A7F3D0] opacity-70"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#F04438]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-[#111827] truncate">{p.name}</span>
                    <span className="text-[10px] font-bold text-[#159B68] shrink-0">OVR {p.rating}</span>
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                    {p.role} • {countryLabel} • {p.ipl_matches}M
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
            {POINTS_TABLE_2027.map((row) => (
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

"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  GripVertical,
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
  xi: (SeedAuctionPlayer | null)[],
  impact: SeedAuctionPlayer | null
) {
  const filled = xi.filter((p): p is SeedAuctionPlayer => Boolean(p));
  if (filled.length === 0) return;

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
    if (!p) return;
    const y = 272 + idx * 72;
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(70, y - 42, 940, 58);

    ctx.fillStyle = "#FF8A24";
    ctx.font = "900 28px sans-serif";
    ctx.fillText(`${idx + 1}.`, 95, y);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 30px sans-serif";
    ctx.fillText(`${p.name}${p.is_overseas ? " ✈️" : ""}`, 155, y);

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

const EMPTY_XI = (): (SeedAuctionPlayer | null)[] => Array.from({ length: 11 }, () => null);

function PlayingXiInner() {
  const searchParams = useSearchParams();
  const initialTeam = searchParams.get("team")?.toUpperCase() || "CSK";
  const [teamCode, setTeamCode] = useState(
    IPL_TEAMS.some((t) => t.code === initialTeam) ? initialTeam : "CSK"
  );
  const [allPlayers, setAllPlayers] = useState<SeedAuctionPlayer[]>(IPL_PLAYERS_SEED);
  const [xi, setXi] = useState<(SeedAuctionPlayer | null)[]>(EMPTY_XI);
  const [impact, setImpact] = useState<SeedAuctionPlayer | null>(null);
  const [search, setSearch] = useState("");
  const [showAllPool, setShowAllPool] = useState(false);
  const [copied, setCopied] = useState(false);
  const [igNotice, setIgNotice] = useState(false);

  // Drag-and-drop state
  const [dragSource, setDragSource] = useState<
    | { kind: "pool"; player: SeedAuctionPlayer }
    | { kind: "slot"; index: number }
    | { kind: "impact" }
    | null
  >(null);
  const [hoverTarget, setHoverTarget] = useState<number | "impact" | null>(null);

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
  const filledCount = xi.filter(Boolean).length;
  const overseasCount = xi.filter((p) => p?.is_overseas).length;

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
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q)
        );
      })
      .slice(0, showAllPool ? 80 : 40);
  }, [showAllPool, allPlayers, teamSquad, search]);

  const groupedPool = useMemo(() => {
    const groups = {
      Batsman: [] as SeedAuctionPlayer[],
      "Wicket-Keeper": [] as SeedAuctionPlayer[],
      "All-Rounder": [] as SeedAuctionPlayer[],
      Bowler: [] as SeedAuctionPlayer[],
    };

    for (const p of filteredPool) {
      const r = (p.role || "").toLowerCase();
      if (r.includes("wicket") || r.includes("keeper") || r.includes("wk")) {
        groups["Wicket-Keeper"].push(p);
      } else if (r.includes("all")) {
        groups["All-Rounder"].push(p);
      } else if (r.includes("bowl")) {
        groups.Bowler.push(p);
      } else {
        groups.Batsman.push(p);
      }
    }

    return [
      { key: "Batsman", label: "Batters", accent: "text-[#FF8A24]", players: groups.Batsman },
      { key: "Wicket-Keeper", label: "Wicket-Keepers", accent: "text-sky-400", players: groups["Wicket-Keeper"] },
      { key: "All-Rounder", label: "All-Rounders", accent: "text-[#159B68]", players: groups["All-Rounder"] },
      { key: "Bowler", label: "Bowlers", accent: "text-[#F04438]", players: groups.Bowler },
    ].filter((g) => g.players.length > 0);
  }, [filteredPool]);

  const handleSelectTeam = (code: string) => {
    if (code === teamCode) return;
    setTeamCode(code);
    setXi(EMPTY_XI());
    setImpact(null);
    setShowAllPool(false);
    setSearch("");
  };

  const isInLineup = (name: string) =>
    xi.some((p) => p?.name === name) || impact?.name === name;

  const addPlayer = (p: SeedAuctionPlayer) => {
    if (isInLineup(p.name)) return;
    const firstEmpty = xi.findIndex((s) => s === null);
    if (firstEmpty !== -1) {
      if (p.is_overseas && overseasCount >= 4) {
        alert("Max 4 overseas players allowed in the Playing XI.");
        return;
      }
      setXi((prev) => {
        const next = [...prev];
        next[firstEmpty] = p;
        return next;
      });
    } else if (!impact) {
      setImpact(p);
    }
  };

  const placeIntoSlot = (targetIdx: number) => {
    if (!dragSource) return;

    if (dragSource.kind === "pool") {
      const p = dragSource.player;
      const existingIdx = xi.findIndex((x) => x?.name === p.name);
      if (existingIdx !== -1) {
        // Move already-selected player to target slot (swap)
        setXi((prev) => {
          const next = [...prev];
          const temp = next[targetIdx];
          next[targetIdx] = next[existingIdx];
          next[existingIdx] = temp;
          return next;
        });
      } else {
        const currentTarget = xi[targetIdx];
        const nextOs =
          overseasCount - (currentTarget?.is_overseas ? 1 : 0) + (p.is_overseas ? 1 : 0);
        if (nextOs > 4) {
          alert("Max 4 overseas players allowed in the Playing XI.");
          return;
        }
        setXi((prev) => {
          const next = [...prev];
          next[targetIdx] = p;
          return next;
        });
        if (impact?.name === p.name) setImpact(null);
      }
    } else if (dragSource.kind === "slot") {
      const fromIdx = dragSource.index;
      if (fromIdx === targetIdx) return;
      setXi((prev) => {
        const next = [...prev];
        const temp = next[targetIdx];
        next[targetIdx] = next[fromIdx];
        next[fromIdx] = temp;
        return next;
      });
    } else if (dragSource.kind === "impact" && impact) {
      const currentTarget = xi[targetIdx];
      const nextOs =
        overseasCount - (currentTarget?.is_overseas ? 1 : 0) + (impact.is_overseas ? 1 : 0);
      if (nextOs > 4) {
        alert("Max 4 overseas players allowed in the Playing XI.");
        return;
      }
      setXi((prev) => {
        const next = [...prev];
        next[targetIdx] = impact;
        return next;
      });
      setImpact(currentTarget);
    }

    setDragSource(null);
    setHoverTarget(null);
  };

  const placeIntoImpact = () => {
    if (!dragSource) return;

    if (dragSource.kind === "pool") {
      const p = dragSource.player;
      const existingIdx = xi.findIndex((x) => x?.name === p.name);
      if (existingIdx !== -1) {
        const prevImpact = impact;
        setImpact(p);
        setXi((prev) => {
          const next = [...prev];
          next[existingIdx] = prevImpact;
          return next;
        });
      } else {
        setImpact(p);
      }
    } else if (dragSource.kind === "slot") {
      const fromIdx = dragSource.index;
      const player = xi[fromIdx];
      if (!player) return;
      const prevImpact = impact;
      setImpact(player);
      setXi((prev) => {
        const next = [...prev];
        next[fromIdx] = prevImpact;
        return next;
      });
    }

    setDragSource(null);
    setHoverTarget(null);
  };

  const moveSlot = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= 11) return;
    setXi((prev) => {
      const next = [...prev];
      const temp = next[target];
      next[target] = next[idx];
      next[idx] = temp;
      return next;
    });
  };

  const shareUrl = `${SITE_URL}/ipl/playing-xi?team=${teamCode}`;
  const shareText = useMemo(() => {
    const lineList = xi
      .map((p, i) => (p ? `${i + 1}. ${p.name}${p.is_overseas ? " ✈️" : ""}` : null))
      .filter(Boolean)
      .join("\n");
    const impactLine = impact ? `\nImpact: ${impact.name}${impact.is_overseas ? " ✈️" : ""}` : "";
    const squadBlock = lineList ? `\n\n${teamCode} Probable XI:\n${lineList}${impactLine}\n` : "\n";
    return `I created my probable 11 using CriHub 11 Builder!${squadBlock}\nCreate your 11 from below URL:\n${shareUrl}`;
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
          text: "I created my probable 11 using CriHub 11 Builder! Create your 11 from below URL:",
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#F04438]">
            Drag &amp; Drop Squad Builder
          </span>
          <h1 className="text-3xl font-extrabold font-heading text-[#111827] mt-1 flex items-center gap-2">
            <Users className="w-7 h-7 text-[#F04438]" />
            IPL Playing XI Builder &amp; Points Table
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Drag players into any slot (1–11 or Impact), drag rows to reorder batting order, or use ↑/↓ arrows.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {filledCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setXi(EMPTY_XI());
                setImpact(null);
              }}
              className="px-4 py-3 bg-white border border-[#E2E8F0] hover:border-[#F04438] text-[#64748B] hover:text-[#111827] font-bold text-xs uppercase rounded-lg transition-colors"
            >
              Clear XI
            </button>
          )}
          <button
            onClick={() => downloadXiPoster(activeTeam.name, activeTeam.code, xi, impact)}
            disabled={filledCount === 0}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#111827] hover:bg-[#F04438] text-white font-bold text-xs uppercase rounded-lg disabled:opacity-40 transition-colors"
          >
            <Download className="w-4 h-4" /> Download XI Poster
          </button>
        </div>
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
        {/* LEFT: Drag-and-Drop Reorderable XI */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#111827] inline-flex items-center gap-2">
              <TeamBadge code={activeTeam.code} size="xs" />
              <span>{activeTeam.code} Playing XI ({filledCount}/11)</span>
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
            {xi.map((p, idx) => {
              const isOver = hoverTarget === idx;
              return (
                <div
                  key={idx}
                  draggable={Boolean(p)}
                  onDragStart={() => p && setDragSource({ kind: "slot", index: idx })}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (hoverTarget !== idx) setHoverTarget(idx);
                  }}
                  onDragLeave={() => {
                    if (hoverTarget === idx) setHoverTarget(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    placeIntoSlot(idx);
                  }}
                  onDragEnd={() => {
                    setDragSource(null);
                    setHoverTarget(null);
                  }}
                  className={`px-3 py-2.5 rounded-lg border flex items-center justify-between gap-2 text-xs transition-all ${
                    isOver
                      ? "border-[#F04438] bg-[#FEE4E2]/25 ring-2 ring-[#F04438]/40 scale-[1.01]"
                      : p
                        ? "bg-[#F8FAFC] border-[#E2E8F0] cursor-grab active:cursor-grabbing"
                        : "bg-[#F8FAFC]/60 border-dashed border-[#CBD5E1]"
                  }`}
                >
                  {p ? (
                    <>
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                        <span className="text-[#F04438] font-extrabold tabular-nums w-5 shrink-0">
                          {idx + 1}.
                        </span>
                        <div className="min-w-0 truncate">
                          <span className="font-bold text-[#111827]">
                            {p.name}
                            {p.is_overseas ? " ✈️" : ""}
                          </span>{" "}
                          <span className="text-[#64748B]">
                            ({p.role})
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveSlot(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 text-[#64748B] hover:text-[#111827] disabled:opacity-25"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSlot(idx, 1)}
                          disabled={idx === 10}
                          className="p-1 text-[#64748B] hover:text-[#111827] disabled:opacity-25"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setXi((prev) => {
                              const next = [...prev];
                              next[idx] = null;
                              return next;
                            })
                          }
                          className="p-1 text-[#64748B] hover:text-[#F04438]"
                          title="Remove"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <span className="text-[#94A3B8] py-0.5">
                      <span className="font-bold mr-2 tabular-nums">{idx + 1}.</span>
                      Drop player here or click from squad
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Impact Player Drop Slot */}
          <div
            draggable={Boolean(impact)}
            onDragStart={() => impact && setDragSource({ kind: "impact" })}
            onDragOver={(e) => {
              e.preventDefault();
              setHoverTarget("impact");
            }}
            onDragLeave={() => {
              if (hoverTarget === "impact") setHoverTarget(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              placeIntoImpact();
            }}
            onDragEnd={() => {
              setDragSource(null);
              setHoverTarget(null);
            }}
            className={`p-3.5 rounded-lg border flex items-center justify-between text-xs transition-all ${
              hoverTarget === "impact"
                ? "bg-[#FFF7ED] border-[#FF8A24] ring-2 ring-[#FF8A24]/40"
                : "bg-[#FFF7ED] border-[#FED7AA]"
            } ${impact ? "cursor-grab active:cursor-grabbing" : ""}`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {impact && <GripVertical className="w-3.5 h-3.5 text-[#C2410C] shrink-0" />}
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase text-[#C2410C] block">
                  Impact Player (12th)
                </span>
                <span className="font-bold text-[#111827] truncate block">
                  {impact ? `${impact.name}${impact.is_overseas ? " ✈️" : ""} (${impact.role})` : "Drop 12th player here"}
                </span>
              </div>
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
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#159B68] hover:bg-[#117A52] text-white text-xs font-bold transition-colors"
              >
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#111827] hover:bg-black text-white text-xs font-bold transition-colors"
              >
                Post on X
              </a>
              <button
                type="button"
                onClick={handleInstagramShare}
                disabled={filledCount === 0}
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

        {/* RIGHT: Draggable Team Squad Pool */}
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

          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${showAllPool ? "all IPL" : activeTeam.code} players...`}
              className="w-full bg-[#F5F6F8] border border-[#E2E8F0] rounded-lg pl-9 pr-3 py-2 text-xs text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#F04438]"
            />
          </div>

          <div className="space-y-5 max-h-[620px] overflow-y-auto pr-1">
            {groupedPool.map((group) => (
              <div key={group.key} className="space-y-2">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-1.5 sticky top-0 bg-white z-10">
                  <span className={`text-[11px] font-extrabold uppercase tracking-wider ${group.accent}`}>
                    {group.label}
                  </span>
                  <span className="text-[11px] font-bold text-[#64748B] tabular-nums">
                    {group.players.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {group.players.map((p) => {
                    const selected = isInLineup(p.name);
                    const countryLabel = p.country === "Overseas" ? "OS" : p.country;
                    return (
                      <button
                        key={`${p.name}-${p.team ?? "pool"}`}
                        type="button"
                        draggable
                        onDragStart={() => setDragSource({ kind: "pool", player: p })}
                        onDragEnd={() => {
                          setDragSource(null);
                          setHoverTarget(null);
                        }}
                        onClick={() => addPlayer(p)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-grab active:cursor-grabbing ${
                          selected
                            ? "bg-[#ECFDF5] border-[#A7F3D0] opacity-70"
                            : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#F04438]"
                        }`}
                      >
                        <GripVertical className="w-4 h-4 text-[#64748B] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-bold text-[#111827] truncate">{p.name}</span>
                            <span className="text-[10px] font-bold text-[#159B68] shrink-0">OVR {p.rating}</span>
                          </div>
                          <div className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                            {countryLabel} • {p.ipl_matches}M
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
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

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Gavel,
  Hand,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import type {
  AuctionBidLog,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";
import { formatCr, getNextBidAmount, sortSetNames } from "@/lib/auctionRules";
import {
  bringPlayerToHammerAction,
  finalizeSoldAction,
  finalizeUnsoldAction,
  placeVerbalBidAction,
  setHammerStageAction,
  undoLastHammerAction,
} from "@/app/admin/auctions/actions";

interface Props {
  initialAuction: LiveAuction;
  initialPlayers: LiveAuctionPlayer[];
  initialTeams: LiveAuctionTeam[];
  initialLogs: AuctionBidLog[];
  initialSet?: string;
}

export function AuctioneerLiveConsole({
  initialAuction,
  initialPlayers,
  initialTeams,
  initialLogs,
  initialSet,
}: Props) {
  const [auction, setAuction] = useState<LiveAuction>(initialAuction);
  const [players, setPlayers] = useState<LiveAuctionPlayer[]>(initialPlayers);
  const [teams, setTeams] = useState<LiveAuctionTeam[]>(initialTeams);
  const [logs, setLogs] = useState<AuctionBidLog[]>(initialLogs);
  const [customBid, setCustomBid] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const sets = useMemo(() => {
    const unique = Array.from(new Set(players.map((p) => p.set_name).filter(Boolean)));
    return sortSetNames(unique);
  }, [players]);

  const [selectedSet, setSelectedSet] = useState<string>(
    initialSet || initialAuction.current_set || sets[0] || ""
  );

  const activePlayer = useMemo(
    () => players.find((p) => p.id === auction.current_player_id) || null,
    [players, auction.current_player_id]
  );

  const playersInSet = useMemo(
    () => players.filter((p) => p.set_name === selectedSet),
    [players, selectedSet]
  );

  const upcomingInSet = useMemo(
    () => playersInSet.filter((p) => p.status === "upcoming"),
    [playersInSet]
  );

  const nextBidSuggestion = useMemo(() => {
    if (!activePlayer) return 0;
    return getNextBidAmount(Number(activePlayer.base_price_cr), Number(auction.current_bid_cr));
  }, [activePlayer, auction.current_bid_cr]);

  const playSound = (src: string) => {
    if (muted) return;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(src);
      audio.volume = 0.65;
      audioRef.current = audio;
      audio.play().catch(() => {});
    } catch {
      // Ignore browser autoplay restrictions
    }
  };

  // Live Supabase Realtime sync
  useEffect(() => {
    const channel = supabase
      .channel(`auction-admin-${auction.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "auctions", filter: `id=eq.${auction.id}` },
        (payload) => setAuction(payload.new as LiveAuction)
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "auction_players", filter: `auction_id=eq.${auction.id}` },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            const updated = payload.new as LiveAuctionPlayer;
            setPlayers((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          } else if (payload.eventType === "INSERT") {
            setPlayers((prev) => [...prev, payload.new as LiveAuctionPlayer]);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "auction_teams", filter: `auction_id=eq.${auction.id}` },
        (payload) => {
          const updated = payload.new as LiveAuctionTeam;
          setTeams((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "auction_bids_log", filter: `auction_id=eq.${auction.id}` },
        (payload) => {
          setLogs((prev) => [payload.new as AuctionBidLog, ...prev].slice(0, 35));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [auction.id]);

  const runAction = async (fn: () => Promise<{ error?: string }>, onSuccess?: () => void) => {
    setBusy(true);
    setError(null);
    const res = await fn();
    setBusy(false);
    if (res.error) setError(res.error);
    else onSuccess?.();
  };

  const handleBringToHammer = (playerId: string) =>
    runAction(() => bringPlayerToHammerAction(auction.id, playerId));

  const handleNextInSet = () => {
    const next = upcomingInSet[0];
    if (!next) {
      setError(`No upcoming players left in ${selectedSet}. Pick another set!`);
      return;
    }
    handleBringToHammer(next.id);
  };

  const handleTeamBid = (teamCode: string, explicitAmount?: number) => {
    const amount = explicitAmount ?? nextBidSuggestion;
    if (!amount || amount <= 0) return;
    runAction(() => placeVerbalBidAction(auction.id, teamCode, amount), () => {
      setCustomBid("");
    });
  };

  const handleStage = (stage: "bidding" | "going-once" | "going-twice") =>
    runAction(() => setHammerStageAction(auction.id, stage));

  const handleSold = () => {
    const winner = auction.current_bidder_team;
    runAction(() => finalizeSoldAction(auction.id), () => {
      if (winner) playSound(`/audio/${winner}.mp3`);
      else playSound("/audio/sold-celebration.mp3");
    });
  };

  const handleUnsold = () =>
    runAction(() => finalizeUnsoldAction(auction.id), () => {
      playSound("/audio/unsold1.mpeg");
    });

  const handleUndo = () => runAction(() => undoLastHammerAction(auction.id));

  const paddlePings = logs.filter((l) => l.action === "paddle-ping").slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/admin/auctions/${auction.id}`}
            className="inline-flex items-center gap-1 text-xs text-[#A3A8B3] hover:text-white mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Setup Hub
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E53935] animate-pulse" />
            <span>Live Auctioneer Console — {auction.title}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted((m) => !m)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#20242C] border border-[#303640] text-xs font-bold rounded text-[#A3A8B3] hover:text-white"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? "Muted" : "Sound On"}
          </button>
          <Link
            href={`/auction/${auction.slug}/summary`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/15 border border-amber-500/40 text-[#F59E0B] hover:bg-amber-500/25 text-xs font-bold rounded"
          >
            AI Scout
          </Link>
          <Link
            href={`/auction/${auction.slug}/live`}
            target="_blank"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#191D25] border border-[#303640] text-white hover:border-[#E53935] text-xs font-bold rounded"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Live Broadcast Screen
          </Link>
        </div>
      </div>

      {/* Live Paddle Pings Banner */}
      {paddlePings.length > 0 && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 font-bold text-[#F59E0B] uppercase">
            <Hand className="w-4 h-4" /> Live Paddle Pings:
          </span>
          {paddlePings.map((ping) => (
            <button
              key={ping.id}
              onClick={() => ping.team_code && handleTeamBid(ping.team_code)}
              className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 text-white font-bold transition-colors"
              title="Click to accept this team's bid"
            >
              ✋ {ping.team_code} {ping.message ? `— ${ping.message}` : ""}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs font-bold">
          {error}
        </div>
      )}

      {/* Set Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {sets.map((s) => {
          const left = players.filter((p) => p.set_name === s && p.status === "upcoming").length;
          return (
            <button
              key={s}
              onClick={() => setSelectedSet(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
                selectedSet === s
                  ? "bg-[#E53935] border-[#E53935] text-white"
                  : "bg-[#20242C] border-[#303640] text-[#A3A8B3] hover:text-white"
              }`}
            >
              {s} <span className="opacity-75">({left})</span>
            </button>
          );
        })}
      </div>

      {/* Main 3-Column Live Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* LEFT: Set Player Queue (3 cols) */}
        <div className="xl:col-span-3 bg-[#20242C] border border-[#303640] rounded-xl flex flex-col max-h-[680px]">
          <div className="p-3.5 border-b border-[#303640] flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wide">
              {selectedSet || "Queue"} ({upcomingInSet.length} left)
            </span>
            <button
              onClick={handleNextInSet}
              disabled={busy || upcomingInSet.length === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#E53935] hover:bg-[#C62828] text-white rounded text-[11px] font-bold disabled:opacity-40"
            >
              <SkipForward className="w-3 h-3" /> Next
            </button>
          </div>

          <div className="overflow-y-auto divide-y divide-[#303640] flex-1">
            {playersInSet.map((p) => (
              <div
                key={p.id}
                className={`p-3 flex items-center justify-between gap-2 text-xs ${
                  p.id === auction.current_player_id ? "bg-[#E53935]/15" : "hover:bg-[#191D25]"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{p.name}</div>
                  <div className="text-[11px] text-[#A3A8B3]">
                    {p.role} • {p.country} • ₹{Number(p.base_price_cr).toFixed(2)} Cr
                  </div>
                </div>
                {p.status === "sold" ? (
                  <span className="text-[10px] font-bold text-emerald-400 shrink-0">
                    {p.sold_to_team} ₹{Number(p.sold_price_cr).toFixed(1)}
                  </span>
                ) : p.status === "unsold" ? (
                  <span className="text-[10px] font-bold text-rose-400 shrink-0">UNSOLD</span>
                ) : (
                  <button
                    onClick={() => handleBringToHammer(p.id)}
                    disabled={busy}
                    className="px-2 py-1 rounded bg-[#111318] border border-[#303640] hover:border-[#E53935] text-white text-[10px] font-bold shrink-0"
                  >
                    Hammer
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CENTER: Active Player + Team Paddles + Hammer (6 cols) */}
        <div className="xl:col-span-6 space-y-4">
          {/* Active Player Card */}
          <div className="p-5 rounded-xl bg-[#20242C] border border-[#303640]">
            {!activePlayer ? (
              <div className="py-12 text-center space-y-3">
                <Gavel className="w-10 h-10 text-[#A3A8B3] mx-auto" />
                <p className="text-sm font-bold text-white">No player under the hammer yet</p>
                <button
                  onClick={handleNextInSet}
                  disabled={upcomingInSet.length === 0}
                  className="px-5 py-2.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold rounded disabled:opacity-40"
                >
                  Bring First Player in {selectedSet}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-24 rounded-xl bg-[#111318] border border-[#303640] overflow-hidden shrink-0 flex items-center justify-center">
                    {activePlayer.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activePlayer.image}
                        alt={activePlayer.name}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="text-2xl font-black text-[#A3A8B3]">
                        {activePlayer.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#111318] text-[#F59E0B] border border-[#303640]">
                        {activePlayer.set_name}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#111318] text-[#A3A8B3]">
                        {activePlayer.role} • {activePlayer.country}
                        {activePlayer.is_overseas ? " (Overseas)" : ""}
                      </span>
                      {activePlayer.rating && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300">
                          Rating {activePlayer.rating}
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl font-extrabold font-heading text-white truncate">
                      {activePlayer.name}
                    </h2>
                    <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                      <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                        <div className="text-[10px] text-[#A3A8B3] uppercase">Matches</div>
                        <div className="text-sm font-black text-white">{activePlayer.ipl_matches}</div>
                      </div>
                      <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                        <div className="text-[10px] text-[#A3A8B3] uppercase">Runs</div>
                        <div className="text-sm font-black text-white">{activePlayer.ipl_runs}</div>
                      </div>
                      <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                        <div className="text-[10px] text-[#A3A8B3] uppercase">Wickets</div>
                        <div className="text-sm font-black text-white">{activePlayer.ipl_wickets}</div>
                      </div>
                      <div className="p-2 rounded bg-[#111318] border border-[#303640]">
                        <div className="text-[10px] text-[#A3A8B3] uppercase">
                          {activePlayer.ipl_sr ? "SR / Econ" : "Base"}
                        </div>
                        <div className="text-sm font-black text-[#F59E0B]">
                          {activePlayer.ipl_sr ?? activePlayer.ipl_econ ?? `₹${activePlayer.base_price_cr}`}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Bid Status Bar */}
                <div className="p-4 rounded-xl bg-[#111318] border border-[#303640] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-[10px] text-[#A3A8B3] uppercase font-bold">Current Bid</div>
                    <div className="text-3xl font-black font-mono text-[#F59E0B]">
                      {auction.current_bid_cr > 0
                        ? formatCr(auction.current_bid_cr)
                        : `${formatCr(activePlayer.base_price_cr)} (Base)`}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-[#A3A8B3] uppercase font-bold">Highest Bidder</div>
                    <div className="text-2xl font-black text-white">
                      {auction.current_bidder_team || "—"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#A3A8B3] uppercase font-bold">Hammer Status</div>
                    <div
                      className={`text-sm font-black uppercase px-3 py-1 rounded mt-0.5 inline-block ${
                        auction.hammer_status === "sold"
                          ? "bg-emerald-500 text-black"
                          : auction.hammer_status === "unsold"
                            ? "bg-rose-500 text-white"
                            : auction.hammer_status === "going-twice"
                              ? "bg-orange-500 text-black animate-pulse"
                              : auction.hammer_status === "going-once"
                                ? "bg-amber-400 text-black"
                                : "bg-sky-500/20 text-sky-300"
                      }`}
                    >
                      {auction.hammer_status}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 10-Team Verbal Bid Paddle Grid */}
          <div className="p-4 rounded-xl bg-[#20242C] border border-[#303640] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-white uppercase">
                Click Team to Raise Bid → Next Auto Bid:{" "}
                <span className="text-[#F59E0B] font-mono">{formatCr(nextBidSuggestion)}</span>
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.25"
                  value={customBid}
                  onChange={(e) => setCustomBid(e.target.value)}
                  placeholder="Jump bid (Cr)"
                  className="w-28 bg-[#111318] border border-[#303640] rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#E53935]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {teams.map((t) => {
                const isLeading = auction.current_bidder_team === t.team_code;
                const bidValue = customBid ? Number(customBid) : nextBidSuggestion;
                return (
                  <button
                    key={t.id}
                    disabled={busy || !activePlayer || auction.hammer_status === "sold" || auction.hammer_status === "unsold"}
                    onClick={() => handleTeamBid(t.team_code, Number.isFinite(bidValue) && bidValue > 0 ? bidValue : undefined)}
                    className={`p-2.5 rounded-lg border text-left transition-all disabled:opacity-40 ${
                      isLeading
                        ? "bg-emerald-500/20 border-emerald-400 ring-1 ring-emerald-400"
                        : "bg-[#111318] border-[#303640] hover:border-[#E53935]"
                    }`}
                  >
                    <div className="font-black text-white text-sm flex items-center justify-between">
                      <span>{t.logo} {t.team_code}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#F59E0B] font-bold">
                      ₹{Number(t.purse_remaining_cr).toFixed(2)} Cr
                    </div>
                    <div className="text-[10px] text-[#A3A8B3]">
                      {t.squad_count}/{auction.max_squad_size} • {t.overseas_count}/{auction.max_overseas} OS
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Big Hammer Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <button
              onClick={() => handleStage("going-once")}
              disabled={busy || !activePlayer}
              className="py-3 px-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-black text-xs uppercase disabled:opacity-40"
            >
              Going Once
            </button>
            <button
              onClick={() => handleStage("going-twice")}
              disabled={busy || !activePlayer}
              className="py-3 px-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-black font-black text-xs uppercase disabled:opacity-40"
            >
              Going Twice
            </button>
            <button
              onClick={handleSold}
              disabled={busy || !activePlayer || !auction.current_bidder_team}
              className="py-3 px-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black font-black text-xs uppercase flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <Gavel className="w-4 h-4" /> SOLD!
            </button>
            <button
              onClick={handleUnsold}
              disabled={busy || !activePlayer}
              className="py-3 px-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <XCircle className="w-4 h-4" /> UNSOLD
            </button>
            <button
              onClick={handleUndo}
              disabled={busy || !activePlayer}
              className="py-3 px-2 rounded-lg bg-[#191D25] border border-[#303640] hover:border-white text-white font-bold text-xs uppercase flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Undo
            </button>
          </div>
        </div>

        {/* RIGHT: Live Bid Log (3 cols) */}
        <div className="xl:col-span-3 bg-[#20242C] border border-[#303640] rounded-xl flex flex-col max-h-[680px]">
          <div className="p-3.5 border-b border-[#303640] text-xs font-bold text-white uppercase tracking-wide">
            Live Wire & Activity Log
          </div>
          <div className="overflow-y-auto divide-y divide-[#303640] flex-1 p-2 space-y-1">
            {logs.map((log) => (
              <div
                key={log.id}
                className={`p-2.5 rounded text-xs ${
                  log.action === "sold"
                    ? "bg-emerald-500/15 text-emerald-300 font-bold"
                    : log.action === "unsold"
                      ? "bg-rose-500/15 text-rose-300 font-bold"
                      : log.action === "paddle-ping"
                        ? "bg-amber-500/15 text-amber-200 font-bold"
                        : "text-[#A3A8B3]"
                }`}
              >
                {log.message || `${log.action} ${log.team_code ?? ""}`}
              </div>
            ))}
            {logs.length === 0 && (
              <p className="p-4 text-center text-xs text-[#A3A8B3]">No activity yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

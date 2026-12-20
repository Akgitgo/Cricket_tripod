"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Gavel, Trophy, Users, Volume2, VolumeX } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type {
  AuctionBidLog,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";
import { formatCr } from "@/lib/auctionRules";

interface Props {
  initialAuction: LiveAuction;
  initialPlayers: LiveAuctionPlayer[];
  initialTeams: LiveAuctionTeam[];
  initialLogs: AuctionBidLog[];
}

export function LiveBroadcastBoard({
  initialAuction,
  initialPlayers,
  initialTeams,
  initialLogs,
}: Props) {
  const [auction, setAuction] = useState<LiveAuction>(initialAuction);
  const [players, setPlayers] = useState<LiveAuctionPlayer[]>(initialPlayers);
  const [teams, setTeams] = useState<LiveAuctionTeam[]>(initialTeams);
  const [logs, setLogs] = useState<AuctionBidLog[]>(initialLogs);
  const [muted, setMuted] = useState(true);
  const lastStatusRef = useRef<string>(initialAuction.hammer_status);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activePlayer = useMemo(
    () => players.find((p) => p.id === auction.current_player_id) || null,
    [players, auction.current_player_id]
  );

  const leadingTeam = useMemo(
    () => teams.find((t) => t.team_code === auction.current_bidder_team) || null,
    [teams, auction.current_bidder_team]
  );

  const recentSales = useMemo(
    () =>
      players
        .filter((p) => p.status === "sold")
        .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""))
        .slice(0, 6),
    [players]
  );

  useEffect(() => {
    const channel = supabase
      .channel(`auction-live-${auction.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "auctions", filter: `id=eq.${auction.id}` },
        (payload) => {
          const next = payload.new as LiveAuction;
          setAuction(next);
          if (!muted && next.hammer_status !== lastStatusRef.current) {
            if (next.hammer_status === "sold" && next.current_bidder_team) {
              try {
                audioRef.current?.pause();
                const audio = new Audio(`/audio/${next.current_bidder_team}.mp3`);
                audio.volume = 0.65;
                audioRef.current = audio;
                audio.play().catch(() => {});
              } catch {}
            } else if (next.hammer_status === "unsold") {
              try {
                audioRef.current?.pause();
                const audio = new Audio("/audio/unsold1.mpeg");
                audio.volume = 0.65;
                audioRef.current = audio;
                audio.play().catch(() => {});
              } catch {}
            }
          }
          lastStatusRef.current = next.hammer_status;
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "auction_players", filter: `auction_id=eq.${auction.id}` },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            const updated = payload.new as LiveAuctionPlayer;
            setPlayers((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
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
          setLogs((prev) => [payload.new as AuctionBidLog, ...prev].slice(0, 20));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [auction.id, muted]);

  return (
    <div className="min-h-screen bg-[#0B0D12] text-white py-6 px-4 sm:px-6 lg:px-10 space-y-6">
      {/* Header Bar */}
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 border-b border-[#252A34] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest bg-[#E53935]/15 text-[#E53935] border border-[#E53935]/30 px-2.5 py-0.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#E53935] animate-pulse" />
              Live Auction
            </span>
            <span className="text-xs text-[#A3A8B3]">Season {auction.season}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading mt-1">{auction.title}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted((m) => !m)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#1A1E26] border border-[#303640] rounded-lg text-xs font-bold text-[#A3A8B3] hover:text-white"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? "Unmute Audio" : "Audio Live"}
          </button>
          <Link
            href={`/auction/${auction.slug}/summary`}
            className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/15 border border-amber-500/40 text-[#F59E0B] hover:bg-amber-500/25 rounded-lg text-xs font-bold"
          >
            <Trophy className="w-4 h-4" /> AI Scout & Posters
          </Link>
          <Link
            href={`/auction/${auction.slug}/desk`}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#E53935] hover:bg-[#C62828] rounded-lg text-xs font-bold text-white"
          >
            <Users className="w-4 h-4" /> Join / Team Desk
          </Link>
        </div>
      </div>

      {/* Main Stage */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 relative rounded-2xl bg-gradient-to-br from-[#191E28] via-[#12161E] to-[#0E1117] border border-[#303640] overflow-hidden p-6 sm:p-8">
          {/* Dramatic Hammer Stamp Overlay */}
          {(auction.hammer_status === "sold" || auction.hammer_status === "unsold") && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 z-20">
              <div
                className={`px-10 py-5 rounded-2xl border-4 -rotate-6 text-center shadow-2xl ${
                  auction.hammer_status === "sold"
                    ? "border-emerald-400 bg-emerald-950/90 text-emerald-300"
                    : "border-rose-500 bg-rose-950/90 text-rose-300"
                }`}
              >
                <div className="text-5xl sm:text-6xl font-black tracking-widest uppercase">
                  {auction.hammer_status === "sold" ? "SOLD!" : "UNSOLD"}
                </div>
                {auction.hammer_status === "sold" && (
                  <div className="text-xl sm:text-2xl font-bold text-white mt-2">
                    {leadingTeam?.logo} {auction.current_bidder_team} • {formatCr(auction.current_bid_cr)}
                  </div>
                )}
              </div>
            </div>
          )}

          {!activePlayer ? (
            <div className="py-24 text-center space-y-3">
              <Gavel className="w-14 h-14 text-[#A3A8B3] mx-auto" />
              <h2 className="text-2xl font-extrabold text-white">Waiting for the Next Player</h2>
              <p className="text-sm text-[#A3A8B3]">
                The auctioneer will bring the next lot under the hammer shortly.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {/* Player Image */}
                <div className="w-40 h-44 sm:w-48 sm:h-52 rounded-2xl bg-[#0B0D12] border-2 border-[#303640] overflow-hidden shrink-0 flex items-center justify-center shadow-xl">
                  {activePlayer.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activePlayer.image}
                      alt={activePlayer.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="text-4xl font-black text-[#A3A8B3]">
                      {activePlayer.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Name, Set & Stats */}
                <div className="flex-1 text-center sm:text-left space-y-3">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
                      {activePlayer.set_name}
                    </span>
                    <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-white/10 text-white">
                      {activePlayer.role}
                    </span>
                    <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-sky-500/15 text-sky-300">
                      {activePlayer.country}{activePlayer.is_overseas ? " • Overseas" : ""}
                    </span>
                    {activePlayer.rating && (
                      <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300">
                        OVR {activePlayer.rating}
                      </span>
                    )}
                  </div>

                  <h2 className="text-3xl sm:text-5xl font-black font-heading text-white leading-tight">
                    {activePlayer.name}
                  </h2>

                  {activePlayer.traits?.length > 0 && (
                    <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                      {activePlayer.traits.map((trait) => (
                        <span
                          key={trait}
                          className="text-[11px] px-2.5 py-0.5 rounded bg-[#0B0D12] border border-[#303640] text-[#A3A8B3]"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* IPL Career Stats Grid */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
                    <StatBox label="Matches" value={activePlayer.ipl_matches} />
                    <StatBox label="Runs" value={activePlayer.ipl_runs} />
                    <StatBox label="Wickets" value={activePlayer.ipl_wickets} />
                    <StatBox label="Avg" value={activePlayer.ipl_avg ?? "—"} />
                    <StatBox label="SR" value={activePlayer.ipl_sr ?? "—"} />
                    <StatBox label="Econ / HS" value={activePlayer.ipl_econ ?? activePlayer.ipl_hs ?? "—"} />
                  </div>
                </div>
              </div>

              {/* Live Bid Ticker */}
              <div className="rounded-2xl bg-[#0B0D12] border border-[#303640] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <div className="text-xs font-bold uppercase text-[#A3A8B3]">
                    {auction.current_bid_cr > 0 ? "Current Bid" : "Base Price"}
                  </div>
                  <div className="text-4xl sm:text-5xl font-black font-mono text-[#F59E0B]">
                    {auction.current_bid_cr > 0
                      ? formatCr(auction.current_bid_cr)
                      : formatCr(activePlayer.base_price_cr)}
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-xs font-bold uppercase text-[#A3A8B3]">Highest Bidder</div>
                  <div className="text-3xl sm:text-4xl font-black text-white mt-0.5">
                    {leadingTeam ? `${leadingTeam.logo} ${leadingTeam.team_code}` : "Opening Bid"}
                  </div>
                </div>

                <div className="text-center sm:text-right">
                  {auction.hammer_status === "going-once" && (
                    <span className="inline-block px-4 py-2 rounded-xl bg-amber-400 text-black font-black text-sm uppercase animate-pulse">
                      Going Once!
                    </span>
                  )}
                  {auction.hammer_status === "going-twice" && (
                    <span className="inline-block px-4 py-2 rounded-xl bg-orange-500 text-black font-black text-sm uppercase animate-bounce">
                      Going Twice!
                    </span>
                  )}
                  {auction.hammer_status === "bidding" && (
                    <span className="inline-block px-4 py-2 rounded-xl bg-[#E53935]/20 text-[#E53935] border border-[#E53935]/40 font-black text-sm uppercase">
                      Bidding Live
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: Recent Sales & Feed */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-[#161A22] border border-[#303640] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#303640] flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">Recent Sold</span>
            </div>
            <div className="divide-y divide-[#252A34]">
              {recentSales.map((p) => (
                <div key={p.id} className="px-4 py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[11px] text-[#A3A8B3]">{p.role}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-emerald-400">{p.sold_to_team}</div>
                    <div className="font-mono text-[#F59E0B]">{formatCr(p.sold_price_cr)}</div>
                  </div>
                </div>
              ))}
              {recentSales.length === 0 && (
                <p className="p-6 text-center text-xs text-[#A3A8B3]">No players sold yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-[#161A22] border border-[#303640] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#303640] text-xs font-bold uppercase tracking-wider text-white">
              Live Hammer Feed
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-[#252A34] p-2 space-y-1">
              {logs.slice(0, 10).map((l) => (
                <div key={l.id} className="px-2 py-1.5 text-xs text-[#A3A8B3]">
                  {l.message}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: 10-Team Live Purse Strip */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
        {teams.map((t) => {
          const isLeading = auction.current_bidder_team === t.team_code;
          return (
            <div
              key={t.id}
              className={`p-3 rounded-xl border text-center transition-all ${
                isLeading
                  ? "bg-emerald-500/20 border-emerald-400 scale-[1.03]"
                  : "bg-[#161A22] border-[#303640]"
              }`}
            >
              <div className="text-xs font-black text-white">
                {t.logo} {t.team_code}
              </div>
              <div className="text-xs font-mono font-bold text-[#F59E0B] mt-0.5">
                ₹{Number(t.purse_remaining_cr).toFixed(1)}
              </div>
              <div className="text-[10px] text-[#A3A8B3]">
                {t.squad_count}/{auction.max_squad_size}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-2.5 rounded-xl bg-[#0B0D12] border border-[#303640] text-center">
      <div className="text-[10px] font-bold uppercase text-[#A3A8B3]">{label}</div>
      <div className="text-sm sm:text-base font-black text-white mt-0.5">{value}</div>
    </div>
  );
}

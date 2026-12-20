"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { IPL_TEAMS, getTeamByCode } from "@/data/teams";
import { formatCurrencyINR } from "@/lib/utils";
import { Gavel, RotateCcw, CheckCircle, ShieldAlert, Users } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface BlockPlayer {
  id: string;
  name: string;
  role: string;
  base_price_cr: number;
  image: string;
  caps: number;
}

const AVAILABLE_BLOCK: BlockPlayer[] = [
  {
    id: "pl-1",
    name: "Devdutt Padikkal",
    role: "Top-Order Left-Handed Batsman",
    base_price_cr: 2.0,
    image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=600&auto=format&fit=crop",
    caps: 62,
  },
  {
    id: "pl-2",
    name: "Washington Sundar",
    role: "Spin-Bowling All-Rounder",
    base_price_cr: 2.0,
    image: "https://images.unsplash.com/photo-1589487391730-58f20eb2c308?q=80&w=600&auto=format&fit=crop",
    caps: 60,
  },
  {
    id: "pl-3",
    name: "T Natarajan",
    role: "Left-Arm Yorker Specialist",
    base_price_cr: 1.5,
    image: "https://images.unsplash.com/photo-1531415074868-036b107e775a?q=80&w=600&auto=format&fit=crop",
    caps: 48,
  },
];

export function AuctionBidRoom() {
  const { t } = useLanguage();
  const [selectedPlayerIndex, setSelectedPlayerIndex] = useState(0);
  const activePlayer = AVAILABLE_BLOCK[selectedPlayerIndex];

  const [userTeamCode, setUserTeamCode] = useState<string>("RCB");
  const [currentBid, setCurrentBid] = useState<number>(activePlayer.base_price_cr);
  const [highestBidder, setHighestBidder] = useState<string>("PBKS");
  const [hammerStatus, setHammerStatus] = useState<"bidding" | "going-once" | "going-twice" | "sold">("bidding");
  const [timer, setTimer] = useState<number>(15);
  const [userPurse, setUserPurse] = useState<number>(19.8);
  const [wonSquad, setWonSquad] = useState<{ player: string; price: number }[]>([]);
  const [logs, setLogs] = useState<string[]>([
    `Hammer Room opened for Lot #${selectedPlayerIndex + 1}: ${activePlayer.name} (Base: ₹${activePlayer.base_price_cr} Cr)`,
    `PBKS opened the bid at ₹${activePlayer.base_price_cr} Cr`,
  ]);

  const userTeam = getTeamByCode(userTeamCode);
  const rivalTeams = ["CSK", "MI", "PBKS", "DC", "GT", "KKR"].filter((c) => c !== userTeamCode);

  // Switch player on block
  const handleSelectPlayer = (idx: number) => {
    const pl = AVAILABLE_BLOCK[idx];
    setSelectedPlayerIndex(idx);
    setCurrentBid(pl.base_price_cr);
    setHighestBidder("PBKS");
    setHammerStatus("bidding");
    setTimer(15);
    setLogs([
      `Switched to Lot #${idx + 1}: ${pl.name} (Base: ₹${pl.base_price_cr} Cr)`,
      `PBKS opened the bid at ₹${pl.base_price_cr} Cr`,
    ]);
  };

  // Timer countdown
  useEffect(() => {
    if (hammerStatus === "sold") return;

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          if (hammerStatus === "bidding") {
            setHammerStatus("going-once");
            return 8;
          } else if (hammerStatus === "going-once") {
            setHammerStatus("going-twice");
            return 5;
          } else if (hammerStatus === "going-twice") {
            setHammerStatus("sold");
            setLogs((l) => [
              `🔨 SOLD! ${activePlayer.name} sold to ${highestBidder} for ${formatCurrencyINR(currentBid)}!`,
              ...l,
            ]);
            if (highestBidder === userTeamCode) {
              setWonSquad((sq) => [...sq, { player: activePlayer.name, price: currentBid }]);
              setUserPurse((p) => Number((p - currentBid).toFixed(2)));
            }
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [hammerStatus, highestBidder, currentBid, activePlayer, userTeamCode]);

  const handlePlaceBid = () => {
    if (hammerStatus === "sold") return;

    const nextBid = Number((currentBid + (currentBid >= 10 ? 0.5 : 0.25)).toFixed(2));
    if (nextBid > userPurse) {
      alert("Insufficient franchise purse remaining!");
      return;
    }

    setCurrentBid(nextBid);
    setHighestBidder(userTeamCode);
    setHammerStatus("bidding");
    setTimer(12);
    setLogs((l) => [
      `⚡ ${userTeam.name} raised the bid to ${formatCurrencyINR(nextBid)}!`,
      ...l,
    ]);

    // Simulated rival counter-bid after 2.5s
    if (Math.random() > 0.35 && nextBid < 14) {
      setTimeout(() => {
        const rival = rivalTeams[Math.floor(Math.random() * rivalTeams.length)];
        const rivalBid = Number((nextBid + (nextBid >= 10 ? 0.5 : 0.25)).toFixed(2));
        setCurrentBid(rivalBid);
        setHighestBidder(rival);
        setHammerStatus("bidding");
        setTimer(12);
        setLogs((l) => [
          `⚔️ ${rival} counter-bid with ${formatCurrencyINR(rivalBid)}!`,
          ...l,
        ]);
      }, 2500);
    }
  };

  const resetRoom = () => {
    setCurrentBid(activePlayer.base_price_cr);
    setHighestBidder("PBKS");
    setHammerStatus("bidding");
    setTimer(15);
    setLogs([`Auction reset for ${activePlayer.name} at ₹${activePlayer.base_price_cr} Cr base price.`]);
  };

  return (
    <div className="rounded-2xl bg-[#20242C] border border-[#303640] overflow-hidden">
      {/* Top Bar */}
      <div className="p-4 sm:p-6 bg-[#191D25] border-b border-[#303640] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#F59E0B] bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
            Interactive War Room Simulator
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-white mt-1">
            Virtual Hammer: {activePlayer.name}
          </h2>
        </div>

        {/* User Franchise Selector */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#A3A8B3] font-bold uppercase">Your Franchise:</span>
          <select
            value={userTeamCode}
            onChange={(e) => {
              setUserTeamCode(e.target.value);
              const team = getTeamByCode(e.target.value);
              setUserPurse(team.remaining_purse_cr);
            }}
            className="bg-[#111318] border border-[#303640] text-white text-xs font-bold px-3 py-1.5 rounded focus:outline-none focus:border-[#E53935]"
          >
            {IPL_TEAMS.map((t) => (
              <option key={t.id} value={t.code}>
                {t.logo} {t.name} (₹{t.remaining_purse_cr} Cr)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Select Player on Block */}
      <div className="px-6 py-3 bg-[#111318] border-b border-[#303640] flex items-center gap-3 overflow-x-auto">
        <span className="text-[11px] font-bold text-[#A3A8B3] uppercase shrink-0">Available on Block:</span>
        {AVAILABLE_BLOCK.map((pl, idx) => (
          <button
            key={pl.id}
            onClick={() => handleSelectPlayer(idx)}
            className={`px-3 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap ${
              selectedPlayerIndex === idx
                ? "bg-[#E53935] text-white"
                : "bg-[#20242C] text-[#A3A8B3] hover:text-white"
            }`}
          >
            Lot #{idx + 1}: {pl.name}
          </button>
        ))}
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Player Podium & Bidding Action */}
        <div className="lg:col-span-5 flex flex-col justify-between p-5 rounded-xl bg-[#191D25] border border-[#303640]">
          <div className="flex items-start gap-4">
            <div className="relative w-24 h-28 rounded-lg overflow-hidden bg-[#111318] shrink-0 border border-[#303640]">
              <Image
                src={activePlayer.image}
                alt={activePlayer.name}
                fill
                className="object-cover"
                sizes="100px"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-[#A3A8B3]">
                Lot #{selectedPlayerIndex + 1}
              </span>
              <h3 className="text-lg font-bold font-heading text-white mt-0.5">
                {activePlayer.name}
              </h3>
              <p className="text-xs text-[#A3A8B3]">{activePlayer.role}</p>
              <div className="mt-2 text-xs text-white space-y-0.5">
                <p>IPL Caps: <strong>{activePlayer.caps} Matches</strong></p>
                <p>Base Price: <strong className="text-[#F59E0B]">₹{activePlayer.base_price_cr} Cr</strong></p>
              </div>
            </div>
          </div>

          {/* Current Bid Status Box */}
          <div className="mt-6 p-4 rounded-xl bg-[#20242C] border border-[#303640]">
            <div className="flex items-center justify-between text-xs text-[#A3A8B3] mb-1">
              <span className="uppercase font-bold tracking-wider">Current High Bid</span>
              <span className="font-mono text-white">Timer: {timer}s</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-heading font-black text-3xl text-[#F59E0B] font-mono">
                {formatCurrencyINR(currentBid)}
              </span>
              <div className="flex items-center gap-1.5 bg-[#191D25] px-2.5 py-1 rounded border border-[#303640] text-xs font-bold text-white">
                <span>By:</span>
                <span className="text-[#E53935] font-black">{highestBidder}</span>
              </div>
            </div>

            {/* Hammer Status */}
            <div className="mt-3 flex items-center justify-center py-1.5 px-3 rounded text-xs font-bold uppercase tracking-wider bg-[#191D25] border border-[#303640]">
              {hammerStatus === "bidding" && (
                <span className="text-sky-400 flex items-center gap-1.5">
                  <Gavel className="w-3.5 h-3.5" /> Bidding Open...
                </span>
              )}
              {hammerStatus === "going-once" && (
                <span className="text-amber-400 animate-pulse">
                  Going Once for {formatCurrencyINR(currentBid)}...
                </span>
              )}
              {hammerStatus === "going-twice" && (
                <span className="text-rose-400 animate-pulse">
                  Going Twice at {formatCurrencyINR(currentBid)}!
                </span>
              )}
              {hammerStatus === "sold" && (
                <span className="text-emerald-400 font-black flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" /> SOLD to {highestBidder}!
                </span>
              )}
            </div>
          </div>

          {/* Bid Button Action */}
          <div className="mt-4 flex gap-3">
            <button
              onClick={handlePlaceBid}
              disabled={hammerStatus === "sold"}
              className="flex-1 bg-[#E53935] hover:bg-[#C62828] disabled:bg-[#303640] disabled:text-[#A3A8B3] text-white font-extrabold text-sm py-3 px-4 rounded transition-colors flex items-center justify-center gap-2"
            >
              <Gavel className="w-4 h-4" />
              <span>
                Bid {formatCurrencyINR(Number((currentBid + (currentBid >= 10 ? 0.5 : 0.25)).toFixed(2)))}
              </span>
            </button>
            <button
              onClick={resetRoom}
              className="p-3 bg-[#20242C] hover:bg-[#303640] text-[#A3A8B3] hover:text-white rounded transition-colors"
              title="Reset Simulator"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Live Room Logs & User Squad Won */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                Live War Room Logs
              </h4>
              <span className="text-xs text-[#A3A8B3]">
                Your Remaining Purse: <strong className="text-white font-mono">₹{userPurse.toFixed(2)} Cr</strong>
              </span>
            </div>

            <div className="h-64 overflow-y-auto p-4 rounded-xl bg-[#191D25] border border-[#303640] space-y-2 text-xs font-mono">
              {logs.map((log, index) => (
                <div
                  key={index}
                  className={`p-2 rounded ${
                    index === 0
                      ? "bg-[#20242C] text-white border-l-2 border-[#E53935]"
                      : "text-[#A3A8B3]"
                  }`}
                >
                  {log}
                </div>
              ))}
            </div>
          </div>

          {/* User Squad Won Bar */}
          <div className="mt-4 pt-4 border-t border-[#303640]">
            <span className="text-[11px] font-bold text-white uppercase tracking-wider block mb-2">
              Players Acquired by {userTeam.name} ({wonSquad.length}):
            </span>
            {wonSquad.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {wonSquad.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 text-xs bg-[#191D25] border border-emerald-500/40 text-emerald-400 px-3 py-1 rounded font-bold"
                  >
                    <span>{item.player}</span>
                    <span className="font-mono text-[#F59E0B]">({formatCurrencyINR(item.price)})</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#A3A8B3]">
                No players acquired yet. Place winning bids to build your squad!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Gavel, Hand, LogIn, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type {
  AuctionRegistration,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";
import { formatCr } from "@/lib/auctionRules";

interface Props {
  auction: LiveAuction;
  initialTeams: LiveAuctionTeam[];
  initialPlayers: LiveAuctionPlayer[];
  initialUser: { id: string; email: string } | null;
  initialRegistration: AuctionRegistration | null;
}

export function ParticipantDeskClient({
  auction: initialAuction,
  initialTeams,
  initialPlayers,
  initialUser,
  initialRegistration,
}: Props) {
  const [auction, setAuction] = useState(initialAuction);
  const [teams, setTeams] = useState(initialTeams);
  const [players, setPlayers] = useState(initialPlayers);
  const [user, setUser] = useState(initialUser);
  const [registration, setRegistration] = useState(initialRegistration);

  // Auth form (if signed out)
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Registration form
  const [displayName, setDisplayName] = useState("");
  const [requestedTeam, setRequestedTeam] = useState(initialTeams[0]?.team_code || "CSK");
  const [regError, setRegError] = useState<string | null>(null);
  const [regBusy, setRegBusy] = useState(false);

  // Paddle ping feedback
  const [pingSent, setPingSent] = useState(false);

  useEffect(() => {
    const channel = supabase
      .channel(`auction-desk-${auction.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "auctions", filter: `id=eq.${auction.id}` },
        (payload) => setAuction(payload.new as LiveAuction)
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "auction_players", filter: `auction_id=eq.${auction.id}` },
        (payload) => {
          const updated = payload.new as LiveAuctionPlayer;
          setPlayers((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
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
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [auction.id]);

  const activePlayer = useMemo(
    () => players.find((p) => p.id === auction.current_player_id) || null,
    [players, auction.current_player_id]
  );

  const myTeam = useMemo(() => {
    if (!registration?.assigned_team_code) return null;
    return teams.find((t) => t.team_code === registration.assigned_team_code) || null;
  }, [teams, registration]);

  const mySquad = useMemo(() => {
    if (!myTeam) return [];
    return players.filter((p) => p.status === "sold" && p.sold_to_team === myTeam.team_code);
  }, [players, myTeam]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);

    if (authMode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: authEmail,
        password: authPassword,
      });
      if (error) setAuthError(error.message);
      else if (data.user) {
        setUser({ id: data.user.id, email: data.user.email || authEmail });
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });
      if (error) setAuthError(error.message);
      else if (data.user) {
        setUser({ id: data.user.id, email: data.user.email || authEmail });
      }
    }
    setAuthBusy(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setRegBusy(true);
    setRegError(null);

    const { data, error } = await supabase
      .from("auction_registrations")
      .insert({
        auction_id: auction.id,
        user_id: user.id,
        display_name: displayName.trim() || user.email.split("@")[0],
        email: user.email,
        requested_team_code: requestedTeam,
        status: "pending",
      })
      .select()
      .single();

    setRegBusy(false);
    if (error) {
      setRegError(error.message);
      return;
    }
    setRegistration(data as AuctionRegistration);
  };

  const handleRaisePaddle = async () => {
    if (!myTeam || !user) return;
    setPingSent(true);
    await supabase.from("auction_bids_log").insert({
      auction_id: auction.id,
      player_id: auction.current_player_id,
      team_code: myTeam.team_code,
      action: "paddle-ping",
      message: activePlayer ? `wants ${activePlayer.name}` : "raised paddle",
      created_by: user.id,
    });
    setTimeout(() => setPingSent(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#111318] text-white py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E53935]">
              Participant Franchise Desk
            </span>
            <h1 className="text-2xl sm:text-3xl font-black font-heading mt-1">{auction.title}</h1>
          </div>
          <Link
            href={`/auction/${auction.slug}/live`}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#20242C] border border-[#303640] hover:border-[#E53935] rounded-lg text-xs font-bold"
          >
            <ExternalLink className="w-4 h-4" /> Open Live Screen
          </Link>
        </div>

        {/* 1. Not Signed In */}
        {!user && (
          <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] max-w-md mx-auto space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <LogIn className="w-5 h-5 text-[#E53935]" />
              {authMode === "signup" ? "Create Account to Register" : "Sign In to Your Desk"}
            </h2>
            {authError && (
              <div className="p-3 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {authError}
              </div>
            )}
            <form onSubmit={handleAuth} className="space-y-3">
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white"
              />
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 bg-[#E53935] hover:bg-[#C62828] rounded font-bold text-sm disabled:opacity-50"
              >
                {authBusy ? "Please wait..." : authMode === "signup" ? "Sign Up & Continue" : "Sign In"}
              </button>
            </form>
            <button
              onClick={() => setAuthMode(authMode === "signup" ? "login" : "signup")}
              className="text-xs text-[#A3A8B3] hover:text-white w-full text-center"
            >
              {authMode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
            </button>
          </div>
        )}

        {/* 2. Signed In, Not Registered Yet */}
        {user && !registration && (
          <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] max-w-lg mx-auto space-y-4">
            <h2 className="text-lg font-bold">Register for {auction.title}</h2>
            <p className="text-xs text-[#A3A8B3]">
              Signed in as <strong className="text-white">{user.email}</strong>. Pick your preferred franchise — the auctioneer will approve and assign your slot.
            </p>
            {regError && (
              <div className="p-3 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {regError}
              </div>
            )}
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Your Display Name</label>
                <input
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Arjun"
                  className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Preferred Franchise</label>
                <select
                  value={requestedTeam}
                  onChange={(e) => setRequestedTeam(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.team_code}>
                      {t.logo} {t.team_name} ({t.team_code})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={regBusy || !auction.registration_open}
                className="w-full py-2.5 bg-[#E53935] hover:bg-[#C62828] rounded font-bold text-sm disabled:opacity-50"
              >
                {!auction.registration_open
                  ? "Registration Closed"
                  : regBusy
                    ? "Submitting..."
                    : "Request Franchise Slot"}
              </button>
            </form>
          </div>
        )}

        {/* 3. Pending Approval */}
        {user && registration && registration.status !== "approved" && (
          <div className="p-8 rounded-2xl bg-[#20242C] border border-amber-500/30 text-center space-y-2">
            <ShieldCheck className="w-10 h-10 text-[#F59E0B] mx-auto" />
            <h2 className="text-xl font-bold text-white">
              {registration.status === "rejected" ? "Registration Not Approved" : "Waiting for Auctioneer Approval"}
            </h2>
            <p className="text-xs text-[#A3A8B3]">
              Requested franchise: <strong className="text-[#F59E0B]">{registration.requested_team_code}</strong>. Refresh after the admin approves your slot.
            </p>
          </div>
        )}

        {/* 4. Approved Team Desk */}
        {user && registration && registration.status === "approved" && myTeam && (
          <div className="space-y-5">
            <div className="p-6 rounded-2xl bg-[#20242C] border border-emerald-500/30 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Approved Franchise Owner
                </div>
                <h2 className="text-2xl font-black text-white mt-1">
                  {myTeam.logo} {myTeam.team_name} ({myTeam.team_code})
                </h2>
              </div>

              <div className="flex gap-6 text-right">
                <div>
                  <div className="text-[10px] uppercase text-[#A3A8B3]">Purse Left</div>
                  <div className="text-2xl font-black font-mono text-[#F59E0B]">
                    {formatCr(myTeam.purse_remaining_cr)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[#A3A8B3]">Squad</div>
                  <div className="text-2xl font-black text-white">
                    {myTeam.squad_count}/{auction.max_squad_size}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[#A3A8B3]">Overseas</div>
                  <div className="text-2xl font-black text-sky-300">
                    {myTeam.overseas_count}/{auction.max_overseas}
                  </div>
                </div>
              </div>
            </div>

            {/* Raise Paddle Card */}
            <div className="p-6 rounded-2xl bg-[#191D25] border border-[#303640] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase text-[#A3A8B3] flex items-center gap-1.5">
                  <Gavel className="w-4 h-4 text-[#E53935]" /> Under the Hammer Now
                </div>
                <div className="text-xl font-black text-white mt-1">
                  {activePlayer ? activePlayer.name : "Waiting for next player..."}
                </div>
                {activePlayer && (
                  <div className="text-xs text-[#F59E0B] font-mono mt-0.5">
                    Current Bid: {auction.current_bid_cr > 0 ? formatCr(auction.current_bid_cr) : `${formatCr(activePlayer.base_price_cr)} (Base)`} • Leader: {auction.current_bidder_team || "—"}
                  </div>
                )}
              </div>

              <button
                onClick={handleRaisePaddle}
                disabled={!activePlayer || pingSent || auction.hammer_status === "sold" || auction.hammer_status === "unsold"}
                className="flex items-center gap-2 px-6 py-4 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-black font-black text-sm uppercase disabled:opacity-40 transition-all"
              >
                <Hand className="w-5 h-5" />
                {pingSent ? "Paddle Sent!" : `Raise ${myTeam.team_code} Paddle`}
              </button>
            </div>

            {/* My Squad */}
            <div className="rounded-2xl bg-[#20242C] border border-[#303640] overflow-hidden">
              <div className="px-5 py-3 border-b border-[#303640] text-xs font-bold uppercase text-white">
                Your Squad ({mySquad.length})
              </div>
              <div className="divide-y divide-[#303640]">
                {mySquad.map((p) => (
                  <div key={p.id} className="px-5 py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white">{p.name}</span>{" "}
                      <span className="text-[#A3A8B3]">({p.role} • {p.country})</span>
                    </div>
                    <span className="font-mono font-bold text-[#F59E0B]">
                      {formatCr(p.sold_price_cr)}
                    </span>
                  </div>
                ))}
                {mySquad.length === 0 && (
                  <p className="p-8 text-center text-xs text-[#A3A8B3]">
                    No players bought yet. Raise your paddle verbally or use the button above!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

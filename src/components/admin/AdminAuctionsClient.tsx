"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Gavel,
  Plus,
  Settings2,
  ExternalLink,
  Trash2,
  Radio,
  Users,
  AlertTriangle,
  X,
} from "lucide-react";
import type { LiveAuction } from "@/types/auction";
import {
  createAuctionAction,
  deleteAuctionAction,
  updateAuctionMetaAction,
} from "@/app/admin/auctions/actions";

interface Props {
  initialAuctions: LiveAuction[];
  schemaError: string | null;
}

export function AdminAuctionsClient({ initialAuctions, schemaError }: Props) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("IPL 2027 Mini Auction");
  const [season, setSeason] = useState("2027");
  const [venue, setVenue] = useState("Cricket Hustle Live Arena");
  const [purse, setPurse] = useState("120");
  const [maxSquad, setMaxSquad] = useState("25");
  const [maxOverseas, setMaxOverseas] = useState("8");
  const [overview, setOverview] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createAuctionAction({
      title,
      season,
      venue,
      purse_per_team_cr: Number(purse),
      max_squad_size: Number(maxSquad),
      max_overseas: Number(maxOverseas),
      overview,
    });

    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }

    setShowCreate(false);
    if (res.auction?.id) {
      router.push(`/admin/auctions/${res.auction.id}`);
    } else {
      router.refresh();
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" and all its players/bids?`)) return;
    await deleteAuctionAction(id);
    router.refresh();
  };

  const handleToggleReg = async (auction: LiveAuction) => {
    await updateAuctionMetaAction(auction.id, {
      registration_open: !auction.registration_open,
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white flex items-center gap-2">
            <Gavel className="w-6 h-6 text-[#E53935]" />
            <span>IPL Auction Operations & Hammer Controller</span>
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Create auctions per year, import/upload players by set, approve registered franchises, and run the live hammer.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2.5 rounded transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Auction Event</span>
        </button>
      </div>

      {schemaError && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Database migration needed</p>
            <p className="mt-0.5 text-amber-200/80">
              Run <code className="bg-black/30 px-1 rounded">supabase/migrations/20261220000000_live_auction_system.sql</code> in your Supabase SQL Editor. Error: {schemaError}
            </p>
          </div>
        </div>
      )}

      {initialAuctions.length === 0 ? (
        <div className="p-12 rounded-xl bg-[#20242C] border border-[#303640] text-center space-y-3">
          <Gavel className="w-10 h-10 text-[#A3A8B3] mx-auto" />
          <h2 className="text-lg font-bold text-white">No auction events yet</h2>
          <p className="text-xs text-[#A3A8B3] max-w-md mx-auto">
            Click &ldquo;Create Auction Event&rdquo; to set up your first year/season, seed 321 IPL players or upload your own CSV, and go live.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded"
          >
            <Plus className="w-4 h-4" /> Create First Auction
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {initialAuctions.map((event) => (
            <div
              key={event.id}
              className="p-6 rounded-xl bg-[#20242C] border border-[#303640] flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded ${
                      event.status === "live"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : event.status === "completed"
                          ? "bg-slate-500/15 text-slate-300 border border-slate-500/30"
                          : "bg-amber-500/15 text-[#F59E0B] border border-amber-500/30"
                    }`}
                  >
                    {event.status}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#111318] text-[#A3A8B3] border border-[#303640]">
                    Season {event.season}
                  </span>
                  <button
                    onClick={() => handleToggleReg(event)}
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border transition-colors ${
                      event.registration_open
                        ? "bg-sky-500/10 text-sky-300 border-sky-500/30 hover:bg-sky-500/20"
                        : "bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20"
                    }`}
                  >
                    Reg: {event.registration_open ? "Open" : "Closed"}
                  </button>
                  <span className="text-xs text-[#A3A8B3]">{event.venue}</span>
                </div>

                <h2 className="text-lg font-bold font-heading text-white">{event.title}</h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#A3A8B3]">
                  <span>
                    Purse/Team:{" "}
                    <strong className="text-[#F59E0B] font-mono">
                      ₹{Number(event.purse_per_team_cr ?? 120).toFixed(2)} Cr
                    </strong>
                  </span>
                  <span>
                    Players: <strong className="text-white">{event.players_registered ?? 0}</strong>
                  </span>
                  <span>
                    Sold: <strong className="text-emerald-400">{event.players_sold ?? 0}</strong>
                  </span>
                  <span>
                    Limits: <strong className="text-white">{event.max_squad_size ?? 25} max / {event.max_overseas ?? 8} OS</strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href={`/admin/auctions/${event.id}`}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-[#191D25] hover:bg-[#111318] text-white rounded text-xs font-bold border border-[#303640] transition-colors"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  Setup Players & Teams
                </Link>
                <Link
                  href={`/admin/auctions/${event.id}/live`}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-[#E53935] hover:bg-[#C62828] text-white rounded text-xs font-bold transition-colors"
                >
                  <Radio className="w-3.5 h-3.5" />
                  Auctioneer Console
                </Link>
                <Link
                  href={`/auction/${event.slug}/live`}
                  target="_blank"
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#111318] hover:bg-[#191D25] text-[#A3A8B3] hover:text-white rounded text-xs font-bold border border-[#303640] transition-colors"
                  title="Open Public Live Broadcast Screen"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Live Screen
                </Link>
                <Link
                  href={`/auction/${event.slug}/desk`}
                  target="_blank"
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#111318] hover:bg-[#191D25] text-[#A3A8B3] hover:text-white rounded text-xs font-bold border border-[#303640] transition-colors"
                  title="Participant Registration & Team Desk"
                >
                  <Users className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => handleDelete(event.id, event.title)}
                  className="p-2 text-[#A3A8B3] hover:text-rose-400 bg-[#111318] border border-[#303640] rounded transition-colors"
                  title="Delete Auction"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#20242C] border border-[#303640] rounded-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Create New Auction Event</h2>
              <button onClick={() => setShowCreate(false)} className="text-[#A3A8B3] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Event Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E53935]"
                  placeholder="IPL 2027 Mini Auction"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Season / Year</label>
                  <input
                    required
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E53935]"
                    placeholder="2027"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Venue / Label</label>
                  <input
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E53935]"
                    placeholder="Live Discord / Arena"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Purse/Team (Cr)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={purse}
                    onChange={(e) => setPurse(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E53935]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Max Squad</label>
                  <input
                    type="number"
                    required
                    value={maxSquad}
                    onChange={(e) => setMaxSquad(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E53935]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Max Overseas</label>
                  <input
                    type="number"
                    required
                    value={maxOverseas}
                    onChange={(e) => setMaxOverseas(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E53935]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A3A8B3] mb-1">Overview (optional)</label>
                <textarea
                  rows={2}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E53935]"
                  placeholder="Rules, schedule, or notes for participants..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-xs font-bold text-[#A3A8B3] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#E53935] hover:bg-[#C62828] disabled:opacity-60 text-white text-xs font-bold rounded"
                >
                  {loading ? "Creating..." : "Create & Seed 10 Teams"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_TRADES } from "@/data/mockTrades";
import { TradeRumour, TradeStatus } from "@/types";
import { TradeStatusBadge } from "@/components/common/Badge";
import { formatCurrencyINR } from "@/lib/utils";
import { Plus, Search, Trash2, Eye, ArrowRight, X } from "lucide-react";

export default function AdminTradesPage() {
  const [trades, setTrades] = useState<TradeRumour[]>(MOCK_TRADES);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [playerName, setPlayerName] = useState("");
  const [role, setRole] = useState<any>("Batsman");
  const [fromTeam, setFromTeam] = useState("LSG");
  const [toTeam, setToTeam] = useState("RCB");
  const [status, setStatus] = useState<TradeStatus>("ADVANCED DISCUSSIONS");
  const [feeCr, setFeeCr] = useState(15.0);
  const [confidence, setConfidence] = useState(80);
  const [headline, setHeadline] = useState("");
  const [summary, setSummary] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = `${playerName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-trade-talk`;
    const newTrade: TradeRumour = {
      id: `trade-${Date.now()}`,
      slug,
      player_name: playerName,
      player_image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=800&auto=format&fit=crop",
      role,
      country: "India",
      from_team: fromTeam,
      to_team: toTeam,
      estimated_fee_cr: Number(feeCr),
      status,
      confidence_score: Number(confidence),
      headline: headline || `${playerName} linked in high-profile trade between ${fromTeam} and ${toTeam}`,
      summary: summary || "Trade talks reported during preliminary franchise window.",
      full_story: "Full trade dossier prepared for publishing.",
      reported_at: new Date().toISOString(),
      source: "Cricket Hustle Transfer Desk",
      key_points: ["Franchise talks active", "Salary adjustments in review"],
      timeline: [
        {
          date: "Today",
          stage: "In Talks",
          description: "Initial formal inquiries logged.",
        },
      ],
      is_sample: true,
    };

    setTrades([newTrade, ...trades]);
    setIsModalOpen(false);
    setPlayerName("");
    setHeadline("");
    setSummary("");
  };

  const handleUpdateStatus = (id: string, newStatus: TradeStatus) => {
    setTrades(
      trades.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this trade rumour from mock list?")) {
      setTrades(trades.filter((t) => t.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            IPL Trade Tracker Intelligence Desk
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Monitor, rate confidence, verify sources, and publish franchise transfer updates.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log New Trade Rumour</span>
        </button>
      </div>

      <div className="rounded-xl bg-[#20242C] border border-[#303640] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#191D25] text-[#A3A8B3] uppercase font-bold tracking-wider border-b border-[#303640]">
              <tr>
                <th className="p-4">Player</th>
                <th className="p-4">Franchise Pathway</th>
                <th className="p-4">Estimated Fee</th>
                <th className="p-4">Status & Stage</th>
                <th className="p-4">Confidence</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303640]">
              {trades.map((trade) => (
                <tr key={trade.id} className="hover:bg-[#191D25] transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#111318] shrink-0 border border-[#303640]">
                        <Image
                          src={trade.player_image}
                          alt={trade.player_name}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      </div>
                      <div>
                        <span className="font-bold text-white block">{trade.player_name}</span>
                        <span className="text-[10px] text-[#A3A8B3]">{trade.role}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-bold text-white">
                    <span className="inline-flex items-center gap-1.5 bg-[#191D25] px-2.5 py-1 rounded border border-[#303640]">
                      <span>{trade.from_team}</span>
                      <ArrowRight className="w-3 h-3 text-[#E53935]" />
                      <span className="text-white">{trade.to_team}</span>
                    </span>
                  </td>
                  <td className="p-4 font-mono font-bold text-[#F59E0B]">
                    {formatCurrencyINR(trade.estimated_fee_cr)}
                  </td>
                  <td className="p-4">
                    <select
                      value={trade.status}
                      onChange={(e) =>
                        handleUpdateStatus(trade.id, e.target.value as TradeStatus)
                      }
                      className="bg-[#111318] border border-[#303640] text-white text-xs px-2 py-1 rounded focus:outline-none focus:border-[#E53935]"
                    >
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="OFFICIALLY REPORTED">OFFICIALLY REPORTED</option>
                      <option value="ADVANCED DISCUSSIONS">ADVANCED DISCUSSIONS</option>
                      <option value="RUMOURED">RUMOURED</option>
                      <option value="SPECULATION">SPECULATION</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <span className="font-mono font-bold text-white">
                      {trade.confidence_score}%
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/trades/${trade.slug}`}
                        target="_blank"
                        className="p-1.5 text-[#A3A8B3] hover:text-white hover:bg-[#191D25] rounded"
                        title="View Public Dossier"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(trade.id)}
                        className="p-1.5 text-[#A3A8B3] hover:text-rose-400 hover:bg-[#191D25] rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Trade Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#20242C] border border-[#303640] rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#303640] mb-4">
              <h3 className="font-heading font-bold text-lg text-white">
                Log New Transfer Speculation
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#A3A8B3] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-bold mb-1">Player Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Suryakumar Yadav"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  />
                </div>
                <div>
                  <label className="block text-white font-bold mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  >
                    <option value="Batsman">Batsman</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-Rounder">All-Rounder</option>
                    <option value="Wicket-Keeper">Wicket-Keeper</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white font-bold mb-1">From Team</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MI"
                    value={fromTeam}
                    onChange={(e) => setFromTeam(e.target.value.toUpperCase())}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white uppercase focus:outline-none focus:border-[#E53935]"
                  />
                </div>
                <div>
                  <label className="block text-white font-bold mb-1">To Team</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KKR"
                    value={toTeam}
                    onChange={(e) => setToTeam(e.target.value.toUpperCase())}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white uppercase focus:outline-none focus:border-[#E53935]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-white font-bold mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TradeStatus)}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  >
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="OFFICIALLY REPORTED">OFFICIALLY REPORTED</option>
                    <option value="ADVANCED DISCUSSIONS">ADVANCED DISCUSSIONS</option>
                    <option value="RUMOURED">RUMOURED</option>
                    <option value="SPECULATION">SPECULATION</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white font-bold mb-1">Est. Fee (₹ Cr)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={feeCr}
                    onChange={(e) => setFeeCr(Number(e.target.value))}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  />
                </div>
                <div>
                  <label className="block text-white font-bold mb-1">Confidence (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={confidence}
                    onChange={(e) => setConfidence(Number(e.target.value))}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Headline</label>
                <input
                  type="text"
                  placeholder="e.g. Mega Franchise Deal Progressing Fast"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#303640]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[#191D25] hover:bg-[#111318] text-[#A3A8B3] hover:text-white rounded font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E53935] hover:bg-[#C62828] text-white rounded font-bold shadow"
                >
                  Save to Trade Wire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Database,
  Download,
  ExternalLink,
  Layers,
  Plus,
  Radio,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type {
  AuctionRegistration,
  LiveAuction,
  LiveAuctionPlayer,
  LiveAuctionTeam,
} from "@/types/auction";
import {
  addOrUpdatePlayerAction,
  bulkAddPlayersAction,
  deletePlayerAction,
  resetUnsoldToUpcomingAction,
  seedIplPlayersAction,
  updateRegistrationAction,
  updateTeamPurseAction,
} from "@/app/admin/auctions/actions";
import { parsePlayersCsv, sortSetNames } from "@/lib/auctionRules";

interface Props {
  auction: LiveAuction;
  players: LiveAuctionPlayer[];
  teams: LiveAuctionTeam[];
  registrations: AuctionRegistration[];
}

export function AuctionSetupClient({ auction, players, teams, registrations }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<"players" | "teams" | "sets">("players");
  const [search, setSearch] = useState("");
  const [setFilter, setSetFilter] = useState("ALL");
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Manual Add Player modal
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    country: "IND",
    role: "Batsman",
    set_name: "Marquee Set 1",
    base_price_cr: "2.0",
    rating: "80",
    ipl_matches: "0",
    ipl_runs: "0",
    ipl_wickets: "0",
    ipl_avg: "",
    ipl_sr: "",
    ipl_econ: "",
    ipl_hs: "",
    ipl_bb: "",
    image: "",
    traits: "",
  });

  const sets = useMemo(() => {
    const unique = Array.from(new Set(players.map((p) => p.set_name).filter(Boolean)));
    return sortSetNames(unique);
  }, [players]);

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players.filter((p) => {
      if (setFilter !== "ALL" && p.set_name !== setFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.set_name.toLowerCase().includes(q)
      );
    });
  }, [players, search, setFilter]);

  const flash = (msg: string, isErr = false) => {
    if (isErr) {
      setError(msg);
      setFeedback(null);
    } else {
      setFeedback(msg);
      setError(null);
    }
  };

  const handleSeedIpl = async () => {
    if (!confirm("Import all 321 IPL players (with stats, photos & sets) into this auction?")) return;
    setBusy("seed");
    const res = await seedIplPlayersAction(auction.id);
    setBusy(null);
    if (res.error) flash(res.error, true);
    else {
      flash(`Imported ${res.inserted} IPL players successfully!`);
      router.refresh();
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy("csv");
    try {
      const text = await file.text();
      const parsed = parsePlayersCsv(text);
      if (!parsed.length) {
        flash("No valid players found in CSV. Download the sample template to check headers.", true);
        setBusy(null);
        return;
      }
      const res = await bulkAddPlayersAction(auction.id, parsed);
      if (res.error) flash(res.error, true);
      else {
        flash(`Uploaded ${res.inserted} players from CSV!`);
        router.refresh();
      }
    } catch (err) {
      flash(err instanceof Error ? err.message : "Failed to parse CSV.", true);
    } finally {
      setBusy(null);
      e.target.value = "";
    }
  };

  const downloadSampleCsv = () => {
    const header =
      "name,country,role,base_price_cr,set_name,rating,ipl_matches,ipl_runs,ipl_wickets,ipl_avg,ipl_sr,ipl_econ,ipl_hs,ipl_bb,image,traits\n";
    const sample =
      'Virat Kohli,IND,Batsman,2.0,Marquee Set 1,92,252,8004,4,38.66,131.97,,113,,https://upload.wikimedia.org/wikipedia/commons/e/ef/Virat_Kohli_during_the_India_vs_Aus_4th_Test_match_at_Narendra_Modi_Stadium_on_09_March_2023.jpg,Anchor|Chase Master\n';
    const blob = new Blob([header + sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "auction-players-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("add");
    const res = await addOrUpdatePlayerAction({
      auction_id: auction.id,
      name: form.name,
      country: form.country,
      role: form.role,
      set_name: form.set_name,
      base_price_cr: Number(form.base_price_cr),
      rating: Number(form.rating) || 70,
      ipl_matches: Number(form.ipl_matches) || 0,
      ipl_runs: Number(form.ipl_runs) || 0,
      ipl_wickets: Number(form.ipl_wickets) || 0,
      ipl_avg: form.ipl_avg ? Number(form.ipl_avg) : null,
      ipl_sr: form.ipl_sr ? Number(form.ipl_sr) : null,
      ipl_econ: form.ipl_econ ? Number(form.ipl_econ) : null,
      ipl_hs: form.ipl_hs || null,
      ipl_bb: form.ipl_bb || null,
      image: form.image || null,
      traits: form.traits ? form.traits.split(",").map((t) => t.trim()).filter(Boolean) : [],
    });
    setBusy(null);
    if (res.error) flash(res.error, true);
    else {
      flash(`Added ${form.name}!`);
      setShowAdd(false);
      setForm({ ...form, name: "", ipl_runs: "0", ipl_wickets: "0", ipl_matches: "0", image: "", traits: "" });
      router.refresh();
    }
  };

  const handleDeletePlayer = async (id: string, name: string) => {
    if (!confirm(`Remove ${name}?`)) return;
    const res = await deletePlayerAction(auction.id, id);
    if (res.error) flash(res.error, true);
    else router.refresh();
  };

  const handleRegUpdate = async (
    regId: string,
    status: "approved" | "rejected" | "pending",
    assigned_team_code: string | null
  ) => {
    const res = await updateRegistrationAction({
      auctionId: auction.id,
      registrationId: regId,
      status,
      assigned_team_code,
    });
    if (res.error) flash(res.error, true);
    else {
      flash("Registration updated.");
      router.refresh();
    }
  };

  const handleResetUnsold = async () => {
    if (!confirm("Move all UNSOLD players into 'Accelerated Round' (upcoming)?")) return;
    const res = await resetUnsoldToUpcomingAction(auction.id);
    if (res.error) flash(res.error, true);
    else {
      flash("Unsold players moved to Accelerated Round!");
      router.refresh();
    }
  };

  const unsoldCount = players.filter((p) => p.status === "unsold").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/auctions"
            className="inline-flex items-center gap-1 text-xs text-[#A3A8B3] hover:text-white mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Auctions
          </Link>
          <h1 className="text-2xl font-extrabold font-heading text-white">{auction.title}</h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Season {auction.season} • {players.length} players • {registrations.length} registrations • ₹
            {Number(auction.purse_per_team_cr).toFixed(2)} Cr/team
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/auction/${auction.slug}/desk`}
            target="_blank"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#191D25] hover:bg-[#111318] border border-[#303640] text-white rounded text-xs font-bold"
          >
            <Users className="w-3.5 h-3.5" /> Share Registration Link
          </Link>
          <Link
            href={`/auction/${auction.slug}/live`}
            target="_blank"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#191D25] hover:bg-[#111318] border border-[#303640] text-white rounded text-xs font-bold"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Live Screen
          </Link>
          <Link
            href={`/admin/auctions/${auction.id}/live`}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#E53935] hover:bg-[#C62828] text-white rounded text-xs font-bold"
          >
            <Radio className="w-3.5 h-3.5" /> Go Live (Auctioneer)
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          {feedback}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#303640]">
        {[
          { key: "players", label: `Players (${players.length})`, icon: Database },
          { key: "sets", label: `Sets (${sets.length})`, icon: Layers },
          { key: "teams", label: `Teams & Registrations (${registrations.length})`, icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as "players" | "teams" | "sets")}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors ${
                tab === t.key
                  ? "border-[#E53935] text-white"
                  : "border-transparent text-[#A3A8B3] hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* PLAYERS TAB */}
      {tab === "players" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#20242C] border border-[#303640] p-4 rounded-xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSeedIpl}
                disabled={busy !== null}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[#F59E0B] rounded text-xs font-bold disabled:opacity-50"
              >
                <Database className="w-3.5 h-3.5" />
                {busy === "seed" ? "Importing..." : "1-Click Import 321 IPL Players"}
              </button>

              <label className="flex items-center gap-1.5 px-3.5 py-2 bg-[#191D25] hover:bg-[#111318] border border-[#303640] text-white rounded text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {busy === "csv" ? "Uploading..." : "Upload CSV"}
                <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
              </label>

              <button
                onClick={downloadSampleCsv}
                className="flex items-center gap-1.5 px-3 py-2 text-[#A3A8B3] hover:text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Sample CSV
              </button>

              {unsoldCount > 0 && (
                <button
                  onClick={handleResetUnsold}
                  className="px-3 py-2 bg-sky-500/15 border border-sky-500/30 text-sky-300 rounded text-xs font-bold"
                >
                  Move {unsoldCount} Unsold → Accelerated Round
                </button>
              )}
            </div>

            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#E53935] hover:bg-[#C62828] text-white rounded text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Player Manually
            </button>
          </div>

          {/* Search & Set Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#A3A8B3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player, role, country, set..."
                className="w-full bg-[#20242C] border border-[#303640] rounded pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#E53935]"
              />
            </div>
            <select
              value={setFilter}
              onChange={(e) => setSetFilter(e.target.value)}
              className="bg-[#20242C] border border-[#303640] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E53935]"
            >
              <option value="ALL">All Sets ({players.length})</option>
              {sets.map((s) => (
                <option key={s} value={s}>
                  {s} ({players.filter((p) => p.set_name === s).length})
                </option>
              ))}
            </select>
          </div>

          {/* Table */}
          <div className="rounded-xl border border-[#303640] bg-[#20242C] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#191D25] text-[#A3A8B3] uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3">Set</th>
                  <th className="px-4 py-3">Role / Country</th>
                  <th className="px-4 py-3">IPL Stats</th>
                  <th className="px-4 py-3">Base</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303640]">
                {filteredPlayers.slice(0, 120).map((p) => (
                  <tr key={p.id} className="hover:bg-[#191D25]/60">
                    <td className="px-4 py-3 font-bold text-white">{p.name}</td>
                    <td className="px-4 py-3 text-[#A3A8B3]">{p.set_name}</td>
                    <td className="px-4 py-3">
                      <span className="text-white">{p.role}</span>{" "}
                      <span className="text-[10px] text-[#A3A8B3]">
                        ({p.country}{p.is_overseas ? " ✈" : ""})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#A3A8B3] font-mono">
                      {p.ipl_matches}M • {p.ipl_runs}R • {p.ipl_wickets}W
                    </td>
                    <td className="px-4 py-3 text-[#F59E0B] font-mono font-bold">
                      ₹{Number(p.base_price_cr).toFixed(2)} Cr
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          p.status === "sold"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : p.status === "unsold"
                              ? "bg-rose-500/15 text-rose-400"
                              : p.status === "bidding"
                                ? "bg-amber-500/15 text-[#F59E0B]"
                                : "bg-[#111318] text-[#A3A8B3]"
                        }`}
                      >
                        {p.status === "sold"
                          ? `SOLD ${p.sold_to_team} ₹${Number(p.sold_price_cr).toFixed(2)} Cr`
                          : p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeletePlayer(p.id, p.name)}
                        className="p-1.5 text-[#A3A8B3] hover:text-rose-400"
                        title="Delete player"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredPlayers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-[#A3A8B3]">
                      No players yet. Use &ldquo;1-Click Import 321 IPL Players&rdquo;, upload a CSV, or add players manually.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETS TAB */}
      {tab === "sets" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sets.map((s) => {
            const group = players.filter((p) => p.set_name === s);
            const sold = group.filter((p) => p.status === "sold").length;
            const unsold = group.filter((p) => p.status === "unsold").length;
            const left = group.filter((p) => p.status === "upcoming" || p.status === "bidding").length;
            return (
              <div
                key={s}
                className="p-5 rounded-xl bg-[#20242C] border border-[#303640] flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="font-bold text-white text-base">{s}</h3>
                  <div className="flex gap-3 text-xs text-[#A3A8B3] mt-2">
                    <span>Total: <strong className="text-white">{group.length}</strong></span>
                    <span>Left: <strong className="text-[#F59E0B]">{left}</strong></span>
                    <span>Sold: <strong className="text-emerald-400">{sold}</strong></span>
                    <span>Unsold: <strong className="text-rose-400">{unsold}</strong></span>
                  </div>
                </div>
                <Link
                  href={`/admin/auctions/${auction.id}/live?set=${encodeURIComponent(s)}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#E53935] hover:bg-[#C62828] text-white rounded text-xs font-bold"
                >
                  <Radio className="w-3.5 h-3.5" /> Run Set Live
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* TEAMS & REGISTRATIONS TAB */}
      {tab === "teams" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#303640] bg-[#20242C] overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#303640] bg-[#191D25]">
              <h3 className="text-sm font-bold text-white">Registered Participants</h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="text-[#A3A8B3] uppercase text-[10px] border-b border-[#303640]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Requested</th>
                  <th className="px-4 py-3">Assigned Franchise</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303640]">
                {registrations.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{r.display_name}</div>
                      <div className="text-[11px] text-[#A3A8B3]">{r.email}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#F59E0B]">{r.requested_team_code || "—"}</td>
                    <td className="px-4 py-3">
                      <select
                        defaultValue={r.assigned_team_code || r.requested_team_code || ""}
                        onChange={(e) => handleRegUpdate(r.id, r.status, e.target.value || null)}
                        className="bg-[#111318] border border-[#303640] rounded px-2 py-1 text-xs text-white"
                      >
                        <option value="">Unassigned</option>
                        {teams.map((t) => (
                          <option key={t.id} value={t.team_code}>
                            {t.team_code} — {t.team_name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          r.status === "approved"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : r.status === "rejected"
                              ? "bg-rose-500/15 text-rose-400"
                              : "bg-amber-500/15 text-[#F59E0B]"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button
                        onClick={() =>
                          handleRegUpdate(r.id, "approved", r.assigned_team_code || r.requested_team_code)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                      <button
                        onClick={() => handleRegUpdate(r.id, "rejected", null)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111318] border border-[#303640] text-[#A3A8B3] hover:text-rose-400 rounded text-[11px] font-bold"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
                {registrations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#A3A8B3]">
                      No users registered yet. Share <code className="text-white">/auction/{auction.slug}/desk</code> for participants to sign up!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 10 Franchise Purse Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {teams.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-xl bg-[#20242C] border border-[#303640] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">
                    {t.logo} {t.team_code}
                  </span>
                  <span className="text-[10px] text-[#A3A8B3]">
                    {t.squad_count}/{auction.max_squad_size} • {t.overseas_count} OS
                  </span>
                </div>
                <div className="font-mono font-black text-base text-[#F59E0B]">
                  ₹{Number(t.purse_remaining_cr).toFixed(2)} Cr
                </div>
                <button
                  onClick={async () => {
                    const val = prompt(`Set remaining purse (Cr) for ${t.team_code}:`, String(t.purse_remaining_cr));
                    if (!val) return;
                    const num = Number(val);
                    if (!Number.isFinite(num)) return;
                    await updateTeamPurseAction(auction.id, t.id, num);
                    router.refresh();
                  }}
                  className="text-[10px] text-sky-400 hover:underline font-semibold"
                >
                  Edit Purse
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Add Player Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-[#20242C] border border-[#303640] rounded-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Add Player Manually</h2>
              <button onClick={() => setShowAdd(false)} className="text-[#A3A8B3] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddPlayer} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A3A8B3] font-semibold mb-1">Player Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] font-semibold mb-1">Country *</label>
                  <input required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="IND / AUS / ENG" className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#A3A8B3] font-semibold mb-1">Role</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-white">
                    <option>Batsman</option>
                    <option>Bowler</option>
                    <option>All-Rounder</option>
                    <option>Wicket-Keeper</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#A3A8B3] font-semibold mb-1">Set Name</label>
                  <input value={form.set_name} onChange={(e) => setForm({ ...form, set_name: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] font-semibold mb-1">Base Price (Cr)</label>
                  <input type="number" step="0.05" required value={form.base_price_cr} onChange={(e) => setForm({ ...form, base_price_cr: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[#A3A8B3] mb-1">Matches</label>
                  <input type="number" value={form.ipl_matches} onChange={(e) => setForm({ ...form, ipl_matches: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] mb-1">Runs</label>
                  <input type="number" value={form.ipl_runs} onChange={(e) => setForm({ ...form, ipl_runs: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] mb-1">Wickets</label>
                  <input type="number" value={form.ipl_wickets} onChange={(e) => setForm({ ...form, ipl_wickets: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] mb-1">Rating</label>
                  <input type="number" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[#A3A8B3] mb-1">Avg</label>
                  <input type="number" step="0.01" value={form.ipl_avg} onChange={(e) => setForm({ ...form, ipl_avg: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] mb-1">Strike Rate</label>
                  <input type="number" step="0.01" value={form.ipl_sr} onChange={(e) => setForm({ ...form, ipl_sr: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] mb-1">Econ</label>
                  <input type="number" step="0.01" value={form.ipl_econ} onChange={(e) => setForm({ ...form, ipl_econ: e.target.value })} className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
                <div>
                  <label className="block text-[#A3A8B3] mb-1">HS / Best</label>
                  <input value={form.ipl_hs} onChange={(e) => setForm({ ...form, ipl_hs: e.target.value })} placeholder="103*" className="w-full bg-[#111318] border border-[#303640] rounded px-2 py-1.5 text-white" />
                </div>
              </div>

              <div>
                <label className="block text-[#A3A8B3] mb-1">Photo URL (optional)</label>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-white" />
              </div>

              <div>
                <label className="block text-[#A3A8B3] mb-1">Traits (comma separated)</label>
                <input value={form.traits} onChange={(e) => setForm({ ...form, traits: e.target.value })} placeholder="Death Specialist, Powerplay Opener" className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2 text-white" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-[#A3A8B3] hover:text-white font-bold">
                  Cancel
                </button>
                <button type="submit" disabled={busy === "add"} className="px-5 py-2 bg-[#E53935] hover:bg-[#C62828] text-white font-bold rounded disabled:opacity-50">
                  {busy === "add" ? "Saving..." : "Save Player"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

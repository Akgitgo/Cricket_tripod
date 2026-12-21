"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Radio, RefreshCw } from "lucide-react";
import { MOCK_MATCHES } from "@/data/mockPolls";
import { TeamBadge } from "@/components/common/TeamBadge";
import type { NormalizedMatch } from "@/app/api/live-scores/route";

export default function LiveScoresPage() {
  const [matches, setMatches] = useState<NormalizedMatch[]>(
    MOCK_MATCHES as unknown as NormalizedMatch[]
  );
  const [filter, setFilter] = useState<"all" | "live" | "other">("all");
  const [loading, setLoading] = useState(false);

  const loadScores = () => {
    setLoading(true);
    fetch("/api/live-scores")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.matches) && data.matches.length > 0) {
          setMatches(data.matches);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadScores();
  }, []);

  const filtered = matches.filter((m) => {
    if (filter === "live") return m.is_live;
    if (filter === "other") return !m.is_live;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#159B68]">
            <Radio className="w-3.5 h-3.5 animate-pulse" /> Match Centre
          </span>
          <h1 className="text-3xl font-extrabold font-heading text-[#111827] mt-1">
            Live Cricket Scores & Schedule
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Follow international series, IPL fixtures, and live match situations.
          </p>
        </div>

        <button
          onClick={loadScores}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#111827] text-xs font-bold text-[#111827] transition-colors self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {[
          { key: "all", label: `All (${matches.length})` },
          { key: "live", label: `Live (${matches.filter((m) => m.is_live).length})` },
          { key: "other", label: `Upcoming / Results (${matches.filter((m) => !m.is_live).length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as "all" | "live" | "other")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              filter === tab.key
                ? "bg-[#111827] text-white"
                : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => (
          <Link
            key={m.id}
            href={`/live-scores/${encodeURIComponent(m.id)}`}
            className="editorial-card rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#F04438] cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#64748B]">
                {m.series}
              </span>
              {m.is_live ? (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#159B68] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#159B68] animate-pulse" />
                  LIVE
                </span>
              ) : (
                <span className="text-[10px] font-bold text-[#64748B] bg-[#F5F6F8] px-2.5 py-0.5 rounded-full">
                  SCHEDULED
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <TeamBadge code={m.team_a.code} name={m.team_a.name} imgUrl={m.team_a.img} size="sm" />
                  <span className="text-sm font-bold text-[#111827]">{m.team_a.name || m.team_a.code}</span>
                </div>
                <span className="text-sm font-extrabold text-[#111827] tabular-nums">{m.team_a.score}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <TeamBadge code={m.team_b.code} name={m.team_b.name} imgUrl={m.team_b.img} size="sm" />
                  <span className="text-sm font-bold text-[#111827]">{m.team_b.name || m.team_b.code}</span>
                </div>
                <span className="text-sm font-extrabold text-[#111827] tabular-nums">{m.team_b.score}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-xs font-semibold text-[#F04438]">
              <span className="truncate">{m.status_text}</span>
              <span className="text-[11px] shrink-0">Scorecard →</span>
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#64748B]">
            No matches match this filter right now.
          </div>
        )}
      </div>
    </div>
  );
}

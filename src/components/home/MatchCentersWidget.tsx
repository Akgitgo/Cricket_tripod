"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MOCK_MATCHES } from "@/data/mockPolls";
import { TeamBadge } from "@/components/common/TeamBadge";
import type { NormalizedMatch } from "@/app/api/live-scores/route";

export function MatchCentersWidget() {
  const [matches, setMatches] = useState<NormalizedMatch[]>(
    MOCK_MATCHES as unknown as NormalizedMatch[]
  );
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/live-scores")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.matches) && data.matches.length > 0) {
          setMatches(data.matches);
        }
        setIsFallback(data.source === "fallback");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-white border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#159B68] animate-pulse" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#111827]">
              Live Match Centre
            </h2>
            {isFallback && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F5F6F8] text-[#64748B] border border-[#E2E8F0]">
                Sample Schedule
              </span>
            )}
          </div>
          <Link
            href="/live-scores"
            className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#F04438] hover:text-[#D92D20]"
          >
            All Scores <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex items-stretch gap-3 overflow-x-auto scrollbar-none pb-1">
          {matches.map((match) => (
            <Link
              key={match.id}
              href={`/live-scores/${encodeURIComponent(match.id)}`}
              className="w-[260px] sm:w-[280px] shrink-0 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#F04438] hover:shadow-sm transition-all p-3 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide truncate">
                  {match.series}
                </span>
                {match.is_live ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#159B68] bg-[#ECFDF5] px-2 py-0.5 rounded-full shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#159B68] animate-pulse" />
                    LIVE
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-[#64748B] bg-[#F5F6F8] px-2 py-0.5 rounded-full shrink-0">
                    UPDATE
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <TeamBadge code={match.team_a.code} name={match.team_a.name} imgUrl={match.team_a.img} size="xs" />
                    <span className="text-xs font-bold text-[#111827] truncate">
                      {match.team_a.code}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#111827] tabular-nums shrink-0">
                    {match.team_a.score}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <TeamBadge code={match.team_b.code} name={match.team_b.name} imgUrl={match.team_b.img} size="xs" />
                    <span className="text-xs font-bold text-[#111827] truncate">
                      {match.team_b.code}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#111827] tabular-nums shrink-0">
                    {match.team_b.score}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#F1F5F9] text-[11px] font-medium text-[#64748B] truncate">
                {match.status_text}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

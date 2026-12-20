"use client";

import React, { useEffect, useState } from "react";
import { MOCK_MATCHES } from "@/data/mockPolls";
import type { NormalizedMatch } from "@/app/api/live-scores/route";

export function MatchCentersWidget() {
  const [matches, setMatches] = useState<NormalizedMatch[]>(
    MOCK_MATCHES as unknown as NormalizedMatch[]
  );
  const [meta, setMeta] = useState<{ source: string; dailyCalls: number; dailyCap: number } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/live-scores")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.matches) && data.matches.length > 0) {
          setMatches(data.matches);
        }
        setMeta({
          source: data.source,
          dailyCalls: data.dailyCalls ?? 0,
          dailyCap: data.dailyCap ?? 99,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#191D25] border-b border-[#303640] py-2.5 px-4 overflow-x-auto scrollbar-none">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <div
          className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-[#A3A8B3] shrink-0 uppercase tracking-wider pr-2 border-r border-[#303640]"
          title={
            meta
              ? `Source: ${meta.source} | API quota today: ${meta.dailyCalls}/${meta.dailyCap} (hard capped at 99)`
              : "Live Match Center"
          }
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Center
        </div>

        <div className="flex items-center gap-3 shrink-0 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto">
          {matches.map((match) => (
            <div
              key={match.id}
              className="flex items-center gap-3 bg-[#111318] hover:bg-[#20242C] border border-[#303640] px-3 py-1.5 rounded text-xs shrink-0 transition-colors cursor-pointer"
            >
              <div className="border-r border-[#303640] pr-2.5">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <span>{match.team_a.flag}</span>
                  <span>{match.team_a.code}</span>
                  <span className="text-[#A3A8B3] text-[11px] font-normal font-mono">
                    {match.team_a.score}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-white mt-0.5">
                  <span>{match.team_b.flag}</span>
                  <span>{match.team_b.code}</span>
                  <span className="text-[#A3A8B3] text-[11px] font-normal font-mono">
                    {match.team_b.score}
                  </span>
                </div>
              </div>
              <div className="max-w-[170px]">
                {match.is_live ? (
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live
                  </span>
                ) : (
                  <span className="text-[10px] text-[#A3A8B3] font-medium block">
                    {match.series}
                  </span>
                )}
                <span className="text-[11px] text-white font-medium truncate block mt-0.5">
                  {match.status_text}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

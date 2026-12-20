"use client";

import React, { useState } from "react";
import { FanPoll } from "@/types";
import { CheckCircle2 } from "lucide-react";

export function PollWidget({ poll }: { poll: FanPoll }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [totalVotes, setTotalVotes] = useState<number>(poll.total_votes);
  const [options, setOptions] = useState(poll.options);

  const handleVote = (optionId: string) => {
    if (selectedId) return;
    setSelectedId(optionId);
    setTotalVotes((t) => t + 1);
    setOptions((prev) =>
      prev.map((opt) => (opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt))
    );
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5 shadow-sm">
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#F04438]">
          Community Poll • {poll.category}
        </span>
        <h3 className="font-heading font-extrabold text-xl text-[#111827] leading-snug">
          {poll.question}
        </h3>
      </div>

      <div className="space-y-2.5">
        {options.map((opt) => {
          const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
          const isPicked = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleVote(opt.id)}
              disabled={Boolean(selectedId)}
              className={`relative w-full text-left rounded-lg border overflow-hidden transition-colors ${
                isPicked
                  ? "border-[#F04438] bg-[#FEF2F2]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#111827]"
              }`}
            >
              {selectedId && (
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                    isPicked ? "bg-[#F04438]/15" : "bg-slate-200/70"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              )}
              <div className="relative px-4 py-3 flex items-center justify-between gap-2 text-sm font-semibold text-[#111827]">
                <span className="inline-flex items-center gap-2">
                  {isPicked && <CheckCircle2 className="w-4 h-4 text-[#F04438]" />}
                  {opt.text}
                </span>
                {selectedId && <span className="font-bold tabular-nums">{pct}%</span>}
              </div>
            </button>
          );
        })}
      </div>

      <div className="text-xs text-[#64748B] flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
        <span>{totalVotes.toLocaleString()} votes recorded</span>
        {selectedId ? (
          <span className="font-semibold text-[#159B68]">Thanks for voting</span>
        ) : (
          <span>Select an option to vote</span>
        )}
      </div>
    </div>
  );
}

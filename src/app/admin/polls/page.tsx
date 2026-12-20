"use client";

import React, { useState } from "react";
import { MOCK_POLLS } from "@/data/mockPolls";
import { FanPoll } from "@/types";
import { Vote, Plus, Trash2 } from "lucide-react";

export default function AdminPollsPage() {
  const [polls, setPolls] = useState<FanPoll[]>(MOCK_POLLS);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            Fan Engagement & Live Polls
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Create community questions, survey fan reactions, and analyze sentiment.
          </p>
        </div>
        <button
          onClick={() => alert("New poll form ready in Phase 5!")}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Fan Poll</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {polls.map((poll) => (
          <div
            key={poll.id}
            className="p-5 rounded-xl bg-[#20242C] border border-[#303640] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#A3A8B3] mb-2">
                <span className="font-bold text-[#E53935] uppercase tracking-wider text-[10px]">
                  {poll.category}
                </span>
                <span className="font-mono">{poll.total_votes.toLocaleString()} Votes</span>
              </div>
              <h3 className="text-base font-bold text-white mb-4">{poll.question}</h3>
              <div className="space-y-2">
                {poll.options.map((opt) => {
                  const pct = Math.round((opt.votes / poll.total_votes) * 100);
                  return (
                    <div
                      key={opt.id}
                      className="p-2.5 rounded bg-[#191D25] border border-[#303640] text-xs flex justify-between items-center"
                    >
                      <span className="text-white font-medium">{opt.text}</span>
                      <span className="font-mono font-bold text-[#F59E0B]">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#303640] flex justify-between items-center text-xs text-[#A3A8B3]">
              <span>Active Community Poll (Demo Mode)</span>
              <button
                onClick={() => setPolls(polls.filter((p) => p.id !== poll.id))}
                className="text-[#A3A8B3] hover:text-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { FanPoll } from "@/types";
import { Vote, CheckCircle2, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function PollWidget({ poll }: { poll: FanPoll }) {
  const { language, t } = useLanguage();
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [pollData, setPollData] = useState<FanPoll>(poll);

  const storageKey = `cricket_hustle_poll_${poll.id}`;

  useEffect(() => {
    try {
      const savedVote = localStorage.getItem(storageKey);
      if (savedVote) {
        setSelectedOption(savedVote);
        setHasVoted(true);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  const handleVote = (optionId: string) => {
    if (hasVoted) return;

    setSelectedOption(optionId);
    setHasVoted(true);
    try {
      localStorage.setItem(storageKey, optionId);
    } catch {
      // ignore
    }

    setPollData((prev) => {
      const updatedOptions = prev.options.map((opt) =>
        opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
      );
      return {
        ...prev,
        total_votes: prev.total_votes + 1,
        options: updatedOptions,
      };
    });
  };

  const question = (language === "hi" && pollData.question_hi) ? pollData.question_hi : pollData.question;

  return (
    <div className="rounded-2xl p-6 bg-[#20242C] border border-[#303640] relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#F59E0B] bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
          <Vote className="w-3 h-3" />
          {t("section_fan_polls")}
        </span>
        <span className="text-[11px] text-[#A3A8B3] font-mono">
          {pollData.total_votes.toLocaleString()} Votes
        </span>
      </div>

      <h3 className="font-heading font-bold text-base sm:text-lg text-white mb-4 leading-snug">
        {question}
      </h3>

      {/* Poll Options */}
      <div className="space-y-2.5">
        {pollData.options.map((option) => {
          const optText = (language === "hi" && option.text_hi) ? option.text_hi : option.text;
          const percentage = Math.round(
            (option.votes / (pollData.total_votes || 1)) * 100
          );
          const isSelected = selectedOption === option.id;

          return (
            <button
              key={option.id}
              onClick={() => handleVote(option.id)}
              disabled={hasVoted}
              className={`w-full text-left relative p-3 rounded-lg border transition-all overflow-hidden ${
                hasVoted
                  ? isSelected
                    ? "border-[#E53935] bg-[#191D25]"
                    : "border-[#303640] bg-[#111318]"
                  : "border-[#303640] bg-[#191D25] hover:border-[#E53935] hover:bg-[#15181F]"
              }`}
            >
              {/* Progress bar background on vote */}
              {hasVoted && (
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-700 ${
                    isSelected ? "bg-[#E53935]/25" : "bg-[#303640]/40"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              )}

              <div className="relative flex items-center justify-between text-xs sm:text-sm font-semibold z-10">
                <span className="flex items-center gap-2 text-white">
                  {hasVoted && isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-[#E53935] shrink-0" />
                  )}
                  <span>{optText}</span>
                </span>
                {hasVoted && (
                  <span className="font-mono font-bold text-white shrink-0 ml-2">
                    {percentage}%
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Demo disclaimer */}
      <div className="mt-4 pt-3 border-t border-[#303640] flex items-center justify-between text-[11px] text-[#A3A8B3]">
        <span className="flex items-center gap-1 text-[10px] text-[#A3A8B3]">
          <ShieldAlert className="w-3 h-3 text-[#F59E0B]" />
          Demo Fan Pulse (Local State)
        </span>
        {hasVoted && (
          <span className="text-emerald-400 font-bold text-[10px]">
            ✓ {t("voted")}
          </span>
        )}
      </div>
    </div>
  );
}

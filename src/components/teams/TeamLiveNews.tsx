"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Radio } from "lucide-react";
import type { LiveNewsItem } from "@/app/api/live-news/route";

export function TeamLiveNews({ teamCode, teamName }: { teamCode: string; teamName: string }) {
  const [items, setItems] = useState<LiveNewsItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/live-news")
      .then((r) => r.json())
      .then((data) => {
        if (!active || !Array.isArray(data.items)) return;
        const code = teamCode.toLowerCase();
        const firstWord = teamName.toLowerCase().split(" ")[0];
        const matched = (data.items as LiveNewsItem[]).filter((i) => {
          const t = `${i.title} ${i.summary}`.toLowerCase();
          return t.includes(code) || t.includes(firstWord);
        });
        setItems((matched.length > 0 ? matched : data.items).slice(0, 3));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [teamCode, teamName]);

  if (items.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-extrabold font-heading text-[#111827] flex items-center gap-2">
        <Radio className="w-5 h-5 text-[#F04438]" />
        Latest Cricket Headlines
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group editorial-card rounded-xl p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="text-[10px] font-bold uppercase text-[#F04438]">{item.source}</div>
              <h3 className="font-heading text-sm font-bold text-[#111827] group-hover:text-[#F04438] mt-1 line-clamp-2 transition-colors">
                {item.title}
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-[#64748B] group-hover:text-[#111827] inline-flex items-center gap-1">
              Read story <ExternalLink className="w-3 h-3" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

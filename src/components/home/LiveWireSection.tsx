"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Radio } from "lucide-react";
import type { LiveNewsItem } from "@/app/api/live-news/route";

export function LiveWireSection() {
  const [items, setItems] = useState<LiveNewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/live-news")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.items)) {
          setItems(data.items.slice(0, 6));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading || items.length === 0) return null;

  return (
    <section className="rounded-2xl bg-[#191D25] border border-[#303640] p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-[#E53935] animate-pulse" />
          <h2 className="text-base sm:text-lg font-extrabold font-heading text-white uppercase tracking-wide">
            Live Cricket Wire (Today)
          </h2>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
          Auto-Updated • Free RSS
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group p-4 rounded-xl bg-[#111318] border border-[#303640] hover:border-[#E53935] transition-colors flex flex-col justify-between gap-2"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase">
                <span className="text-[#F59E0B]">{item.category}</span>
                <span className="text-[#A3A8B3]">{item.source}</span>
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-[#E53935] transition-colors line-clamp-2">
                {item.title}
              </h3>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#A3A8B3] pt-1">
              <span>{new Date(item.publishedAt).toLocaleDateString()}</span>
              <span className="inline-flex items-center gap-1 group-hover:text-white">
                Read <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

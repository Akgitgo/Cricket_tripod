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
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-[#F04438]" />
          <h2 className="text-lg sm:text-xl font-extrabold font-heading text-[#111827]">
            Latest Headlines Today
          </h2>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#159B68] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
          Live Wire
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group editorial-card rounded-xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className="text-[#F04438]">{item.category.replace("-", " ")}</span>
                <span className="text-[#64748B]">{item.source}</span>
              </div>
              <h3 className="font-heading text-sm font-bold text-[#111827] group-hover:text-[#F04438] transition-colors line-clamp-2 leading-snug">
                {item.title}
              </h3>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-2 border-t border-[#F1F5F9]">
              <span>{new Date(item.publishedAt).toLocaleDateString()}</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#111827] group-hover:text-[#F04438]">
                Read <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

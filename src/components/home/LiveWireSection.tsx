"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Radio } from "lucide-react";
import type { LiveNewsItem } from "@/app/api/live-news/route";
import { EditorialImage } from "@/components/common/EditorialImage";

function fallbackForCategory(cat: LiveNewsItem["category"]) {
  if (cat === "ipl") return "/images/hero-ipl-stadium.jpg";
  if (cat === "team-india") return "/images/team-india-action.jpg";
  return "/images/cricket-tactics-ball.jpg";
}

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
            Latest Cricket Headlines
          </h2>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#159B68] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
          Live Updates
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group editorial-card rounded-xl overflow-hidden flex flex-col justify-between"
          >
            <div className="relative">
              <EditorialImage
                src={item.image}
                alt={item.title}
                fallbackSrc={fallbackForCategory(item.category)}
                aspectClass="aspect-[16/9]"
                className="group-hover:scale-105"
              />
              <span className="absolute top-2.5 left-2.5 bg-white/95 text-[#F04438] text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                {item.category.replace("-", " ")}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <h3 className="font-heading text-sm font-extrabold text-[#111827] group-hover:text-[#F04438] transition-colors line-clamp-2 leading-snug">
                {item.title}
              </h3>

              <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-2 border-t border-[#F1F5F9]">
                <span>
                  {item.source} • {new Date(item.publishedAt).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#111827] group-hover:text-[#F04438]">
                  Read <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { Tv, ExternalLink, Youtube } from "lucide-react";
import { MOCK_VIDEOS } from "@/data/mockVideos";
import { VideoCard } from "@/components/cards/VideoCard";
import { SITE_CONFIG } from "@/config/site";
import type { CricketVideo } from "@/types";

export default function VideosPage() {
  const [selectedTab, setSelectedTab] = useState<string>("all");
  const [liveVideos, setLiveVideos] = useState<CricketVideo[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/live-videos")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setLiveVideos(data.items as CricketVideo[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allVideos = liveVideos.length > 0 ? liveVideos : MOCK_VIDEOS;

  const filteredVideos = allVideos.filter((vid) => {
    if (selectedTab === "all") return true;
    if (selectedTab === "shorts") return vid.type === "short";
    if (selectedTab === "podcasts") return vid.type === "podcast";
    if (selectedTab === "analysis") return vid.category === "analysis";
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 bg-[#F04438] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded">
            <Tv className="w-3.5 h-3.5" /> Video Hub
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-[#111827]">
            Cricket Videos, Shorts & Analysis
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Match breakdowns, auction reactions, trade talks, and tactical explainers.
          </p>
        </div>

        <a
          href={SITE_CONFIG.youtubeChannel.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-[#111827] hover:bg-[#F04438] text-white font-bold text-xs px-5 py-3 rounded-lg transition-colors shrink-0"
        >
          <Youtube className="w-4 h-4" />
          <span>{SITE_CONFIG.youtubeChannel.name}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {[
          { id: "all", label: "All Videos" },
          { id: "shorts", label: "Shorts" },
          { id: "podcasts", label: "Podcasts" },
          { id: "analysis", label: "Analysis" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
              selectedTab === tab.id
                ? "bg-[#111827] text-white"
                : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVideos.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </div>
  );
}

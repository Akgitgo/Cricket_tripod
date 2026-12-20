"use client";

import React, { useEffect, useState } from "react";
import { MOCK_VIDEOS } from "@/data/mockVideos";
import { VideoCard } from "@/components/cards/VideoCard";
import { Tv, Youtube, ExternalLink } from "lucide-react";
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Page Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#E53935] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <Tv className="w-3.5 h-3.5" />
              Hustle Video Hub
            </span>
            <span className="text-xs text-[#A3A8B3]">YouTube Integration</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
            Cricket Videos, Shorts & Tactical Podcasts
          </h1>
          <p className="text-xs sm:text-sm text-[#A3A8B3] leading-relaxed">
            Watch frame-by-frame Hawkeye bowling physics, live auction reactions, trade roundtables, and 60-second batting breakdowns.
          </p>
        </div>

        {/* Channel Link */}
        <div className="p-4 rounded-xl bg-[#191D25] border border-[#303640] flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#A3A8B3] block">
              Official YouTube Partner Channel
            </span>
            <span className="font-heading font-black text-sm text-white block">
              {SITE_CONFIG.youtubeChannel.name} ({SITE_CONFIG.youtubeChannel.handle})
            </span>
          </div>
          <a
            href={SITE_CONFIG.youtubeChannel.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 bg-[#E53935] hover:bg-[#C62828] text-white font-bold text-xs px-4 py-2 rounded transition-colors shrink-0"
          >
            <Youtube className="w-4 h-4 fill-white" />
            <span>Open Channel</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center gap-2 border-b border-[#303640] pb-3 overflow-x-auto">
        {[
          { id: "all", label: "All Videos" },
          { id: "shorts", label: "YouTube Shorts (60s)" },
          { id: "podcasts", label: "Tactical Podcasts" },
          { id: "analysis", label: "Pitch & Biomechanics" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-4 py-2 rounded text-xs font-bold transition-all whitespace-nowrap ${
              selectedTab === tab.id
                ? "bg-[#E53935] text-white"
                : "bg-[#20242C] text-[#A3A8B3] hover:text-white hover:bg-[#191D25]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Videos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVideos.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </div>
  );
}

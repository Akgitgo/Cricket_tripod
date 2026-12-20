"use client";

import React from "react";
import { Play } from "lucide-react";
import { CricketVideo } from "@/types";
import { EditorialImage } from "@/components/common/EditorialImage";

export function VideoCard({ video }: { video: CricketVideo }) {
  const youtubeUrl = `https://www.youtube.com/watch?v=${video.youtube_id}`;

  return (
    <a
      href={youtubeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group editorial-card rounded-xl overflow-hidden flex flex-col h-full"
    >
      <div className="relative">
        <EditorialImage
          src={video.thumbnail}
          alt={video.title}
          fallbackSrc="/images/hero-ipl-stadium.jpg"
          aspectClass="aspect-[16/9]"
          className="group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
          <span className="w-12 h-12 rounded-full bg-[#F04438] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </span>
        </div>
        <span className="absolute bottom-2.5 right-2.5 bg-[#111827]/90 text-white text-[10px] font-bold px-2 py-0.5 rounded">
          {video.duration}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#F04438]">
            {video.category.replace("-", " ")}
          </span>
          <h3 className="font-heading font-bold text-sm sm:text-base text-[#111827] mt-1 line-clamp-2 group-hover:text-[#F04438] transition-colors">
            {video.title}
          </h3>
        </div>
        <div className="text-[11px] text-[#64748B] flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
          <span>{video.views} views</span>
          <span className="font-semibold text-[#111827]">Watch on YouTube</span>
        </div>
      </div>
    </a>
  );
}

"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CricketVideo } from "@/types";
import { Play, Eye, X } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";

export function VideoCard({ video }: { video: CricketVideo }) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <>
      <div className="flex flex-col rounded-xl overflow-hidden bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all card-hover group">
        <div
          onClick={() => setIsPlaying(true)}
          className="relative aspect-video w-full overflow-hidden bg-[#111318] cursor-pointer"
        >
          <Image
            src={video.thumbnail}
            alt={video.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 400px"
          />
          <div className="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition-colors flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-[#E53935] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5 fill-white ml-0.5" />
            </div>
          </div>
          <div className="absolute bottom-2.5 right-2.5 bg-black/85 text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded">
            {video.duration}
          </div>
          <div className="absolute top-2.5 left-2.5">
            <span className="bg-[#111318]/90 text-[10px] font-bold uppercase px-2 py-0.5 rounded text-white border border-[#303640]">
              {video.type}
            </span>
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E53935] mb-1 block">
              {video.category.replace("-", " ")}
            </span>
            <h3
              onClick={() => setIsPlaying(true)}
              className="text-sm font-bold font-heading text-white hover:text-[#E53935] transition-colors line-clamp-2 cursor-pointer leading-snug"
            >
              {video.title}
            </h3>
          </div>
          <div className="flex items-center justify-between text-xs text-[#A3A8B3] mt-3 pt-2.5 border-t border-[#303640]">
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {video.views} views
            </span>
            <span>{formatTimeAgo(video.published_at)}</span>
          </div>
        </div>
      </div>

      {/* Video Modal Player */}
      {isPlaying && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl bg-[#20242C] rounded-2xl overflow-hidden border border-[#303640] shadow-2xl">
            <div className="flex items-center justify-between p-3.5 bg-[#191D25] border-b border-[#303640]">
              <h4 className="text-sm font-bold text-white truncate pr-4">
                {video.title}
              </h4>
              <button
                onClick={() => setIsPlaying(false)}
                className="p-1 rounded text-[#A3A8B3] hover:text-white hover:bg-[#303640]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${video.youtube_id}?autoplay=1`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

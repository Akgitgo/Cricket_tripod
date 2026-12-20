"use client";

import React from "react";
import Image from "next/image";
import { Upload, Image as ImageIcon } from "lucide-react";

export default function AdminMediaPage() {
  const mediaItems = [
    { name: "mega-auction-jeddah.jpg", size: "2.4 MB", url: "/images/hero-ipl-stadium.jpg" },
    { name: "bumrah-yorker-seam.jpg", size: "1.8 MB", url: "/images/cricket-tactics-ball.jpg" },
    { name: "gautam-gambhir-tactics.jpg", size: "3.1 MB", url: "/images/team-india-action.jpg" },
    { name: "chinnaswamy-night-crowd.jpg", size: "4.0 MB", url: "/images/hero-ipl-stadium.jpg" },
    { name: "jaiswal-cover-drive.jpg", size: "2.2 MB", url: "/images/cricket-auction-stage.jpg" },
    { name: "starc-fast-spell.jpg", size: "1.5 MB", url: "/images/team-india-action.jpg" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            Media & Photography Asset Vault
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Cloud media storage ready for Supabase Storage buckets (covers, player portraits, banners).
          </p>
        </div>
        <button
          onClick={() => alert("Supabase Storage integration will connect in Phase 2!")}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded transition-colors self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Image Asset</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {mediaItems.map((item, idx) => (
          <div
            key={idx}
            className="group rounded-xl overflow-hidden bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all"
          >
            <div className="relative aspect-square w-full bg-[#111318]">
              <Image
                src={item.url}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform"
                sizes="200px"
              />
            </div>
            <div className="p-2.5">
              <p className="text-xs font-semibold text-white truncate">{item.name}</p>
              <p className="text-[10px] text-[#A3A8B3]">{item.size}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

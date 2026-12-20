"use client";

import React, { useState } from "react";
import { Share2, Bookmark, Check } from "lucide-react";

export function ArticleActions({ title, url }: { title: string; url?: string }) {
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      alert("Article link ready to share!");
    }
  };

  const handleBookmark = () => {
    setBookmarked(!bookmarked);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleShare}
        className="p-2 bg-[#20242C] hover:bg-[#E53935] hover:text-white text-[#A3A8B3] rounded transition-colors"
        title="Share Story"
        aria-label="Share"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
      </button>
      <button
        onClick={handleBookmark}
        className={`p-2 rounded transition-colors ${
          bookmarked
            ? "bg-[#E53935] text-white"
            : "bg-[#20242C] hover:bg-[#E53935] hover:text-white text-[#A3A8B3]"
        }`}
        title="Save Story"
        aria-label="Bookmark"
      >
        <Bookmark className="w-4 h-4" />
      </button>
    </div>
  );
}

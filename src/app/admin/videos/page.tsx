"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MOCK_VIDEOS } from "@/data/mockVideos";
import { CricketVideo } from "@/types";
import { Plus, Trash2, X } from "lucide-react";

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<CricketVideo[]>(MOCK_VIDEOS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [youtubeId, setYoutubeId] = useState("");
  const [type, setType] = useState<any>("long");
  const [category, setCategory] = useState<any>("analysis");
  const [duration, setDuration] = useState("15:00");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newVideo: CricketVideo = {
      id: `vid-${Date.now()}`,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      youtube_id: youtubeId || "dQw4w9WgXcQ",
      type,
      category,
      thumbnail: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=800&auto=format&fit=crop",
      duration,
      views: "1.2K",
      published_at: new Date().toISOString(),
      description: "Cricket Hustle exclusive video.",
      is_sample: true,
    };
    setVideos([newVideo, ...videos]);
    setIsModalOpen(false);
    setTitle("");
    setYoutubeId("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            YouTube & Video Production Desk
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Embed YouTube episodes, shorts, tactical pitch breakdowns, and podcasts.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Upload / Embed Video</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map((vid) => (
          <div
            key={vid.id}
            className="p-4 rounded-xl bg-[#20242C] border border-[#303640] flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-video rounded-lg overflow-hidden bg-[#111318] mb-3">
                <Image
                  src={vid.thumbnail}
                  alt={vid.title}
                  fill
                  className="object-cover"
                  sizes="300px"
                />
                <span className="absolute bottom-2 right-2 bg-black/80 font-mono text-[10px] text-white px-1.5 py-0.5 rounded">
                  {vid.duration}
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase text-[#E53935] block mb-1">
                {vid.category} • {vid.type}
              </span>
              <h3 className="text-sm font-bold text-white line-clamp-2">{vid.title}</h3>
            </div>
            <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#303640] text-xs text-[#A3A8B3]">
              <span>{vid.views} views</span>
              <button
                onClick={() => setVideos(videos.filter((v) => v.id !== vid.id))}
                className="text-[#A3A8B3] hover:text-rose-400 p-1"
                title="Remove video"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#20242C] border border-[#303640] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#303640] mb-4">
              <h3 className="font-heading font-bold text-white">Embed New Video</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#A3A8B3] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="block text-white font-bold mb-1">Video Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bumrah Biomechanics Breakdown"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded p-2 text-white"
                />
              </div>
              <div>
                <label className="block text-white font-bold mb-1">YouTube Video ID</label>
                <input
                  type="text"
                  placeholder="e.g. dQw4w9WgXcQ"
                  value={youtubeId}
                  onChange={(e) => setYoutubeId(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded p-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-white font-bold mb-1">Format</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2 text-white"
                  >
                    <option value="long">Long Video</option>
                    <option value="short">YouTube Short</option>
                    <option value="podcast">Podcast</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white font-bold mb-1">Duration</label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-[#191D25] text-white rounded font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#E53935] hover:bg-[#C62828] text-white rounded font-bold"
                >
                  Embed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

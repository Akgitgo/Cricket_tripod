"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { Article } from "@/types";
import { formatTimeAgo } from "@/lib/utils";
import { Plus, Search, Trash2, Eye, X } from "lucide-react";

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>(MOCK_ARTICLES);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Article Form State
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("ipl");
  const [newSummary, setNewSummary] = useState("");
  const [newContent, setNewContent] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);

  const filtered = articles.filter((art) => {
    const matchSearch =
      art.title.toLowerCase().includes(search.toLowerCase()) ||
      art.summary.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      selectedCategory === "all" || art.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const slug = newTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const newArt: Article = {
      id: `art-${Date.now()}`,
      title: newTitle,
      slug: slug || `article-${Date.now()}`,
      summary: newSummary || "Exclusive editorial report from the Cricket Hustle newsroom.",
      content: newContent || "Full article text prepared for Supabase storage.",
      category: newCategory as any,
      tags: ["Cricket", "Exclusive"],
      cover_image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=1200&auto=format&fit=crop",
      author: {
        id: "auth-1",
        name: "Arjun Venkat",
        role: "Chief Cricket Editor",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
      },
      reading_time_mins: 4,
      published_at: new Date().toISOString(),
      is_breaking: isBreaking,
      is_sample: true,
      views_count: 1,
      likes_count: 0,
    };

    setArticles([newArt, ...articles]);
    setIsModalOpen(false);
    setNewTitle("");
    setNewSummary("");
    setNewContent("");
    setIsBreaking(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this story from the mock list?")) {
      setArticles(articles.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            Article Management System
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Create, edit, classify, and publish editorial articles across all desks.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Compose New Story</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-[#20242C] border border-[#303640]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#A3A8B3] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search stories by title or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#111318] border border-[#303640] rounded pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {["all", "ipl", "team-india", "opinions", "match-analysis", "interviews"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? "bg-[#E53935] text-white"
                  : "bg-[#191D25] text-[#A3A8B3] hover:text-white"
              }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Table */}
      <div className="rounded-xl bg-[#20242C] border border-[#303640] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#191D25] text-[#A3A8B3] uppercase font-bold tracking-wider border-b border-[#303640]">
              <tr>
                <th className="p-4">Story & Headline</th>
                <th className="p-4">Category</th>
                <th className="p-4">Author</th>
                <th className="p-4">Published</th>
                <th className="p-4">Readership</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303640]">
              {filtered.map((art) => (
                <tr key={art.id} className="hover:bg-[#191D25] transition-colors">
                  <td className="p-4 min-w-[280px]">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-10 rounded overflow-hidden bg-[#111318] shrink-0 border border-[#303640]">
                        <Image
                          src={art.cover_image}
                          alt={art.title}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white hover:text-[#E53935] transition-colors line-clamp-1">
                          {art.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#A3A8B3]">
                          <span>{art.reading_time_mins} min</span>
                          {art.is_breaking && (
                            <span className="text-[#E53935] font-bold">⚡ Breaking Wire</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="bg-[#191D25] text-white border border-[#303640] px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                      {art.category}
                    </span>
                  </td>
                  <td className="p-4 text-white font-medium">{art.author.name}</td>
                  <td className="p-4 text-[#A3A8B3]">{formatTimeAgo(art.published_at)}</td>
                  <td className="p-4 font-mono text-white">
                    {art.views_count ? `${(art.views_count / 1000).toFixed(1)}k` : "1"}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/news/${art.slug}`}
                        target="_blank"
                        className="p-1.5 text-[#A3A8B3] hover:text-white hover:bg-[#191D25] rounded"
                        title="View Live"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(art.id)}
                        className="p-1.5 text-[#A3A8B3] hover:text-rose-400 hover:bg-[#191D25] rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Article Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#20242C] border border-[#303640] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#303640] mb-4">
              <h3 className="font-heading font-bold text-lg text-white">
                Draft New Editorial Article
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#A3A8B3] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateArticle} className="space-y-4 text-xs">
              <div>
                <label className="block text-white font-bold mb-1">Headline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mega Auction Tactics: Why Franchises Are Eyeing Impact Batsmen"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-bold mb-1">Desk Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  >
                    <option value="ipl">IPL 2026</option>
                    <option value="team-india">Team India</option>
                    <option value="opinions">Opinions & Debates</option>
                    <option value="match-analysis">Match Analysis</option>
                    <option value="interviews">Interviews</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="breaking"
                    checked={isBreaking}
                    onChange={(e) => setIsBreaking(e.target.checked)}
                    className="w-4 h-4 accent-[#E53935]"
                  />
                  <label htmlFor="breaking" className="text-white font-bold">
                    Mark as Breaking Wire
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Deck / Summary</label>
                <textarea
                  rows={2}
                  placeholder="1-2 sentences summarizing the story hook for cards and social shares..."
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1">Story Content (Markdown supported)</label>
                <textarea
                  rows={6}
                  placeholder="Write the full report..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935] font-mono"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#303640]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[#191D25] hover:bg-[#111318] text-[#A3A8B3] hover:text-white rounded font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E53935] hover:bg-[#C62828] text-white rounded font-bold shadow"
                >
                  Publish Story
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

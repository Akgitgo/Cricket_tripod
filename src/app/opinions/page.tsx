"use client";

import React from "react";
import { MessageSquareQuote } from "lucide-react";
import { MOCK_ARTICLES, MOCK_AUTHORS } from "@/data/mockArticles";
import { NewsCard } from "@/components/cards/NewsCard";

export default function OpinionsPage() {
  const opinionArticles = MOCK_ARTICLES.filter(
    (a) => a.category === "opinions" || a.category === "match-analysis"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-2">
        <span className="inline-flex items-center gap-1.5 bg-[#F04438] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded">
          <MessageSquareQuote className="w-3.5 h-3.5" />
          The Press Box
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-[#111827]">
          Opinions, Columnists & Tactical Debates
        </h1>
        <p className="text-sm text-[#64748B] max-w-2xl leading-relaxed">
          Long-form columns, data-backed arguments, and sharp cricket commentary from the Cricket Hustle newsroom.
        </p>
      </div>

      {/* Columnists */}
      <section className="space-y-4">
        <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#64748B]">
          Featured Columnists
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.values(MOCK_AUTHORS).map((author) => (
            <div key={author.id} className="editorial-card rounded-xl p-5 flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={author.avatar}
                alt={author.name}
                className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0] shrink-0"
              />
              <div>
                <h3 className="font-heading font-extrabold text-sm text-[#111827]">
                  {author.name}
                </h3>
                <span className="text-[11px] text-[#F04438] font-bold block mb-1">
                  {author.role}
                </span>
                <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">{author.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-extrabold font-heading text-[#111827]">
          Latest Debates & Analysis
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opinionArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </section>
    </div>
  );
}

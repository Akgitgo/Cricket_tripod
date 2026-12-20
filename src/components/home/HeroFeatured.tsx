"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Article } from "@/types";
import { formatTimeAgo } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { EditorialImage } from "@/components/common/EditorialImage";

interface HeroFeaturedProps {
  leadStory: Article;
  secondaryStories: Article[];
}

export function HeroFeatured({ leadStory, secondaryStories }: HeroFeaturedProps) {
  const { language } = useLanguage();

  const leadTitle = language === "hi" && leadStory.title_hi ? leadStory.title_hi : leadStory.title;
  const leadSummary =
    language === "hi" && leadStory.summary_hi ? leadStory.summary_hi : leadStory.summary;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Lead Story (8 cols) */}
      <Link
        href={`/news/${leadStory.slug}`}
        className="lg:col-span-8 group editorial-card rounded-2xl overflow-hidden flex flex-col"
      >
        <div className="relative">
          <EditorialImage
            src={leadStory.cover_image}
            alt={leadTitle}
            aspectClass="aspect-[16/9]"
            className="group-hover:scale-[1.03]"
            priority
          />
          <span className="absolute top-4 left-4 bg-[#F04438] text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-md shadow-sm">
            {leadStory.category.replace("-", " ")}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-3">
          <h1 className="font-heading font-extrabold text-2xl sm:text-4xl text-[#111827] leading-[1.15] group-hover:text-[#F04438] transition-colors">
            {leadTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed line-clamp-2">
            {leadSummary}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F1F5F9]">
            <div className="flex items-center gap-2.5 text-xs text-[#64748B]">
              <span className="font-bold text-[#111827]">{leadStory.author.name}</span>
              <span>•</span>
              <span>{formatTimeAgo(leadStory.published_at)}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {leadStory.reading_time_mins} min read
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F04438]">
              Read story <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </Link>

      {/* Secondary Trending Column (4 cols) */}
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b-2 border-[#111827]">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#111827]">
            Top Stories
          </h2>
          <span className="text-[11px] font-semibold text-[#F04438]">Trending</span>
        </div>

        <div className="divide-y divide-[#E2E8F0] bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          {secondaryStories.map((story) => {
            const title = language === "hi" && story.title_hi ? story.title_hi : story.title;
            return (
              <Link
                key={story.id}
                href={`/news/${story.slug}`}
                className="group p-4 flex items-start gap-3.5 hover:bg-[#F8FAFC] transition-colors"
              >
                <div className="w-24 shrink-0 rounded-lg overflow-hidden">
                  <EditorialImage
                    src={story.cover_image}
                    alt={title}
                    aspectClass="aspect-[4/3]"
                    className="group-hover:scale-105"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F04438]">
                    {story.category.replace("-", " ")}
                  </span>
                  <h3 className="font-heading font-bold text-sm text-[#111827] leading-snug line-clamp-2 group-hover:text-[#F04438] transition-colors">
                    {title}
                  </h3>
                  <div className="text-[11px] text-[#64748B]">
                    {formatTimeAgo(story.published_at)} • {story.reading_time_mins}m
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

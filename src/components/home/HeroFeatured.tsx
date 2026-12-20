"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Article } from "@/types";
import { formatTimeAgo } from "@/lib/utils";
import { Badge } from "@/components/common/Badge";
import { Clock, ArrowRight, Flame } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface HeroFeaturedProps {
  leadStory: Article;
  secondaryStories: Article[];
}

export function HeroFeatured({ leadStory, secondaryStories }: HeroFeaturedProps) {
  const { language, t } = useLanguage();

  const leadTitle = (language === "hi" && leadStory.title_hi) ? leadStory.title_hi : leadStory.title;
  const leadSummary = (language === "hi" && leadStory.summary_hi) ? leadStory.summary_hi : leadStory.summary;

  return (
    <section className="py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Lead Story (Takes 7 columns on desktop) */}
        <div className="lg:col-span-7 xl:col-span-8">
          <Link
            href={`/news/${leadStory.slug}`}
            className="group relative block rounded-2xl overflow-hidden bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all h-[400px] sm:h-[460px] md:h-[500px]"
          >
            {/* Background Image */}
            <Image
              src={leadStory.cover_image}
              alt={leadTitle}
              fill
              priority
              className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-[0.75] group-hover:brightness-[0.85]"
              sizes="(max-width: 1024px) 100vw, 65vw"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-[#111318]/60 to-transparent" />

            {/* Top Badges */}
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2 z-10">
              <span className="bg-[#E53935] text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded shadow flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 fill-current" />
                {t("section_hero")}
              </span>
              <span className="bg-[#111318]/80 text-[#A3A8B3] text-[11px] font-bold uppercase px-2.5 py-1 rounded border border-[#303640]">
                {leadStory.category}
              </span>
            </div>

            {/* Bottom Content Area */}
            <div className="absolute bottom-0 inset-x-0 p-5 sm:p-8 z-10 flex flex-col justify-end">
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold font-heading text-white group-hover:text-[#E53935] transition-colors leading-tight mb-3">
                {leadTitle}
              </h1>

              <p className="text-xs sm:text-sm text-[#A3A8B3] line-clamp-2 sm:line-clamp-3 mb-4 leading-relaxed max-w-3xl">
                {leadSummary}
              </p>

              <div className="flex items-center justify-between text-xs text-[#A3A8B3] pt-3 border-t border-[#303640]">
                <div className="flex items-center gap-3">
                  <div className="relative w-6 h-6 rounded-full overflow-hidden border border-[#303640]">
                    <Image
                      src={leadStory.author.avatar}
                      alt={leadStory.author.name}
                      fill
                      className="object-cover"
                      sizes="24px"
                    />
                  </div>
                  <span className="text-white font-medium">{leadStory.author.name}</span>
                  <span>•</span>
                  <span>{formatTimeAgo(leadStory.published_at)}</span>
                </div>
                <div className="flex items-center gap-1 text-[#E53935] font-bold text-xs">
                  <span>{t("read_more")}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Secondary Story Column (Takes 5 columns on desktop) */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#303640]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#E53935]" />
              Editor&apos;s Radar
            </h2>
            <Link
              href="/ipl"
              className="text-xs text-[#A3A8B3] hover:text-white transition-colors"
            >
              {t("view_all")} →
            </Link>
          </div>

          <div className="flex-1 flex flex-col gap-3 justify-between">
            {secondaryStories.slice(0, 3).map((article, idx) => {
              const secTitle = (language === "hi" && article.title_hi) ? article.title_hi : article.title;
              return (
                <Link
                  key={article.id}
                  href={`/news/${article.slug}`}
                  className="group relative flex gap-3.5 p-3 rounded-xl bg-[#20242C] hover:bg-[#191D25] border border-[#303640] hover:border-[#E53935] transition-all card-hover"
                >
                  <div className="relative w-28 h-24 shrink-0 rounded-lg overflow-hidden bg-[#191D25]">
                    <Image
                      src={article.cover_image}
                      alt={secTitle}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="112px"
                    />
                    <div className="absolute top-1.5 left-1.5">
                      <span className="bg-[#111318]/80 text-[9px] font-bold uppercase text-white px-1.5 py-0.5 rounded">
                        #{idx + 1}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      <span className="text-[10px] font-bold text-[#E53935] uppercase tracking-wider block mb-1">
                        {article.category}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold font-heading text-white group-hover:text-[#E53935] transition-colors line-clamp-2 leading-snug">
                        {secTitle}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#A3A8B3] pt-1">
                      <span>{article.author.name}</span>
                      <span>{formatTimeAgo(article.published_at)}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

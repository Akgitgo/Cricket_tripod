"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Article } from "@/types";
import { formatTimeAgo } from "@/lib/utils";
import { Badge } from "@/components/common/Badge";
import { Clock, Eye, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface NewsCardProps {
  article: Article;
  variant?: "standard" | "compact" | "horizontal" | "hero";
}

export function NewsCard({ article, variant = "standard" }: NewsCardProps) {
  const { language } = useLanguage();

  const title = (language === "hi" && article.title_hi) ? article.title_hi : article.title;
  const summary = (language === "hi" && article.summary_hi) ? article.summary_hi : article.summary;

  if (variant === "compact") {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="group flex gap-3 p-2.5 rounded bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all"
      >
        <div className="relative w-20 h-16 shrink-0 rounded overflow-hidden bg-[#191D25]">
          <Image
            src={article.cover_image}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="80px"
          />
        </div>
        <div className="flex-1 flex flex-col justify-between">
          <h4 className="text-xs font-bold text-white group-hover:text-[#E53935] transition-colors line-clamp-2 leading-snug">
            {title}
          </h4>
          <div className="flex items-center gap-2 text-[10px] text-[#A3A8B3]">
            <span className="uppercase text-[#E53935] font-bold">
              {article.category}
            </span>
            <span>•</span>
            <span>{formatTimeAgo(article.published_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "horizontal") {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="group grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 rounded-xl bg-[#20242C] hover:bg-[#191D25] border border-[#303640] hover:border-[#E53935] transition-all card-hover"
      >
        <div className="relative sm:col-span-5 h-48 sm:h-auto min-h-[160px] rounded-lg overflow-hidden bg-[#191D25]">
          <Image
            src={article.cover_image}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 300px"
          />
          {article.is_breaking && (
            <div className="absolute top-2 left-2 z-10">
              <span className="bg-[#E53935] text-white text-[9px] font-black uppercase px-2 py-0.5 rounded shadow">
                Breaking
              </span>
            </div>
          )}
        </div>
        <div className="sm:col-span-7 flex flex-col justify-between py-1">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="red">{article.category}</Badge>
              <span className="text-[11px] text-[#A3A8B3] flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {article.reading_time_mins} min read
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold font-heading text-white group-hover:text-[#E53935] transition-colors line-clamp-2 mb-2 leading-snug">
              {title}
            </h3>
            <p className="text-xs text-[#A3A8B3] line-clamp-2 leading-relaxed mb-3">
              {summary}
            </p>
          </div>
          <div className="flex items-center justify-between text-xs text-[#A3A8B3] pt-2 border-t border-[#303640]">
            <span className="font-semibold text-white">{article.author.name}</span>
            <span>{formatTimeAgo(article.published_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  // Standard Card
  return (
    <Link
      href={`/news/${article.slug}`}
      className="group flex flex-col rounded-xl overflow-hidden bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all card-hover"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#191D25]">
        <Image
          src={article.cover_image}
          alt={title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
          <Badge variant="charcoal" className="bg-[#111318]/90">
            {article.category}
          </Badge>
          {article.is_trending && (
            <span className="bg-[#F59E0B] text-black font-extrabold text-[9px] uppercase px-1.5 py-0.5 rounded flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              Hot
            </span>
          )}
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold font-heading text-white group-hover:text-[#E53935] transition-colors line-clamp-2 mb-2 leading-snug">
            {title}
          </h3>
          <p className="text-xs text-[#A3A8B3] line-clamp-2 leading-relaxed mb-4">
            {summary}
          </p>
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#A3A8B3] pt-3 border-t border-[#303640]">
          <span className="text-white font-semibold">{article.author.name}</span>
          <div className="flex items-center gap-2">
            <span>{formatTimeAgo(article.published_at)}</span>
            {article.views_count && (
              <span className="hidden sm:inline-flex items-center gap-0.5 text-[#A3A8B3]">
                <Eye className="w-3 h-3" />
                {(article.views_count / 1000).toFixed(0)}k
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

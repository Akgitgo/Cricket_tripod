"use client";

import React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Article } from "@/types";
import { formatTimeAgo } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { EditorialImage } from "@/components/common/EditorialImage";

interface NewsCardProps {
  article: Article;
  variant?: "default" | "compact" | "horizontal";
}

export function NewsCard({ article, variant = "default" }: NewsCardProps) {
  const { language } = useLanguage();
  const title = language === "hi" && article.title_hi ? article.title_hi : article.title;
  const summary = language === "hi" && article.summary_hi ? article.summary_hi : article.summary;

  if (variant === "horizontal" || variant === "compact") {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="group editorial-card rounded-xl p-3 flex items-start gap-3.5"
      >
        <div className="w-24 sm:w-28 shrink-0 rounded-lg overflow-hidden">
          <EditorialImage
            src={article.cover_image}
            alt={title}
            aspectClass="aspect-[4/3]"
            className="group-hover:scale-105"
          />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#F04438]">
            {article.category.replace("-", " ")}
          </span>
          <h3 className="font-heading font-bold text-sm text-[#111827] leading-snug line-clamp-2 group-hover:text-[#F04438] transition-colors">
            {title}
          </h3>
          <div className="text-[11px] text-[#64748B]">
            {article.author.name} • {formatTimeAgo(article.published_at)}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/news/${article.slug}`}
      className="group editorial-card rounded-xl overflow-hidden flex flex-col h-full"
    >
      <div className="relative">
        <EditorialImage
          src={article.cover_image}
          alt={title}
          aspectClass="aspect-[16/10]"
          className="group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur text-[#111827] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded shadow-sm">
          {article.category.replace("-", " ")}
        </span>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <h3 className="font-heading font-extrabold text-base sm:text-lg text-[#111827] leading-snug line-clamp-2 group-hover:text-[#F04438] transition-colors">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-[#64748B] line-clamp-2 leading-relaxed">
            {summary}
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-3 border-t border-[#F1F5F9]">
          <span className="font-semibold text-[#111827] truncate">{article.author.name}</span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" />
            {article.reading_time_mins}m • {formatTimeAgo(article.published_at)}
          </span>
        </div>
      </div>
    </Link>
  );
}

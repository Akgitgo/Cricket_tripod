import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { formatTimeAgo, formatDate } from "@/lib/utils";
import { Badge } from "@/components/common/Badge";
import { NewsCard } from "@/components/cards/NewsCard";
import { ArticleActions } from "@/components/news/ArticleActions";
import { Clock, ArrowLeft, ShieldAlert } from "lucide-react";

export function generateStaticParams() {
  return MOCK_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = MOCK_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return {
      title: "Article Not Found — CRICKET HUSTLE",
    };
  }

  return {
    title: `${article.title} | CRICKET HUSTLE`,
    description: article.summary,
    openGraph: {
      title: article.title,
      description: article.summary,
      images: [{ url: article.cover_image }],
      type: "article",
      publishedTime: article.published_at,
      authors: [article.author.name],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary,
      images: [article.cover_image],
    },
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = MOCK_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = MOCK_ARTICLES.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Back Button */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A3A8B3] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Newsfeed</span>
        </Link>
      </div>

      {/* Header Info */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="red">{article.category}</Badge>
          {article.is_breaking && (
            <span className="bg-[#E53935] text-white text-[9px] font-black uppercase px-2 py-0.5 rounded">
              Breaking Wire
            </span>
          )}
          <span className="text-[#303640]">•</span>
          <span className="text-xs text-[#A3A8B3] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {article.reading_time_mins} min read
          </span>
          <span className="text-[#303640]">•</span>
          <span className="text-xs text-[#A3A8B3]">
            {formatDate(article.published_at)}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold font-heading text-white leading-tight">
          {article.title}
        </h1>

        <p className="text-base sm:text-lg text-[#A3A8B3] font-normal leading-relaxed border-l-2 border-[#E53935] pl-4">
          {article.summary}
        </p>

        {/* Author Bio Bar & Actions */}
        <div className="flex items-center justify-between py-4 border-y border-[#303640]">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-full overflow-hidden bg-[#191D25] border border-[#303640]">
              <Image
                src={article.author.avatar}
                alt={article.author.name}
                fill
                className="object-cover"
                sizes="44px"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-sm text-white">
                  {article.author.name}
                </span>
                <span className="text-[10px] text-[#A3A8B3] font-mono">
                  {article.author.twitter}
                </span>
              </div>
              <span className="text-xs text-[#A3A8B3] block">{article.author.role}</span>
            </div>
          </div>

          {/* Social Share Buttons */}
          <ArticleActions title={article.title} />
        </div>
      </header>

      {/* Featured Cover Image */}
      <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#191D25] border border-[#303640]">
        <Image
          src={article.cover_image}
          alt={article.title}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 896px) 100vw, 896px"
        />
        <div className="absolute bottom-2 right-3 text-[10px] text-[#A3A8B3] bg-[#111318]/80 px-2 py-0.5 rounded">
          Image via Editorial Press Wire / Getty Images
        </div>
      </div>

      {/* Demo Notice */}
      <div className="p-3 bg-[#191D25] rounded-lg border border-[#303640] flex items-center gap-2 text-xs text-[#F59E0B]">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>Sample Editorial: Produced for Cricket Hustle Phase 1 prototype demonstration.</span>
      </div>

      {/* Article Body Content */}
      <div className="prose prose-invert max-w-none space-y-5 text-white text-base sm:text-lg leading-relaxed">
        {article.content.split("\n\n").map((para, idx) => {
          if (para.startsWith("### ")) {
            return (
              <h3 key={idx} className="font-heading font-black text-xl sm:text-2xl text-white mt-8 mb-3">
                {para.replace("### ", "")}
              </h3>
            );
          }
          if (para.startsWith("- ") || para.startsWith("1. ")) {
            return (
              <div key={idx} className="my-4 p-4 rounded-xl bg-[#20242C] border border-[#303640] text-sm sm:text-base">
                <p className="whitespace-pre-line text-[#A3A8B3]">{para}</p>
              </div>
            );
          }
          return (
            <p key={idx} className="text-[#FFFFFF]">
              {para}
            </p>
          );
        })}
      </div>

      {/* Article Tags */}
      <div className="pt-6 border-t border-[#303640]">
        <span className="text-xs font-bold text-[#A3A8B3] uppercase tracking-wider block mb-2">
          Categorized Under:
        </span>
        <div className="flex flex-wrap gap-2">
          {article.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs bg-[#20242C] hover:bg-[#191D25] text-white border border-[#303640] px-3 py-1 rounded-full cursor-pointer transition-colors"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Related Stories */}
      <section className="pt-10 border-t border-[#303640]">
        <h3 className="text-xl font-extrabold font-heading text-white mb-6">
          More From Cricket Hustle Newsroom
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedArticles.map((rel) => (
            <NewsCard key={rel.id} article={rel} />
          ))}
        </div>
      </section>
    </article>
  );
}

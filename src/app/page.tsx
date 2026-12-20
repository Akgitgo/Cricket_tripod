"use client";

import React, { useEffect, useState } from "react";
import type { CricketVideo } from "@/types";
import Link from "next/link";
import Image from "next/image";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { MOCK_TRADES } from "@/data/mockTrades";
import { MOCK_POLLS } from "@/data/mockPolls";
import { MOCK_VIDEOS } from "@/data/mockVideos";
import { IPL_TEAMS } from "@/data/teams";
import { SITE_CONFIG } from "@/config/site";
import { MatchCentersWidget } from "@/components/home/MatchCentersWidget";
import { LiveWireSection } from "@/components/home/LiveWireSection";
import { HeroFeatured } from "@/components/home/HeroFeatured";
import { PollWidget } from "@/components/home/PollWidget";
import { NewsCard } from "@/components/cards/NewsCard";
import { TradeCard } from "@/components/cards/TradeCard";
import { VideoCard } from "@/components/cards/VideoCard";
import { useLanguage } from "@/context/LanguageContext";
import {
  Flame,
  ArrowRight,
  TrendingUp,
  Tv,
  Gavel,
  MessageSquareQuote,
  Youtube,
  Twitter,
  Instagram,
  ShieldCheck,
  CheckCircle2,
  Users,
  Trophy,
} from "lucide-react";

export default function HomePage() {
  const { language, t } = useLanguage();
  const [newsCategoryFilter, setNewsCategoryFilter] = useState<string>("all");
  const [liveVideos, setLiveVideos] = useState<CricketVideo[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/live-videos")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setLiveVideos(data.items as CricketVideo[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const leadStory = MOCK_ARTICLES[0];
  const secondaryStories = MOCK_ARTICLES.slice(1, 4);

  // Section 4: Latest News filtered
  const latestNews = MOCK_ARTICLES.filter((a) => {
    if (newsCategoryFilter === "all") return true;
    return a.category === newsCategoryFilter;
  });

  // Section 5: IPL Spotlight
  const iplSpotlight = MOCK_ARTICLES.filter((a) => a.category === "ipl").slice(0, 3);

  // Section 6: Exclusive Trade Tracker
  const featuredTrades = MOCK_TRADES.slice(0, 3);

  // Section 7: Team India Updates
  const teamIndiaArticles = MOCK_ARTICLES.filter((a) => a.category === "team-india" || a.tags.includes("Team India")).slice(0, 3);

  // Section 8: Trending Stories
  const trendingStories = MOCK_ARTICLES.filter((a) => a.is_trending).slice(0, 4);

  // Section 9: Latest Videos (live YouTube feed first)
  const featuredVideos = liveVideos.length > 0 ? liveVideos.slice(0, 3) : MOCK_VIDEOS.slice(0, 3);

  // Section 11: Fan Poll
  const activePoll = MOCK_POLLS[0];

  // Section 12: Opinions & Analysis
  const opinionsArticles = MOCK_ARTICLES.filter((a) => a.category === "opinions" || a.category === "match-analysis").slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Live Match Centers Strip */}
      <MatchCentersWidget />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        {/* LIVE RSS NEWS WIRE (TODAY) */}
        <LiveWireSection />

        {/* ============================================================== */}
        {/* SECTION 3: HERO STORY SECTION */}
        {/* ============================================================== */}
        <HeroFeatured leadStory={leadStory} secondaryStories={secondaryStories} />

        {/* ============================================================== */}
        {/* SECTION 4: LATEST CRICKET NEWS */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E53935]" />
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
                {t("section_latest_news")}
              </h2>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto">
              {[
                { id: "all", label: "All News" },
                { id: "ipl", label: "IPL 2026" },
                { id: "team-india", label: "Team India" },
                { id: "match-analysis", label: "Tactics" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setNewsCategoryFilter(tab.id)}
                  className={`px-3 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap ${
                    newsCategoryFilter === tab.id
                      ? "bg-[#E53935] text-white"
                      : "bg-[#20242C] text-[#A3A8B3] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <Link
                href="/ipl"
                className="text-xs font-bold text-[#E53935] hover:text-white ml-2 flex items-center gap-1 shrink-0"
              >
                <span>{t("view_all")}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestNews.slice(0, 6).map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 5: IPL SPOTLIGHT */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-[#E53935] font-bold text-xs uppercase tracking-wider mb-1">
                <Trophy className="w-4 h-4" />
                <span>Franchise League</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
                {t("section_ipl_spotlight")}
              </h2>
            </div>
            <Link
              href="/ipl"
              className="text-xs font-bold text-[#E53935] hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>Explore All 10 Teams →</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {iplSpotlight.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>

            {/* Franchise Quick Table */}
            <div className="lg:col-span-4 bg-[#20242C] p-5 rounded-2xl border border-[#303640] flex flex-col justify-between">
              <div>
                <h3 className="font-heading font-bold text-sm text-white mb-3">
                  Franchise Squad & Purse Board
                </h3>
                <div className="space-y-2 text-xs">
                  {IPL_TEAMS.slice(0, 5).map((team) => (
                    <div
                      key={team.id}
                      className="p-2.5 rounded bg-[#191D25] border border-[#303640] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span>{team.logo}</span>
                        <span className="font-bold text-white">{team.name}</span>
                      </div>
                      <span className="font-mono text-[#F59E0B] font-bold">
                        ₹{team.remaining_purse_cr} Cr
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                href="/ipl"
                className="mt-4 block text-center py-2 bg-[#191D25] hover:bg-[#111318] text-xs font-bold text-white rounded border border-[#303640] transition-colors"
              >
                View Full Standings & Purses
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 6: EXCLUSIVE TRADE TRACKER */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-[#E53935] font-extrabold text-xs uppercase tracking-wider mb-1">
                <Flame className="w-4 h-4 fill-current" />
                <span>Transfer Verification Desk</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
                {t("section_trade_tracker")}
              </h2>
            </div>
            <Link
              href="/trades"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#20242C] hover:bg-[#191D25] px-4 py-2 rounded border border-[#303640] transition-colors"
            >
              <span>{t("explore_trades")}</span>
              <ArrowRight className="w-4 h-4 text-[#E53935]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTrades.map((trade) => (
              <TradeCard key={trade.id} trade={trade} />
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 7: TEAM INDIA UPDATES */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-xl">🇮🇳</span>
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
                {t("section_team_india")}
              </h2>
            </div>
            <Link
              href="/team-india"
              className="text-xs font-bold text-[#E53935] hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>View All Team India News →</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teamIndiaArticles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 8: TRENDING STORIES */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-[#E53935]" />
            <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
              {t("section_trending")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trendingStories.map((article, idx) => (
              <Link
                key={article.id}
                href={`/news/${article.slug}`}
                className="p-4 rounded-xl bg-[#20242C] border border-[#303640] hover:border-[#E53935] transition-all card-hover flex flex-col justify-between"
              >
                <div>
                  <span className="font-heading font-black text-2xl text-[#E53935] block mb-2">
                    0{idx + 1}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#A3A8B3] block mb-1">
                    {article.category}
                  </span>
                  <h3 className="text-sm font-bold text-white hover:text-[#E53935] transition-colors line-clamp-2 leading-snug">
                    {language === "hi" && article.title_hi ? article.title_hi : article.title}
                  </h3>
                </div>
                <div className="mt-3 pt-2 border-t border-[#303640] text-[11px] text-[#A3A8B3]">
                  {article.reading_time_mins} min read
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 9: LATEST VIDEOS */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-[#E53935] font-bold text-xs uppercase tracking-wider mb-1">
                <Tv className="w-4 h-4" />
                <span>Original Video Shows</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
                {t("section_latest_videos")}
              </h2>
            </div>
            <Link
              href="/videos"
              className="text-xs font-bold text-[#A3A8B3] hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>Explore All Videos & Shorts →</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 10: AUCTION ROOM PROMOTIONAL SECTION */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="p-8 rounded-2xl bg-[#20242C] border border-[#303640] relative overflow-hidden">
            <div className="max-w-2xl space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F59E0B] bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20 inline-block">
                Double Entry Point
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
                Cricket Hustle Auction Room
              </h2>
              <p className="text-xs sm:text-sm text-[#A3A8B3] leading-relaxed">
                Track official IPL Mega Auction telemetry, purse deductions, and record buys, or jump into our interactive virtual fan auction simulator to test your franchise bidding tactics.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/auction"
                  className="bg-[#E53935] hover:bg-[#C62828] text-white font-bold text-xs px-5 py-2.5 rounded transition-colors flex items-center gap-2"
                >
                  <Gavel className="w-4 h-4" />
                  <span>{t("real_auction")} (Jeddah)</span>
                </Link>
                <Link
                  href="/auction/fan"
                  className="bg-[#191D25] hover:bg-[#111318] text-white font-bold text-xs px-5 py-2.5 rounded border border-[#303640] hover:border-[#E53935] transition-colors flex items-center gap-2"
                >
                  <span>{t("virtual_auction")}</span>
                  <ArrowRight className="w-4 h-4 text-[#F59E0B]" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 11: FAN POLLS */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <PollWidget poll={activePoll} />
            </div>

            <div className="lg:col-span-5 p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-3">
              <span className="text-xs font-bold text-[#E53935] uppercase tracking-wider block">
                Community Voice
              </span>
              <h3 className="font-heading font-bold text-lg text-white">
                Fan Pulse & Sentiment Intelligence
              </h3>
              <p className="text-xs text-[#A3A8B3] leading-relaxed">
                Cricket Hustle tracks reader sentiment across major selection controversies, franchise swaps, and auction valuations. Votes are cast and tallied instantly.
              </p>
              <div className="pt-3 border-t border-[#303640] text-xs text-[#A3A8B3] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>100% Democratic Community Verification</span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 12: OPINIONS AND ANALYSIS */}
        {/* ============================================================== */}
        <section className="pt-6 border-t border-[#303640]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <MessageSquareQuote className="w-5 h-5 text-[#E53935]" />
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
                {t("section_opinions")}
              </h2>
            </div>
            <Link
              href="/opinions"
              className="text-xs font-bold text-[#E53935] hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>Explore Columnists & Debates →</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {opinionsArticles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* SECTION 13: SOCIAL MEDIA FOLLOW SECTION */}
        {/* ============================================================== */}
        <section className="pt-6 pb-4 border-t border-[#303640]">
          <div className="p-8 rounded-2xl bg-[#20242C] border border-[#303640] text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E53935]">
              {t("section_follow")}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
              Stay Connected Across Every Inning
            </h3>
            <p className="text-xs sm:text-sm text-[#A3A8B3] max-w-lg mx-auto">
              Follow Cricket Hustle on YouTube, X (Twitter), and Instagram for instant breaking trade notifications, live press-conference reactions, and tactical analysis.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <a
                href={SITE_CONFIG.youtubeChannel.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2.5 rounded transition-colors"
              >
                <Youtube className="w-4 h-4" />
                <span>YouTube (@CricketTripod7)</span>
              </a>
              <a
                href="https://twitter.com/crickethustle"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-[#191D25] hover:bg-[#111318] text-white text-xs font-bold px-4 py-2.5 rounded border border-[#303640] hover:border-[#E53935] transition-colors"
              >
                <Twitter className="w-4 h-4" />
                <span>Twitter / X</span>
              </a>
              <a
                href="https://instagram.com/crickethustle"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-[#191D25] hover:bg-[#111318] text-white text-xs font-bold px-4 py-2.5 rounded border border-[#303640] hover:border-[#E53935] transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

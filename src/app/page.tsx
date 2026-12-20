"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Gavel, Repeat, Tv, MessageSquareQuote, Users, Trophy } from "lucide-react";
import type { CricketVideo } from "@/types";
import { MOCK_ARTICLES } from "@/data/mockArticles";
import { MOCK_TRADES } from "@/data/mockTrades";
import { MOCK_POLLS } from "@/data/mockPolls";
import { MOCK_VIDEOS } from "@/data/mockVideos";
import { IPL_TEAMS } from "@/data/teams";
import { MatchCentersWidget } from "@/components/home/MatchCentersWidget";
import { LiveWireSection } from "@/components/home/LiveWireSection";
import { HeroFeatured } from "@/components/home/HeroFeatured";
import { PollWidget } from "@/components/home/PollWidget";
import { NewsCard } from "@/components/cards/NewsCard";
import { TradeCard } from "@/components/cards/TradeCard";
import { VideoCard } from "@/components/cards/VideoCard";
import { TeamBadge } from "@/components/common/TeamBadge";
import { useLanguage } from "@/context/LanguageContext";

export default function HomePage() {
  const { t } = useLanguage();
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
  const secondaryStories = MOCK_ARTICLES.slice(1, 5);

  const latestNews = MOCK_ARTICLES.filter((a) =>
    newsCategoryFilter === "all" ? true : a.category === newsCategoryFilter
  );

  const featuredTrades = MOCK_TRADES.slice(0, 3);
  const teamIndiaArticles = MOCK_ARTICLES.filter(
    (a) => a.category === "team-india" || a.tags.includes("Team India")
  ).slice(0, 3);
  const featuredVideos =
    liveVideos.length > 0 ? liveVideos.slice(0, 3) : MOCK_VIDEOS.slice(0, 3);
  const activePoll = MOCK_POLLS[0];
  const opinionsArticles = MOCK_ARTICLES.filter(
    (a) => a.category === "opinions" || a.category === "match-analysis"
  ).slice(0, 3);

  return (
    <div className="bg-[#F5F6F8] min-h-screen">
      {/* 1. Live Match Centre */}
      <MatchCentersWidget />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-14">
        {/* 2. Live Headlines Wire */}
        <LiveWireSection />

        {/* 3. Asymmetric Editorial Hero */}
        <HeroFeatured leadStory={leadStory} secondaryStories={secondaryStories} />

        {/* 4. Latest Cricket News */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#F04438]">
                Editorial Feed
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#111827] mt-0.5">
                {t("section_latest_news")}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {[
                { id: "all", label: "All News" },
                { id: "ipl", label: "IPL" },
                { id: "team-india", label: "Team India" },
                { id: "match-analysis", label: "Analysis" },
                { id: "opinions", label: "Opinions" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setNewsCategoryFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                    newsCategoryFilter === tab.id
                      ? "bg-[#111827] text-white"
                      : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestNews.slice(0, 6).map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </section>

        {/* 5. IPL Franchise Purse & Squad Intelligence Board */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF8A24]">
                IPL Intelligence
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#111827] mt-0.5">
                Franchise Purse & Squad Board
              </h2>
            </div>
            <Link
              href="/ipl/playing-xi"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F04438] hover:text-[#D92D20]"
            >
              <Users className="w-4 h-4" /> Playing XI Builder <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {IPL_TEAMS.map((team) => (
              <Link
                key={team.id}
                href={`/teams/${team.code.toLowerCase()}`}
                className="editorial-card rounded-xl p-4 space-y-3 group"
                style={{ borderTop: `3px solid ${team.primary_color}` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <TeamBadge code={team.code} size="sm" />
                    <span className="font-heading font-extrabold text-sm text-[#111827] group-hover:text-[#F04438] transition-colors">
                      {team.code}
                    </span>
                  </div>
                  {team.titles.length > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#C2410C] bg-[#FFF7ED] px-1.5 py-0.5 rounded">
                      <Trophy className="w-2.5 h-2.5" /> {team.titles.length}
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Available Purse
                  </div>
                  <div className="text-lg font-extrabold font-heading text-[#111827] tabular-nums">
                    ₹{team.remaining_purse_cr} Cr
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-2 border-t border-[#F1F5F9]">
                  <span>Squad: {team.squad_count}/25</span>
                  <span className="font-bold text-[#F04438]">Hub →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Exclusive Trade Centre */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F04438]">
                <Repeat className="w-3.5 h-3.5" /> Verified & Reported
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#111827] mt-0.5">
                Exclusive Trade Centre
              </h2>
            </div>
            <Link
              href="/trades"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#F04438] hover:text-[#D92D20]"
            >
              View all trades <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredTrades.map((trade) => (
              <TradeCard key={trade.id} trade={trade} />
            ))}
          </div>
        </section>

        {/* 7. Team India Section */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3">
              <TeamBadge code="IND" size="md" />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#0284C7]">
                  International Coverage
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#111827]">
                  Team India Desk
                </h2>
              </div>
            </div>
            <Link
              href="/team-india"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#F04438] hover:text-[#D92D20]"
            >
              More Team India <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teamIndiaArticles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      </div>

      {/* 8. Dark Broadcast Section — Latest Videos */}
      <section className="bg-[#111827] py-14 my-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#FF8A24]">
                <Tv className="w-3.5 h-3.5" /> Watch & Analyse
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white mt-0.5">
                Latest Cricket Videos
              </h2>
            </div>
            <Link
              href="/videos"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF8A24] hover:text-white transition-colors"
            >
              All videos <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-14">
        {/* 9. Auction Room Entry Banner */}
        <section className="rounded-2xl bg-[#111827] text-white p-8 sm:p-10 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#FF8A24]">
                <Gavel className="w-4 h-4" /> Broadcast War Room
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading">
                Live IPL Auction Hub & Fan Simulator
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Follow live verbal auctions with real-time player stats, track franchise purses, register for a team slot, or grade drafted squads with AI Scout Reports.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/auction"
                className="px-5 py-3 bg-[#F04438] hover:bg-[#D92D20] text-white text-sm font-bold rounded-lg transition-colors inline-flex items-center gap-2"
              >
                <Gavel className="w-4 h-4" /> Enter Auction Room
              </Link>
              <Link
                href="/analytics"
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-bold rounded-lg border border-white/15 transition-colors"
              >
                Stats Lab
              </Link>
            </div>
          </div>
        </section>

        {/* 10. Fan Poll & Opinions */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="text-2xl font-extrabold font-heading text-[#111827] inline-flex items-center gap-2">
                <MessageSquareQuote className="w-5 h-5 text-[#F04438]" />
                Opinions & Tactical Columns
              </h2>
              <Link href="/opinions" className="text-xs font-bold text-[#F04438] hover:text-[#D92D20]">
                All columns →
              </Link>
            </div>
            <div className="space-y-4">
              {opinionsArticles.map((article) => (
                <NewsCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <PollWidget poll={activePoll} />
          </div>
        </section>
      </div>
    </div>
  );
}

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Zap, Target, Users, ShieldCheck, Flame } from "lucide-react";
import { MOCK_AUTHORS } from "@/data/mockArticles";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      {/* Brand Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 bg-[#E53935]/10 border border-[#E53935]/30 px-3 py-1 rounded text-[#E53935] text-xs font-bold uppercase tracking-wider">
          <Flame className="w-3.5 h-3.5 fill-current" />
          THE GAME NEVER STOPS.
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-heading text-white tracking-tight">
          About Cricket Hustle
        </h1>
        <p className="text-sm sm:text-base text-[#A3A8B3] leading-relaxed">
          Born out of a relentless passion for modern cricket, Cricket Hustle is an independent digital media platform engineered for fans who demand unfiltered analysis, verified transfer intelligence, and cutting-edge auction telemetry.
        </p>
      </div>

      {/* Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-3">
          <div className="w-10 h-10 rounded-lg bg-[#E53935]/10 border border-[#E53935]/30 flex items-center justify-center text-[#E53935]">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold font-heading text-white">Trade Intelligence</h3>
          <p className="text-xs text-[#A3A8B3] leading-relaxed">
            We don&apos;t just aggregate rumours; our transfer desk rates source credibility, cross-checks franchise salary cap implications, and tracks every stage of negotiation.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-3">
          <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold font-heading text-white">Data-Driven Tactics</h3>
          <p className="text-xs text-[#A3A8B3] leading-relaxed">
            Using Hawkeye trajectory, release velocities, and match-up probability, our tactical writers explain the *why* behind cricket decisions.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold font-heading text-white">Fan-First Engagement</h3>
          <p className="text-xs text-[#A3A8B3] leading-relaxed">
            Interactive virtual hammer simulators, daily fan pulse polls, and debate forums put our community in the franchise owner&apos;s chair.
          </p>
        </div>
      </div>

      {/* Editorial Board */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold font-heading text-white">
            Editorial Leadership & Analysts
          </h2>
          <p className="text-xs text-[#A3A8B3] mt-1">
            Seasoned cricket correspondents with over three decades of collective press-box experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.values(MOCK_AUTHORS).map((author) => (
            <div
              key={author.id}
              className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] text-center space-y-3"
            >
              <div className="relative w-20 h-20 rounded-full overflow-hidden mx-auto border-2 border-[#303640]">
                <Image
                  src={author.avatar}
                  alt={author.name}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <div>
                <h4 className="font-heading font-bold text-base text-white">
                  {author.name}
                </h4>
                <span className="text-xs text-[#E53935] font-semibold block">
                  {author.role}
                </span>
                <span className="text-[11px] text-[#A3A8B3] font-mono mt-0.5 block">
                  {author.twitter}
                </span>
              </div>
              <p className="text-xs text-[#A3A8B3] leading-relaxed">{author.bio}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy Policy & Terms Sections */}
      <div id="privacy" className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-3 pt-6">
        <h3 className="font-heading font-bold text-lg text-white">
          Privacy Policy
        </h3>
        <p className="text-xs text-[#A3A8B3] leading-relaxed">
          Cricket Hustle respects user privacy. We do not sell personal data. Client-side preferences such as language and demo poll voting are stored locally in your browser storage. Cookies are utilized strictly for performance and analytics telemetry.
        </p>
      </div>

      <div id="terms" className="p-6 rounded-2xl bg-[#20242C] border border-[#303640] space-y-3">
        <h3 className="font-heading font-bold text-lg text-white">
          Terms of Service & Editorial Ethics
        </h3>
        <p className="text-xs text-[#A3A8B3] leading-relaxed">
          Cricket Hustle is an independent digital media publication. Indian Premier League, BCCI, and franchise names and logos are trademarks of their respective owners and used strictly under fair-dealing editorial commentary standards. All Phase 1 simulation data is intended for educational and demonstration purposes.
        </p>
      </div>
    </div>
  );
}

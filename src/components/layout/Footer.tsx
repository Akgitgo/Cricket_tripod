"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight, CheckCircle2 } from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { CricketLogo } from "@/components/common/CricketLogo";
import { TeamBadge } from "@/components/common/TeamBadge";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#111827] text-white mt-16 border-t border-slate-800">
      {/* Newsletter Band */}
      <div className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#FF8A24]">
              <Mail className="w-3.5 h-3.5" /> Morning Cricket Briefing
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
              Get IPL trades, match analysis & auction intel before anyone else.
            </h2>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#159B68]/15 border border-[#159B68]/40 text-emerald-300 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" /> You&apos;re subscribed to Cricket Hustle.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="sm:w-72 bg-slate-900 border border-slate-700 px-4 py-3 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#F04438]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 bg-[#F04438] hover:bg-[#D92D20] text-white text-sm font-bold rounded-lg transition-colors"
              >
                Subscribe <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <CricketLogo variant="dark" size="lg" showTagline />
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
            An independent Indian cricket digital media publication covering live scores, IPL trade intelligence, Team India tactics, and interactive fan auctions.
          </p>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Sections</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/live-scores" className="hover:text-white transition-colors">Live Scores</Link></li>
            <li><Link href="/ipl" className="hover:text-white transition-colors">IPL Hub</Link></li>
            <li><Link href="/trades" className="hover:text-white transition-colors">Trade Centre</Link></li>
            <li><Link href="/team-india" className="hover:text-white transition-colors">Team India</Link></li>
            <li><Link href="/auction" className="hover:text-white transition-colors">Auction Room</Link></li>
            <li><Link href="/videos" className="hover:text-white transition-colors">Videos</Link></li>
            <li><Link href="/opinions" className="hover:text-white transition-colors">Opinions</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">IPL Franchises</h3>
          <div className="grid grid-cols-2 gap-2">
            {IPL_TEAMS.map((team) => (
              <Link
                key={team.code}
                href={`/teams/${team.code.toLowerCase()}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                <TeamBadge code={team.code} size="xs" />
                <span>{team.code}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Publication</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/ipl/playing-xi" className="hover:text-white transition-colors">Playing XI Builder</Link></li>
            <li><Link href="/analytics" className="hover:text-white transition-colors">Stats & Compare Lab</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Editorial</Link></li>
          </ul>
          <p className="text-xs text-slate-500 pt-2 leading-relaxed">
            Editorial disclaimer: Unconfirmed transfer reports are explicitly labelled. Trademarks belong to their respective owners.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Cricket Hustle. All rights reserved.</span>
          <span className="font-semibold text-slate-400">THE GAME NEVER STOPS.</span>
        </div>
      </div>
    </footer>
  );
}

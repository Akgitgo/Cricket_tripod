"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Youtube, Twitter, Instagram, ArrowUpRight, Flame } from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { SITE_CONFIG } from "@/config/site";
import { useLanguage } from "@/context/LanguageContext";

export function Footer() {
  const { t } = useLanguage();
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#111318] border-t border-[#303640] text-[#A3A8B3] text-sm mt-16">
      {/* Newsletter Section */}
      <div className="border-b border-[#303640] bg-[#191D25] py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-md">
            <span className="text-[#E53935] font-extrabold text-xs uppercase tracking-wider block">
              THE GAME NEVER STOPS.
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold font-heading text-white mt-1">
              Cricket Hustle Insider Briefing
            </h3>
            <p className="text-xs text-[#A3A8B3] mt-1">
              Join cricket enthusiasts receiving our morning tactical reports, verified trade alerts, and auction briefs.
            </p>
          </div>

          <div className="w-full md:w-auto max-w-md">
            {subscribed ? (
              <div className="bg-[#20242C] border border-emerald-500/40 text-emerald-400 text-xs font-bold px-4 py-3 rounded">
                ✓ You are subscribed to Cricket Hustle Insider!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-[#111318] border border-[#303640] px-4 py-2.5 rounded text-sm text-white placeholder-[#A3A8B3] flex-1 focus:outline-none focus:border-[#E53935]"
                />
                <button
                  type="submit"
                  className="bg-[#E53935] hover:bg-[#C62828] text-white font-bold px-5 py-2.5 rounded text-sm transition-colors shrink-0"
                >
                  {t("subscribe")}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Brand Column */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded bg-[#E53935] flex items-center justify-center font-heading font-black text-white text-sm">
              ⚡
            </div>
            <div className="flex items-center">
              <span className="font-heading font-extrabold text-lg tracking-tighter text-white">
                CRICKET
              </span>
              <span className="font-heading font-extrabold text-lg tracking-tighter text-[#E53935] ml-1">
                HUSTLE
              </span>
            </div>
          </Link>
          <p className="text-xs text-[#A3A8B3] leading-relaxed pr-6">
            {t("footer_about")}
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a
              href={SITE_CONFIG.youtubeChannel.url}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded bg-[#20242C] hover:bg-[#E53935] text-white flex items-center justify-center transition-colors"
              aria-label="YouTube Channel"
            >
              <Youtube className="w-4 h-4" />
            </a>
            <a
              href="https://twitter.com/crickethustle"
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded bg-[#20242C] hover:bg-[#E53935] text-white flex items-center justify-center transition-colors"
              aria-label="Twitter Profile"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://instagram.com/crickethustle"
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded bg-[#20242C] hover:bg-[#E53935] text-white flex items-center justify-center transition-colors"
              aria-label="Instagram Profile"
            >
              <Instagram className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Coverage Desks */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Editorial Desks
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/ipl" className="hover:text-white transition-colors">IPL Hub</Link>
            </li>
            <li>
              <Link href="/trades" className="hover:text-white transition-colors">Trade Centre</Link>
            </li>
            <li>
              <Link href="/auction" className="hover:text-white transition-colors">Auction Room</Link>
            </li>
            <li>
              <Link href="/team-india" className="hover:text-white transition-colors">Team India</Link>
            </li>
            <li>
              <Link href="/opinions" className="hover:text-white transition-colors">Opinions & Analysis</Link>
            </li>
            <li>
              <Link href="/videos" className="hover:text-white transition-colors">Video Hub</Link>
            </li>
          </ul>
        </div>

        {/* Franchise Direct Links */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Franchises
          </h4>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {IPL_TEAMS.map((team) => (
              <Link
                key={team.id}
                href={`/ipl?team=${team.code.toLowerCase()}`}
                className="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>{team.logo}</span>
                <span>{team.code}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Legal & About */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Cricket Hustle
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/about" className="hover:text-white transition-colors">About Us</Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">Contact Desk</Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white transition-colors flex items-center gap-1">
                <span>CMS Admin Preview</span>
                <ArrowUpRight className="w-3 h-3 text-[#E53935]" />
              </Link>
            </li>
            <li>
              <Link href="/about#privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            </li>
            <li>
              <Link href="/about#terms" className="hover:text-white transition-colors">Terms of Service</Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#303640] py-6 px-4 sm:px-6 text-xs text-[#A3A8B3]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} CRICKET HUSTLE. {t("all_rights_reserved")}</p>
          <p className="text-[11px] text-[#A3A8B3]/80">
            {t("disclaimer")}
          </p>
        </div>
      </div>
    </footer>
  );
}

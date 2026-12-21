"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, X, ShieldCheck, Sun, Moon } from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { CricketLogo } from "@/components/common/CricketLogo";
import { TeamBadge } from "@/components/common/TeamBadge";

const NAV_LINKS = [
  { href: "/", labelEn: "Home", labelHi: "होम" },
  { href: "/live-scores", labelEn: "Live Scores", labelHi: "लाइव स्कोर", live: true },
  { href: "/ipl", labelEn: "IPL", labelHi: "आईपीएल" },
  { href: "/trades", labelEn: "Trade Centre", labelHi: "ट्रेड सेंटर" },
  { href: "/team-india", labelEn: "Team India", labelHi: "टीम इंडिया" },
  { href: "/auction", labelEn: "Auctions", labelHi: "नीलामी" },
  { href: "/videos", labelEn: "Videos", labelHi: "वीडियो" },
  { href: "/opinions", labelEn: "Opinions", labelHi: "विचार" },
];

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
      {/* Primary Editorial Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0" aria-label="Cricket Hustle Home">
          <CricketLogo variant={theme === "dark" ? "dark" : "light"} size="md" showTagline />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3 py-2 rounded-md text-[13px] font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  active
                    ? "text-[#F04438] bg-[#FEE4E2]/60"
                    : "text-[#334155] hover:text-[#111827] hover:bg-[#F5F6F8]"
                }`}
              >
                {link.live && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#159B68] animate-pulse" />
                )}
                <span>{language === "hi" ? link.labelHi : link.labelEn}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Utilities */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Toggle */}
          <div className="hidden sm:flex items-center rounded-md border border-[#E2E8F0] bg-[#F5F6F8] p-0.5 text-[11px] font-bold">
            <button
              onClick={() => setLanguage("en")}
              className={`px-2 py-1 rounded transition-colors ${
                language === "en"
                  ? "bg-white text-[#111827] shadow-sm"
                  : "text-[#64748B] hover:text-[#111827]"
              }`}
              aria-label="Switch to English"
            >
              EN
            </button>
            <button
              onClick={() => setLanguage("hi")}
              className={`px-2 py-1 rounded font-hindi transition-colors ${
                language === "hi"
                  ? "bg-white text-[#111827] shadow-sm"
                  : "text-[#64748B] hover:text-[#111827]"
              }`}
              aria-label="Switch to Hindi"
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-md text-[#64748B] hover:text-[#111827] hover:bg-[#F5F6F8] transition-colors"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-[#FF8A24]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setSearchOpen((o) => !o)}
            className="p-2 rounded-md text-[#64748B] hover:text-[#111827] hover:bg-[#F5F6F8] transition-colors"
            aria-label="Toggle search"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white hover:border-[#111827] text-xs font-semibold text-[#111827] transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#F04438]" />
            <span>Admin</span>
          </Link>

          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden p-2 rounded-md text-[#111827] hover:bg-[#F5F6F8]"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Franchise Quick Strip (Full Width, Larger Logos) */}
      <div className="hidden md:block bg-[#F8FAFC] border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-6">
          <div className="flex items-center justify-between flex-1 gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] shrink-0 pr-2 border-r border-[#E2E8F0]">
              Franchises
            </span>
            {IPL_TEAMS.map((team) => (
              <Link
                key={team.id}
                href={`/teams/${team.code.toLowerCase()}`}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#334155] hover:text-[#F04438] hover:bg-[#F5F6F8] transition-colors shrink-0"
                title={team.name}
              >
                <TeamBadge code={team.code} size="sm" />
                <span>{team.code}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-[#64748B] shrink-0 pl-4 border-l border-[#E2E8F0]">
            <Link href="/ipl/playing-xi" className="hover:text-[#F04438] transition-colors">
              Playing XI
            </Link>
            <Link href="/analytics" className="hover:text-[#F04438] transition-colors">
              Stats Lab
            </Link>
            <Link href="/about" className="hover:text-[#111827] transition-colors">
              About
            </Link>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-3">
          <form
            action="/trades"
            className="max-w-3xl mx-auto flex items-center gap-2"
            onSubmit={() => setSearchOpen(false)}
          >
            <Search className="w-4 h-4 text-[#64748B] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("nav_search_placeholder")}
              className="flex-1 bg-[#F5F6F8] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#F04438]"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#111827] hover:bg-[#F04438] text-white text-xs font-bold rounded-md transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-4">
          <nav className="grid grid-cols-2 gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2.5 rounded-md text-sm font-semibold inline-flex items-center gap-2 ${
                  isActive(link.href)
                    ? "bg-[#FEE4E2] text-[#F04438]"
                    : "bg-[#F5F6F8] text-[#111827]"
                }`}
              >
                {link.live && <span className="w-1.5 h-1.5 rounded-full bg-[#159B68]" />}
                {language === "hi" ? link.labelHi : link.labelEn}
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0]">
            {IPL_TEAMS.map((team) => (
              <Link
                key={team.id}
                href={`/teams/${team.code.toLowerCase()}`}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#F5F6F8] text-[11px] font-semibold text-[#111827]"
              >
                <TeamBadge code={team.code} size="xs" />
                {team.code}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <button
                onClick={() => setLanguage("en")}
                className={`px-3 py-1.5 rounded ${
                  language === "en" ? "bg-[#111827] text-white" : "bg-[#F5F6F8] text-[#64748B]"
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage("hi")}
                className={`px-3 py-1.5 rounded font-hindi ${
                  language === "hi" ? "bg-[#111827] text-white" : "bg-[#F5F6F8] text-[#64748B]"
                }`}
              >
                हिन्दी
              </button>
            </div>
            <Link
              href="/admin"
              className="px-3 py-1.5 rounded border border-[#E2E8F0] text-xs font-bold text-[#111827]"
            >
              Admin Console
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

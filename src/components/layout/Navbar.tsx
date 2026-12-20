"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Search, 
  Menu, 
  X, 
  ShieldCheck, 
  ArrowRight,
  Globe,
  Flame
} from "lucide-react";
import { IPL_TEAMS } from "@/data/teams";
import { useLanguage } from "@/context/LanguageContext";
import { TranslationKey } from "@/i18n/en";

interface NavItem {
  href: string;
  translationKey: TranslationKey;
  badge?: string;
  badgeColor?: string;
}

const NAV_LINKS: NavItem[] = [
  { href: "/", translationKey: "nav_home" },
  { href: "/ipl", translationKey: "nav_ipl" },
  { href: "/trades", translationKey: "nav_trades", badge: "HOT", badgeColor: "bg-[#E53935]" },
  { href: "/team-india", translationKey: "nav_teamIndia" },
  { href: "/auction", translationKey: "nav_auction", badge: "LIVE", badgeColor: "bg-[#F59E0B] text-black" },
  { href: "/opinions", translationKey: "nav_opinions" },
  { href: "/videos", translationKey: "nav_videos" },
];

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 bg-[#111318]/95 backdrop-blur border-b border-[#303640] transition-all">
      {/* Franchise Quick Navigation Bar */}
      <div className="bg-[#191D25] border-b border-[#303640]/70 py-1 px-4 overflow-x-auto scrollbar-none hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-[#A3A8B3] gap-4">
          <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-bold text-white tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E53935]" />
            IPL TEAMS:
          </div>
          <div className="flex items-center gap-4 shrink-0 overflow-x-auto">
            {IPL_TEAMS.map((team) => (
              <Link
                key={team.id}
                href={`/teams/${team.code.toLowerCase()}`}
                className="flex items-center gap-1 hover:text-white transition-colors group"
                title={team.name}
              >
                <span className="text-xs group-hover:scale-110 transition-transform">{team.logo}</span>
                <span className="font-bold tracking-wide text-[11px]">{team.code}</span>
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3 shrink-0 text-[11px]">
            <Link href="/ipl/playing-xi" className="text-[#F59E0B] hover:text-white font-bold">Playing XI</Link>
            <span>•</span>
            <Link href="/analytics" className="hover:text-white font-semibold">Analytics</Link>
            <span>•</span>
            <Link href="/about" className="hover:text-white">About</Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-white">Contact</Link>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded bg-[#E53935] flex items-center justify-center font-heading font-black text-white text-base shadow-md group-hover:bg-[#C62828] transition-colors">
            ⚡
          </div>
          <div className="flex flex-col">
            <div className="flex items-center">
              <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tighter text-white">
                CRICKET
              </span>
              <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tighter text-[#E53935] ml-1">
                HUSTLE
              </span>
            </div>
            <span className="text-[9px] font-bold tracking-widest uppercase text-[#A3A8B3] -mt-1 hidden sm:block">
              {t("tagline")}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Items */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3 py-1.5 text-xs xl:text-sm font-bold rounded transition-all flex items-center gap-1.5 ${
                  isActive
                    ? "text-white bg-[#20242C] border border-[#303640]"
                    : "text-[#A3A8B3] hover:text-white hover:bg-[#191D25]"
                }`}
              >
                <span>{t(link.translationKey)}</span>
                {link.badge && (
                  <span
                    className={`text-[9px] font-black px-1.5 py-0.2 rounded uppercase ${link.badgeColor}`}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Language Switcher, Admin CMS, Search, Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher Button */}
          <div className="flex items-center bg-[#191D25] border border-[#303640] rounded-lg p-0.5 text-xs font-bold">
            <button
              onClick={() => setLanguage("en")}
              className={`px-2 py-1 rounded transition-colors ${
                language === "en"
                  ? "bg-[#E53935] text-white"
                  : "text-[#A3A8B3] hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage("hi")}
              className={`px-2 py-1 rounded transition-colors ${
                language === "hi"
                  ? "bg-[#E53935] text-white"
                  : "text-[#A3A8B3] hover:text-white"
              }`}
            >
              हिन्दी
            </button>
          </div>

          {/* Admin CMS Prototype Link */}
          <Link
            href="/admin"
            className="hidden sm:flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded bg-[#20242C] hover:bg-[#191D25] text-[#A3A8B3] hover:text-white border border-[#303640] transition-colors"
            title="Cricket Hustle CMS Prototype"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#E53935]" />
            <span>Admin</span>
          </Link>

          {/* Search Trigger */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 rounded text-[#A3A8B3] hover:text-white hover:bg-[#191D25] transition-colors"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded text-[#A3A8B3] hover:text-white hover:bg-[#191D25]"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Search Drawer */}
      {searchOpen && (
        <div className="bg-[#191D25] border-b border-[#303640] px-4 py-3">
          <div className="max-w-3xl mx-auto flex items-center gap-2">
            <Search className="w-4 h-4 text-[#A3A8B3] shrink-0" />
            <input
              type="text"
              placeholder={t("nav_search_placeholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-1.5 text-sm text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935]"
              autoFocus
            />
            <button
              onClick={() => setSearchOpen(false)}
              className="text-xs text-[#A3A8B3] hover:text-white px-2 py-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#111318] border-b border-[#303640] px-4 py-4 space-y-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded text-sm font-bold transition-colors ${
                pathname === link.href
                  ? "bg-[#20242C] text-white"
                  : "text-[#A3A8B3] hover:bg-[#191D25] hover:text-white"
              }`}
            >
              <span>{t(link.translationKey)}</span>
              {link.badge && (
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${link.badgeColor}`}
                >
                  {link.badge}
                </span>
              )}
            </Link>
          ))}

          <div className="pt-3 border-t border-[#303640] space-y-2">
            <div className="flex items-center justify-between px-3 py-2 bg-[#191D25] rounded text-xs">
              <span className="text-[#A3A8B3] font-bold">Language / भाषा:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setLanguage("en")}
                  className={`px-2 py-0.5 rounded font-bold ${
                    language === "en" ? "bg-[#E53935] text-white" : "text-[#A3A8B3]"
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => setLanguage("hi")}
                  className={`px-2 py-0.5 rounded font-bold ${
                    language === "hi" ? "bg-[#E53935] text-white" : "text-[#A3A8B3]"
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>

            <Link
              href="/admin"
              className="flex items-center justify-between px-3 py-2.5 rounded bg-[#20242C] text-sm font-bold text-white border border-[#303640]"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#E53935]" />
                Admin CMS Preview
              </span>
              <ArrowRight className="w-4 h-4 text-[#A3A8B3]" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

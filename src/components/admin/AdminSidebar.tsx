"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Repeat,
  Video,
  Gavel,
  Vote,
  Image as ImageIcon,
  Users,
  Settings,
  ArrowLeft,
  Shield,
} from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/articles", label: "Articles Manager", icon: FileText, count: "8" },
  { href: "/admin/trades", label: "Trade Manager", icon: Repeat, count: "7" },
  { href: "/admin/auctions", label: "Auction Manager", icon: Gavel, count: "2" },
  { href: "/admin/videos", label: "Video Manager", icon: Video, count: "6" },
  { href: "/admin/polls", label: "Poll Manager", icon: Vote, count: "2" },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/users", label: "Team & Roles", icon: Users },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#111318] border-r border-[#303640] flex flex-col shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#303640] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded bg-[#E53935] flex items-center justify-center font-bold text-white text-sm">
            ⚡
          </div>
          <div>
            <span className="font-heading font-black text-sm text-white tracking-wider block">
              CRICKET HUSTLE
            </span>
            <span className="block text-[9px] uppercase font-bold text-[#E53935] tracking-widest -mt-0.5">
              CMS Prototype
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        <div className="px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-[#A3A8B3]">
          Publishing Core
        </div>
        {ADMIN_NAV.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2 rounded text-xs font-bold transition-colors ${
                isActive
                  ? "bg-[#E53935] text-white"
                  : "text-[#A3A8B3] hover:text-white hover:bg-[#191D25]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </div>
              {item.count && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                    isActive ? "bg-white/20 text-white" : "bg-[#20242C] text-[#A3A8B3]"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User profile and exit to public */}
      <div className="p-4 border-t border-[#303640] space-y-3">
        <div className="flex items-center gap-3 p-2 rounded bg-[#191D25] border border-[#303640]">
          <div className="w-8 h-8 rounded bg-[#E53935]/20 text-[#E53935] border border-[#E53935]/30 flex items-center justify-center font-bold text-xs">
            AV
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">Arjun Venkat</p>
            <p className="text-[10px] text-[#A3A8B3] flex items-center gap-1">
              <Shield className="w-2.5 h-2.5 text-[#E53935]" /> Super Admin
            </p>
          </div>
        </div>

        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-bold text-[#A3A8B3] hover:text-white bg-[#191D25] hover:bg-[#20242C] rounded border border-[#303640] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Public Site</span>
        </Link>
      </div>
    </aside>
  );
}

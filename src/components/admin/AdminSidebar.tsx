"use client";

import React, { useEffect, useState } from "react";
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
  LogOut,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { CricketLogo } from "@/components/common/CricketLogo";
import { logoutAdminAction } from "@/app/admin/actions";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/articles", label: "Articles Manager", icon: FileText },
  { href: "/admin/trades", label: "Trade Manager", icon: Repeat },
  { href: "/admin/auctions", label: "Auction Manager", icon: Gavel },
  { href: "/admin/videos", label: "Video Manager", icon: Video },
  { href: "/admin/polls", label: "Poll Manager", icon: Vote },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/users", label: "Team & Roles", icon: Users },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "AD";
}

function formatNameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Admin";
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function AdminSidebar() {
  const pathname = usePathname();
  const [userInfo, setUserInfo] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active || !data.user) return;
        const email = data.user.email || "";
        const meta = data.user.user_metadata || {};
        const name =
          meta.full_name ||
          meta.name ||
          (email ? formatNameFromEmail(email) : "Admin");
        const role = meta.role || "Admin";
        setUserInfo({ name, email, role });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const displayName = userInfo?.name || "Loading...";
  const displayRole = userInfo?.role
    ? userInfo.role.replace(/\b\w/g, (c) => c.toUpperCase())
    : "Admin";
  const initials = userInfo ? getInitials(displayName) : "··";

  return (
    <aside className="w-64 bg-[#111318] border-r border-[#303640] flex flex-col shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#303640]">
        <Link href="/" className="block">
          <CricketLogo variant="dark" size="sm" />
          <span className="block text-[9px] uppercase font-bold text-[#F04438] tracking-widest mt-1 pl-9">
            Editorial CMS
          </span>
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
              className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-bold transition-colors ${
                isActive
                  ? "bg-[#F04438] text-white"
                  : "text-[#A3A8B3] hover:text-white hover:bg-[#191D25]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Real Signed-in User Profile & Actions */}
      <div className="p-4 border-t border-[#303640] space-y-2.5">
        <div className="flex items-center gap-3 p-2.5 rounded bg-[#191D25] border border-[#303640]">
          <div className="w-8 h-8 rounded bg-[#F04438]/20 text-[#F04438] border border-[#F04438]/30 flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate" title={userInfo?.email}>
              {displayName}
            </p>
            <p className="text-[10px] text-[#A3A8B3] flex items-center gap-1 truncate">
              <Shield className="w-2.5 h-2.5 text-[#F04438] shrink-0" />
              <span>{displayRole}</span>
            </p>
          </div>
        </div>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-bold text-[#A3A8B3] hover:text-rose-400 bg-[#191D25] hover:bg-[#20242C] rounded border border-[#303640] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </form>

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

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
  PanelLeftClose,
  PanelLeftOpen,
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
  const [collapsed, setCollapsed] = useState(false);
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
    <aside
      className={`${
        collapsed ? "w-16" : "w-64"
      } h-screen bg-[#111318] border-r border-[#303640] flex flex-col shrink-0 transition-all duration-200 overflow-hidden z-40`}
    >
      {/* Brand Header + Collapse Toggle */}
      <div className="h-16 px-3 border-b border-[#303640] flex items-center justify-between gap-2 shrink-0">
        {!collapsed && (
          <Link href="/" className="min-w-0 truncate pl-1">
            <CricketLogo variant="dark" size="sm" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className={`p-2 rounded-md text-[#A3A8B3] hover:text-white hover:bg-[#191D25] transition-colors shrink-0 ${
            collapsed ? "mx-auto" : ""
          }`}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {!collapsed && (
          <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#A3A8B3]">
            Editorial CMS
          </div>
        )}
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
              title={collapsed ? item.label : undefined}
              className={`flex items-center ${
                collapsed ? "justify-center px-0" : "gap-2.5 px-3"
              } py-2.5 rounded-md text-xs font-bold transition-colors ${
                isActive
                  ? "bg-[#F04438] text-white"
                  : "text-[#A3A8B3] hover:text-white hover:bg-[#191D25]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Signed-in User Profile & Actions */}
      <div className="p-2.5 border-t border-[#303640] space-y-2 shrink-0">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center p-1.5" : "gap-2.5 p-2"
          } rounded-md bg-[#191D25] border border-[#303640]`}
          title={userInfo ? `${displayName} (${userInfo.email})` : undefined}
        >
          <div className="w-8 h-8 rounded bg-[#F04438]/20 text-[#F04438] border border-[#F04438]/30 flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{displayName}</p>
              <p className="text-[10px] text-[#A3A8B3] flex items-center gap-1 truncate">
                <Shield className="w-2.5 h-2.5 text-[#F04438] shrink-0" />
                <span>{displayRole}</span>
              </p>
            </div>
          )}
        </div>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            title={collapsed ? "Sign Out" : undefined}
            className="flex items-center justify-center gap-2 w-full py-2 px-2 text-xs font-bold text-[#A3A8B3] hover:text-rose-400 bg-[#191D25] hover:bg-[#20242C] rounded-md border border-[#303640] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </form>

        <Link
          href="/"
          title={collapsed ? "Exit to Public Site" : undefined}
          className="flex items-center justify-center gap-2 w-full py-2 px-2 text-xs font-bold text-[#A3A8B3] hover:text-white bg-[#191D25] hover:bg-[#20242C] rounded-md border border-[#303640] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Exit to Public Site</span>}
        </Link>
      </div>
    </aside>
  );
}

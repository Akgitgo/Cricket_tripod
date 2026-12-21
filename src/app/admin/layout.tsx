"use client";

import React from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Bell, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Do not show admin sidebar or CMS header on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="h-screen bg-[#111318] flex flex-row text-white overflow-hidden">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Admin Topbar */}
        <header className="h-16 border-b border-[#303640] bg-[#191D25]/90 backdrop-blur px-6 flex items-center justify-between gap-4 shrink-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#A3A8B3] uppercase tracking-wider">
              Editorial CMS Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/articles"
              className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-3.5 py-1.5 rounded transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Compose Story</span>
            </Link>

            <button
              onClick={() => alert("Notification center will connect to Supabase Realtime in Phase 2!")}
              className="p-2 text-[#A3A8B3] hover:text-white bg-[#20242C] rounded hover:bg-[#111318] transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="p-6 md:p-8 flex-1 min-w-0 overflow-y-auto overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

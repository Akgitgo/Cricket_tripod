"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { BreakingNewsTicker } from "@/components/layout/BreakingNewsTicker";
import { Footer } from "@/components/layout/Footer";

/**
 * Reliably hides public Navbar, BreakingNewsTicker, and Footer on ALL /admin routes
 * (both SSR and client-side navigations).
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <main className="min-h-screen flex-1">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <BreakingNewsTicker />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}

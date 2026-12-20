import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BreakingNewsTicker } from "@/components/layout/BreakingNewsTicker";
import { LanguageProvider } from "@/context/LanguageContext";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title: "CRICKET HUSTLE — THE GAME NEVER STOPS.",
  description:
    "India's premier cricket digital media publication. Exclusive IPL trade reports, transfer rumours, mega auction intelligence, and unfiltered cricket analysis.",
  keywords: [
    "IPL trades",
    "Cricket news",
    "Team India",
    "IPL 2026 auction",
    "Cricket opinions",
    "Cricket videos",
    "Transfer rumours",
    "Cricket Hustle",
  ],
  authors: [{ name: "Cricket Hustle Editorial Team" }],
  openGraph: {
    title: "CRICKET HUSTLE — THE GAME NEVER STOPS.",
    description:
      "Exclusive trade whispers, breaking cricket stories, tactical breakdowns, and interactive fan auction rooms.",
    siteName: "Cricket Hustle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CRICKET HUSTLE",
    description: "The unapologetic sports newsroom for the modern cricket fanatic.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Detect if the current path starts with /admin — hide public chrome for admin routes
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || headersList.get("x-invoke-path") || "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html lang="en" className="dark">
      <body className="font-sans min-h-screen flex flex-col bg-[#111318] text-[#FFFFFF]">
        <LanguageProvider>
          {!isAdmin && <BreakingNewsTicker />}
          {!isAdmin && <Navbar />}
          <main className="flex-1">{children}</main>
          {!isAdmin && <Footer />}
        </LanguageProvider>
      </body>
    </html>
  );
}

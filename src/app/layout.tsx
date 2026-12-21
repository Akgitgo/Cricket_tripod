import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BreakingNewsTicker } from "@/components/layout/BreakingNewsTicker";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title: "CRICKET HUSTLE — THE GAME NEVER STOPS.",
  description:
    "India's premier cricket digital media publication. Live scores, IPL news, Team India analysis, trade reports, mega auction intelligence, and editorial videos.",
  keywords: [
    "IPL trades",
    "Cricket news",
    "Team India",
    "IPL 2027 auction",
    "Cricket opinions",
    "Cricket videos",
    "Live cricket scores",
    "Cricket Hustle",
  ],
  authors: [{ name: "Cricket Hustle Editorial Team" }],
  openGraph: {
    title: "CRICKET HUSTLE — THE GAME NEVER STOPS.",
    description:
      "Live scores, exclusive trade reports, breaking cricket stories, tactical breakdowns, and auction intelligence.",
    siteName: "Cricket Hustle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CRICKET HUSTLE",
    description: "The modern Indian cricket media publication.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || headersList.get("x-invoke-path") || "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="font-sans min-h-screen flex flex-col bg-[#F5F6F8] text-[#111827]">
        <ThemeProvider>
          <LanguageProvider>
            {!isAdmin && <Navbar />}
            {!isAdmin && <BreakingNewsTicker />}
            <main className="flex-1">{children}</main>
            {!isAdmin && <Footer />}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

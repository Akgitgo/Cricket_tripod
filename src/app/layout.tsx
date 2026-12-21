import type { Metadata } from "next";
import "./globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";

export const metadata: Metadata = {
  title: "CRIC HUB — THE GAME NEVER STOPS.",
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
    "Cric Hub",
  ],
  authors: [{ name: "Cric Hub Editorial Team" }],
  openGraph: {
    title: "CRIC HUB — THE GAME NEVER STOPS.",
    description:
      "Live scores, exclusive trade reports, breaking cricket stories, tactical breakdowns, and auction intelligence.",
    siteName: "Cric Hub",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CRIC HUB",
    description: "The modern Indian cricket media publication.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto+Condensed:wght@600;700;800&family=Roboto:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col bg-[#F5F6F8] text-[#111827]">
        <ThemeProvider>
          <LanguageProvider>
            <SiteChrome>{children}</SiteChrome>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface LiveNewsItem {
  id: string;
  title: string;
  link: string;
  summary: string;
  category: "ipl" | "team-india" | "breaking" | "match-analysis";
  publishedAt: string;
  image: string | null;
  source: string;
}

// 100% Free RSS feeds — NO API key, NO daily limit
const RSS_FEEDS = [
  { url: "https://feeds.feedburner.com/ndtvsports-cricket", source: "NDTV Sports" },
  { url: "https://feeds.bbci.co.uk/sport/cricket/rss.xml", source: "BBC Cricket" },
];

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
let cache: { fetchedAt: number; items: LiveNewsItem[] } | null = null;

function decodeXml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyCategory(title: string): LiveNewsItem["category"] {
  const lower = title.toLowerCase();
  if (lower.includes("ipl") || lower.includes("rcb") || lower.includes("csk") || lower.includes("mi ") || lower.includes("kkr") || lower.includes("auction")) {
    return "ipl";
  }
  if (lower.includes("india") || lower.includes("bcci") || lower.includes("kohli") || lower.includes("rohit") || lower.includes("bumrah") || lower.includes("gill")) {
    return "team-india";
  }
  if (lower.includes("analysis") || lower.includes("preview") || lower.includes("pitch") || lower.includes("stats")) {
    return "match-analysis";
  }
  return "breaking";
}

function parseRssXml(xml: string, source: string): LiveNewsItem[] {
  const items: LiveNewsItem[] = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

  for (let i = 0; i < Math.min(itemMatches.length, 10); i++) {
    const block = itemMatches[i];
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const descMatch = block.match(/<description[^>]*>([\s\S]*?)<\/description>/i);
    const pubMatch = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);
    const mediaMatch =
      block.match(/<media:thumbnail[^>]+url="([^"]+)"/i) ||
      block.match(/<media:content[^>]+url="([^"]+)"/i) ||
      block.match(/<enclosure[^>]+url="([^"]+)"/i);

    const title = titleMatch ? decodeXml(titleMatch[1]) : "";
    const link = linkMatch ? decodeXml(linkMatch[1]) : "";
    if (!title || !link) continue;

    items.push({
      id: `${source.toLowerCase().replace(/\s+/g, "-")}-${i}`,
      title,
      link,
      summary: descMatch ? decodeXml(descMatch[1]).slice(0, 180) : title,
      category: classifyCategory(title),
      publishedAt: pubMatch ? decodeXml(pubMatch[1]) : new Date().toISOString(),
      image: mediaMatch ? mediaMatch[1] : null,
      source,
    });
  }

  return items;
}

export async function GET() {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS && cache.items.length > 0) {
    return NextResponse.json({ source: "cache", items: cache.items });
  }

  const collected: LiveNewsItem[] = [];

  await Promise.all(
    RSS_FEEDS.map(async (feed) => {
      try {
        const res = await fetch(feed.url, {
          headers: { "User-Agent": "CricketHustleNewsBot/1.0" },
          signal: AbortSignal.timeout(6000),
          cache: "no-store",
        });
        if (!res.ok) return;
        const xml = await res.text();
        collected.push(...parseRssXml(xml, feed.source));
      } catch {
        // Ignore single feed failure
      }
    })
  );

  if (collected.length > 0) {
    collected.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    const top = collected.slice(0, 18);
    cache = { fetchedAt: now, items: top };
    return NextResponse.json({ source: "live", items: top });
  }

  return NextResponse.json({
    source: cache ? "stale-cache" : "empty",
    items: cache?.items ?? [],
  });
}

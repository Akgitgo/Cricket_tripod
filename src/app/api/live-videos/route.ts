import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface LiveVideoItem {
  id: string;
  title: string;
  slug: string;
  youtube_id: string;
  type: "long" | "short" | "podcast";
  category: "analysis" | "trade-talk" | "match-preview" | "interview" | "reaction";
  thumbnail: string;
  duration: string;
  views: string;
  description: string;
  published_at: string;
  channel: string;
}

// 100% Free YouTube XML RSS feeds — ZERO API key, ZERO quota limit
const DEFAULT_CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || "";
const FALLBACK_CHANNELS = [
  { id: "UCkBY0aHJP9BwjZLDYx3U-6A", name: "Cricket" }, // Official ICC channel
];

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
let cache: { fetchedAt: number; items: LiveVideoItem[] } | null = null;

function decodeXml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function parseYouTubeFeed(xml: string, fallbackChannel: string): LiveVideoItem[] {
  const entries = xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];
  const items: LiveVideoItem[] = [];

  for (let i = 0; i < Math.min(entries.length, 9); i++) {
    const block = entries[i];
    const vidMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const pubMatch = block.match(/<published>([^<]+)<\/published>/i);
    const authorMatch = block.match(/<name>([\s\S]*?)<\/name>/i);
    const descMatch = block.match(/<media:description>([\s\S]*?)<\/media:description>/i);
    const viewsMatch = block.match(/<media:statistics[^>]+views="(\d+)"/i);

    const youtube_id = vidMatch?.[1]?.trim();
    const title = titleMatch ? decodeXml(titleMatch[1]) : "";
    if (!youtube_id || !title) continue;

    const viewsNum = viewsMatch ? Number(viewsMatch[1]) : 0;
    const views =
      viewsNum >= 1_000_000
        ? `${(viewsNum / 1_000_000).toFixed(1)}M`
        : viewsNum >= 1_000
          ? `${(viewsNum / 1_000).toFixed(1)}K`
          : viewsNum > 0
            ? String(viewsNum)
            : "New";

    items.push({
      id: `yt-${youtube_id}`,
      title,
      slug: slugify(title) || youtube_id,
      youtube_id,
      type: title.toLowerCase().includes("#shorts") ? "short" : "long",
      category: "analysis",
      thumbnail: `https://i.ytimg.com/vi/${youtube_id}/hqdefault.jpg`,
      duration: "HD",
      views,
      description: descMatch ? decodeXml(descMatch[1]).slice(0, 180) : title,
      published_at: pubMatch?.[1] || new Date().toISOString(),
      channel: authorMatch ? decodeXml(authorMatch[1]) : fallbackChannel,
    });
  }

  return items;
}

export async function GET() {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS && cache.items.length > 0) {
    return NextResponse.json({ source: "cache", items: cache.items });
  }

  const channels = DEFAULT_CHANNEL_ID
    ? [{ id: DEFAULT_CHANNEL_ID, name: "Cricket Hustle" }, ...FALLBACK_CHANNELS]
    : FALLBACK_CHANNELS;

  const collected: LiveVideoItem[] = [];

  for (const ch of channels) {
    try {
      const res = await fetch(
        `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(ch.id)}`,
        {
          headers: { "User-Agent": "CricketHustleVideoFeed/1.0" },
          signal: AbortSignal.timeout(6000),
          cache: "no-store",
        }
      );
      if (!res.ok) continue;
      const xml = await res.text();
      collected.push(...parseYouTubeFeed(xml, ch.name));
    } catch {
      // Ignore single channel failure
    }
  }

  if (collected.length > 0) {
    collected.sort(
      (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
    const top = collected.slice(0, 12);
    cache = { fetchedAt: now, items: top };
    return NextResponse.json({ source: "live", items: top });
  }

  return NextResponse.json({
    source: cache ? "stale-cache" : "empty",
    items: cache?.items ?? [],
  });
}

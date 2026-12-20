import React from "react";
import { notFound } from "next/navigation";
import { MOCK_AUCTION_EVENTS, MOCK_AUCTION_PLAYERS } from "@/data/mockAuctions";
import { AuctionTracker } from "@/components/auction/AuctionTracker";
import { AuctionBidRoom } from "@/components/auction/AuctionBidRoom";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function generateStaticParams() {
  return MOCK_AUCTION_EVENTS.map((event) => ({
    slug: event.slug,
  }));
}

export default async function AuctionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = MOCK_AUCTION_EVENTS.find((e) => e.slug === slug);

  if (!event) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <Link
          href="/auction"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Auction Hubs</span>
        </Link>
      </div>

      <AuctionTracker event={event} players={MOCK_AUCTION_PLAYERS} />

      <section className="pt-6 border-t border-charcoal-800">
        <AuctionBidRoom />
      </section>
    </div>
  );
}

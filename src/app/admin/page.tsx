import { requireAdmin } from "@/lib/authGuard";
import { getServerSupabase } from "@/lib/supabaseServer";
import Link from "next/link";
import { formatTimeAgo } from "@/lib/utils";
import { TradeStatusBadge } from "@/components/common/Badge";
import { Database, Gavel, FileText, Repeat, Video } from "lucide-react";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const supabase = await getServerSupabase();

  const [{ data: articles }, { data: trades }, { data: videos }] = await Promise.all([
    supabase.from("articles").select("id,title,category,published_at").order("published_at", { ascending: false }).limit(5),
    supabase.from("trades").select("id,player_name,from_team,to_team,estimated_fee_cr,status").limit(4),
    supabase.from("videos").select("id,title,thumbnail,published_at").limit(5),
  ]);

  const stats = [
    { label: "Total Articles",       value: (articles?.length ?? 0).toString(), trend: "Live from Supabase",  icon: FileText, color: "text-sky-400" },
    { label: "Active Trade Reports", value: (trades?.length   ?? 0).toString(), trend: "Live from Supabase",  icon: Repeat,   color: "text-[#E53935]" },
    { label: "Video Count",          value: (videos?.length   ?? 0).toString(), trend: "Live from Supabase",  icon: Video,    color: "text-[#F59E0B]" },
    { label: "Upcoming Auctions",    value: "—",                                trend: "Manage in Auctions",  icon: Gavel,    color: "text-emerald-400" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">Editorial CMS Dashboard</h1>
          <p className="text-xs sm:text-sm text-[#A3A8B3] mt-1">Manage stories, trades, auctions, and live broadcasts.</p>
        </div>
        <div className="p-3 bg-[#20242C] border border-[#303640] rounded flex items-center gap-3 shrink-0">
          <Database className="w-5 h-5 text-[#E53935]" />
          <div className="text-xs">
            <span className="font-bold text-white block">Live</span>
            <span className="text-[11px] text-[#A3A8B3]">Connected to Supabase</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="p-5 rounded bg-[#20242C] border border-[#303640] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#A3A8B3] uppercase tracking-wider">{s.label}</span>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className="mt-3">
                <span className="text-3xl font-extrabold font-heading text-white">{s.value}</span>
                <span className="text-xs text-[#A3A8B3] block mt-1">{s.trend}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Articles */}
        <div className="lg:col-span-7 bg-[#20242C] border border-[#303640] rounded p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#303640]">
            <h3 className="font-heading font-bold text-base text-white">Recent Newsroom Publishes</h3>
            <Link href="/admin/articles" className="text-xs text-[#E53935] hover:text-white font-bold">Manage All →</Link>
          </div>
          <div className="space-y-3">
            {articles && articles.length > 0 ? articles.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 p-3 rounded bg-[#191D25] border border-[#303640] text-xs">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="uppercase text-[10px] font-bold text-[#E53935]">{a.category}</span>
                    <span className="text-[#303640]">•</span>
                    <span className="text-[#A3A8B3]">{formatTimeAgo(a.published_at)}</span>
                  </div>
                  <h4 className="font-bold text-white truncate">{a.title}</h4>
                </div>
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded shrink-0">Published</span>
              </div>
            )) : (
              <p className="text-sm text-[#A3A8B3] py-6 text-center">No articles yet — create the first one.</p>
            )}
          </div>
        </div>

        {/* Trade Desk */}
        <div className="lg:col-span-5 bg-[#20242C] border border-[#303640] rounded p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#303640]">
            <h3 className="font-heading font-bold text-base text-white">IPL Trade Verification Desk</h3>
            <Link href="/admin/trades" className="text-xs text-[#E53935] hover:text-white font-bold">View Desk →</Link>
          </div>
          <div className="space-y-3">
            {trades && trades.length > 0 ? trades.map((t) => (
              <div key={t.id} className="p-3 rounded bg-[#191D25] border border-[#303640] text-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-white">{t.player_name}</span>
                  <TradeStatusBadge status={t.status} />
                </div>
                <div className="flex items-center justify-between text-[#A3A8B3]">
                  <span>{t.from_team} → {t.to_team}</span>
                  <span className="text-[#F59E0B] font-mono font-bold">Est. ₹{t.estimated_fee_cr} Cr</span>
                </div>
              </div>
            )) : (
              <p className="text-sm text-[#A3A8B3] py-6 text-center">No trade reports yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Settings, Save, Database, Globe } from "lucide-react";

export default function AdminSettingsPage() {
  const [siteTitle, setSiteTitle] = useState("CRICKET HUSTLE");
  const [tagline, setTagline] = useState("THE GAME NEVER STOPS.");
  const [tickerSpeed, setTickerSpeed] = useState("45s");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold font-heading text-white">
          Newsroom & System Settings
        </h1>
        <p className="text-xs text-[#A3A8B3] mt-0.5">
          Configure site metadata, Supabase credentials, cache controls, and wire behavior.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Newsroom Identity */}
        <div className="p-6 rounded-xl bg-[#20242C] border border-[#303640] space-y-4">
          <h3 className="font-heading font-bold text-base text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#E53935]" />
            Publication Identity
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-white font-bold mb-1">Publication Name</label>
              <input
                type="text"
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-white font-bold mb-1">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white"
              />
            </div>
          </div>
        </div>

        {/* Supabase Connection Architecture */}
        <div className="p-6 rounded-xl bg-[#20242C] border border-[#303640] space-y-4">
          <h3 className="font-heading font-bold text-base text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-[#E53935]" />
            Supabase PostgreSQL Credentials (Phase 2)
          </h3>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[#A3A8B3] font-bold mb-1">NEXT_PUBLIC_SUPABASE_URL</label>
              <input
                type="text"
                readOnly
                value="https://placeholder-cricket-hustle.supabase.co (Configured in .env)"
                className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-[#A3A8B3] font-mono"
              />
            </div>
            <div>
              <label className="block text-[#A3A8B3] font-bold mb-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</label>
              <input
                type="password"
                readOnly
                value="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_anon_key_cricket_hustle"
                className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-[#A3A8B3] font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="text-xs text-emerald-400 font-bold">
              ✓ Settings saved in local session!
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="flex items-center gap-2 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-5 py-2.5 rounded shadow transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
}

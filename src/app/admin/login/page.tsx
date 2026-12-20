"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

// The URL Supabase will redirect to after magic link click.
// Must be whitelisted in Supabase → Authentication → URL Configuration → Redirect URLs.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin";
  const urlError = searchParams.get("error");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      router.push(next);
      router.refresh();
    }
  };

  const handleMagicLink = async () => {
    if (!email) { setError("Enter your email first."); return; }
    setError(null);
    setInfo(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        // After clicking the magic link, Supabase sends the user here.
        // This route exchanges the code for a session and redirects to /admin.
        emailRedirectTo: `${SITE_URL}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setLoading(false);
    if (error) setError(error.message);
    else setInfo("Magic link sent! Check your email and click the link to sign in.");
  };

  return (
    <div className="min-h-screen bg-[#111318] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="mb-8 text-center">
          <span className="text-2xl font-extrabold tracking-tight text-white font-heading">
            CRICKET<span className="text-[#E53935]"> HUSTLE</span>
          </span>
          <p className="text-[#A3A8B3] text-xs mt-1 uppercase tracking-widest">Admin CMS</p>
        </div>

        {/* Card */}
        <div className="bg-[#20242C] border border-[#303640] rounded-lg p-6 shadow-2xl">
          <h1 className="text-lg font-bold text-white mb-5">Sign in to your account</h1>

          {(error || urlError) && (
            <div className="mb-4 px-3 py-2 bg-[#E53935]/10 border border-[#E53935]/40 rounded text-sm text-[#E53935]">
              {error ?? "Authentication failed. Please try again."}
            </div>
          )}
          {info && (
            <div className="mb-4 px-3 py-2 bg-emerald-500/10 border border-emerald-500/40 rounded text-sm text-emerald-400">
              {info}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E53935] hover:bg-[#C62828] disabled:opacity-60 text-white font-bold py-2.5 rounded text-sm transition-colors"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#303640]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#20242C] px-2 text-xs text-[#A3A8B3]">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleMagicLink}
            disabled={loading}
            className="w-full border border-[#303640] hover:border-[#E53935] text-[#A3A8B3] hover:text-white font-semibold py-2.5 rounded text-sm transition-colors disabled:opacity-60"
          >
            Send Magic Link
          </button>

          <p className="mt-4 text-center text-xs text-[#A3A8B3]">
            Need an admin account?{" "}
            <a
              href={`/admin/register?next=${encodeURIComponent(next)}`}
              className="text-[#E53935] hover:underline font-semibold"
            >
              Sign up
            </a>
          </p>
        </div>

        <p className="text-center text-xs text-[#A3A8B3] mt-6">
          Cricket Hustle Editorial CMS &mdash; Authorised Personnel Only
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111318]" />}>
      <AdminLoginForm />
    </Suspense>
  );
}

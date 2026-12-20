"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { registerAdminAccountAction } from "../actions";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function AdminRegisterForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/admin";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await registerAdminAccountAction({ name, email, password });

    if (res.error) {
      setError(res.error);
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      router.push(`/admin/login?next=${encodeURIComponent(next)}`);
      return;
    }

    router.push(next);
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#111318] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="text-2xl font-extrabold tracking-tight text-white font-heading">
            CRICKET<span className="text-[#E53935]"> HUSTLE</span>
          </span>
          <p className="text-[#A3A8B3] text-xs mt-1 uppercase tracking-widest">
            Admin CMS
          </p>
        </div>

        <div className="bg-[#20242C] border border-[#303640] rounded-lg p-6 shadow-2xl">
          <h1 className="text-lg font-bold text-white mb-5">
            Create admin account
          </h1>

          {error && (
            <div className="mb-4 px-3 py-2 bg-[#E53935]/10 border border-[#E53935]/40 rounded text-sm text-[#E53935]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Admin Name"
                className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">
                Email
              </label>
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
              <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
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
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-[#A3A8B3]">
            Already have an account?{" "}
            <a
              href={`/admin/login?next=${encodeURIComponent(next)}`}
              className="text-[#E53935] hover:underline font-semibold"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminRegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111318]" />}>
      <AdminRegisterForm />
    </Suspense>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { registerAdminAccountAction } from "../actions";

export default function AdminRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const res = await registerAdminAccountAction({ name, email, password, role });
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccess(`Account created for ${res.email} with role "${res.role}".`);
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="max-w-lg mx-auto py-8 px-4 space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-xs text-[#A3A8B3] hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
      </Link>

      <div className="bg-[#20242C] border border-[#303640] rounded-xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-[#E53935]" />
          <div>
            <h1 className="text-lg font-bold text-white">Add Editorial / Admin Account</h1>
            <p className="text-xs text-[#A3A8B3]">Restricted to existing administrators only.</p>
          </div>
        </div>

        {error && (
          <div className="px-3 py-2 bg-[#E53935]/10 border border-[#E53935]/40 rounded text-xs text-[#E53935]">
            {error}
          </div>
        )}
        {success && (
          <div className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/40 rounded text-xs text-emerald-400">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Editor Name"
              className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@example.com"
              className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">
              Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white placeholder-[#A3A8B3] focus:outline-none focus:border-[#E53935]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A3A8B3] mb-1.5">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-[#111318] border border-[#303640] rounded px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#E53935]"
            >
              <option value="editor">Editor</option>
              <option value="writer">Writer</option>
              <option value="contributor">Contributor</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#E53935] hover:bg-[#C62828] disabled:opacity-60 text-white font-bold py-2.5 rounded text-sm transition-colors"
          >
            {loading ? "Creating account..." : "Create Team Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Shield } from "lucide-react";
import type { TeamMemberRow } from "@/app/admin/users/page";
import { updateMemberRoleAction } from "@/app/admin/users/actions";

interface Props {
  members: TeamMemberRow[];
  callerRole: string;
  callerId: string;
}

function getInitials(name: string): string {
  const parts = (name || "U").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (name || "U").slice(0, 2).toUpperCase();
}

export function AdminUsersClient({ members, callerRole, callerId }: Props) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canManage = ["superadmin", "admin"].includes(callerRole);

  const handleRoleChange = async (userId: string, role: string) => {
    setBusyId(userId);
    setError(null);
    setFeedback(null);
    const res = await updateMemberRoleAction(userId, role);
    setBusyId(null);
    if (res.error) setError(res.error);
    else {
      setFeedback("Role updated successfully.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            Editorial Team &amp; Role-Based Access
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Live roster fetched directly from Supabase (<code className="text-slate-300">public.profiles</code>).
          </p>
        </div>

        <Link
          href="/admin/register"
          className="inline-flex items-center gap-1.5 bg-[#F04438] hover:bg-[#D92D20] text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Team Member</span>
        </Link>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          {feedback}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[#303640] bg-[#181C24] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#111318] text-[#A3A8B3] uppercase text-[10px] border-b border-[#303640]">
            <tr>
              <th className="px-5 py-3.5">Staff Member</th>
              <th className="px-5 py-3.5">Assigned Role</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Manage Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A3140]">
            {members.map((m) => (
              <tr key={m.id} className="hover:bg-[#202634]/60">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#F04438]/20 text-[#F04438] border border-[#F04438]/30 flex items-center justify-center font-bold text-xs shrink-0">
                      {getInitials(m.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span className="truncate">{m.name}</span>
                        {m.id === callerId && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#A3A8B3] truncate">{m.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#111318] border border-[#303640] text-white font-semibold capitalize">
                    <Shield className="w-3 h-3 text-[#F04438]" />
                    {m.role}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-emerald-400 font-bold">● Active</span>
                </td>
                <td className="px-5 py-4 text-right">
                  {canManage && m.id !== callerId ? (
                    <select
                      value={m.role}
                      disabled={busyId === m.id}
                      onChange={(e) => handleRoleChange(m.id, e.target.value)}
                      className="bg-[#111318] border border-[#303640] rounded px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {callerRole === "superadmin" && <option value="superadmin">superadmin</option>}
                      <option value="admin">admin</option>
                      <option value="editor">editor</option>
                      <option value="writer">writer</option>
                      <option value="contributor">contributor</option>
                    </select>
                  ) : (
                    <span className="text-[#64748B] text-[11px]">
                      {m.id === callerId ? "Current user" : "View only"}
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {members.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[#A3A8B3]">
                  No profiles found in Supabase yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

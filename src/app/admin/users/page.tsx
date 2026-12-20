"use client";

import React from "react";
import { Users, Shield, Plus } from "lucide-react";
import Image from "next/image";

export default function AdminUsersPage() {
  const users = [
    {
      name: "Arjun Venkat",
      email: "arjun@crickethustle.com",
      role: "Super Admin & Chief Editor",
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
    },
    {
      name: "Rohit Saxena",
      email: "rohit@crickethustle.com",
      role: "Senior Tactics Writer",
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop",
    },
    {
      name: "Priya Nair",
      email: "priya@crickethustle.com",
      role: "Investigative Reporter",
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300&auto=format&fit=crop",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            Editorial Team & Role-Based Access
          </h1>
          <p className="text-xs text-[#A3A8B3] mt-0.5">
            Manage permissions, authors, desk editors, and RBAC tiers (ready for Supabase Auth in Phase 2).
          </p>
        </div>
        <button
          onClick={() => alert("Invite flow will link to Supabase Auth in Phase 2!")}
          className="flex items-center gap-1.5 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold px-4 py-2 rounded transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Invite Team Member</span>
        </button>
      </div>

      <div className="rounded-xl bg-[#20242C] border border-[#303640] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#191D25] text-[#A3A8B3] uppercase font-bold tracking-wider border-b border-[#303640]">
              <tr>
                <th className="p-4">Staff Member</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303640]">
              {users.map((u, i) => (
                <tr key={i} className="hover:bg-[#191D25] transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#111318] shrink-0 border border-[#303640]">
                        <Image
                          src={u.avatar}
                          alt={u.name}
                          fill
                          className="object-cover"
                          sizes="36px"
                        />
                      </div>
                      <div>
                        <span className="font-bold text-white block">{u.name}</span>
                        <span className="text-[11px] text-[#A3A8B3]">{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="bg-[#191D25] text-white border border-[#303640] px-2.5 py-1 rounded text-[10px] font-bold">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {u.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => alert("Role editor will connect in Phase 2!")}
                      className="text-[#A3A8B3] hover:text-white font-bold text-xs"
                    >
                      Edit Permissions
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

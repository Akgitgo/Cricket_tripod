import React from "react";
import { cn } from "@/lib/utils";
import { TradeStatus } from "@/types";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "red" | "gold" | "blue" | "green" | "charcoal" | "outline";
  className?: string;
}

export function Badge({ children, variant = "red", className }: BadgeProps) {
  const variantStyles = {
    red: "bg-[#E53935]/15 text-[#E53935] border-[#E53935]/30",
    gold: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    blue: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    green: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    charcoal: "bg-[#20242C] text-[#A3A8B3] border-[#303640]",
    outline: "border-[#303640] text-[#A3A8B3] hover:text-white",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border transition-colors",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function TradeStatusBadge({ status }: { status: TradeStatus | string }) {
  const configs: Record<
    string,
    { label: string; color: string; border: string; bg: string }
  > = {
    CONFIRMED: {
      label: "CONFIRMED",
      color: "text-emerald-400",
      border: "border-emerald-500/40",
      bg: "bg-emerald-500/15",
    },
    "OFFICIALLY REPORTED": {
      label: "OFFICIALLY REPORTED",
      color: "text-sky-400",
      border: "border-sky-500/40",
      bg: "bg-sky-500/15",
    },
    "ADVANCED DISCUSSIONS": {
      label: "ADVANCED DISCUSSIONS",
      color: "text-purple-400",
      border: "border-purple-500/40",
      bg: "bg-purple-500/15",
    },
    RUMOURED: {
      label: "RUMOURED",
      color: "text-amber-400",
      border: "border-amber-500/40",
      bg: "bg-amber-500/15",
    },
    SPECULATION: {
      label: "SPECULATION",
      color: "text-zinc-300",
      border: "border-zinc-600",
      bg: "bg-zinc-800/60",
    },
    REJECTED: {
      label: "REJECTED",
      color: "text-rose-400",
      border: "border-rose-500/40",
      bg: "bg-rose-500/15",
    },
  };

  const config = configs[status.toUpperCase()] || configs.RUMOURED;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded border font-mono",
        config.color,
        config.border,
        config.bg
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.color.replace("text-", "bg-"))} />
      <span>{config.label}</span>
    </span>
  );
}

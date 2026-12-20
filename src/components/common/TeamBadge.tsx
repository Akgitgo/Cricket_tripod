import React from "react";

const TEAM_STYLES: Record<string, { bg: string; fg: string; ring: string }> = {
  // IPL Franchises
  CSK: { bg: "#F5C518", fg: "#111827", ring: "#D4A30A" },
  MI: { bg: "#004BA0", fg: "#FFFFFF", ring: "#003573" },
  RCB: { bg: "#DA1818", fg: "#FFFFFF", ring: "#9E1010" },
  KKR: { bg: "#3A225D", fg: "#F7D54E", ring: "#271640" },
  SRH: { bg: "#F26522", fg: "#FFFFFF", ring: "#C44C12" },
  RR: { bg: "#E91E76", fg: "#FFFFFF", ring: "#B8145C" },
  DC: { bg: "#17479E", fg: "#FFFFFF", ring: "#103270" },
  GT: { bg: "#1B2133", fg: "#E2C275", ring: "#0F1420" },
  LSG: { bg: "#00A9E0", fg: "#FFFFFF", ring: "#007EA8" },
  PBKS: { bg: "#D71920", fg: "#FFFFFF", ring: "#A11116" },
  // International Teams
  IND: { bg: "#0B5ED7", fg: "#FFFFFF", ring: "#084298" },
  AUS: { bg: "#FACC15", fg: "#14532D", ring: "#CA8A04" },
  ENG: { bg: "#0F2B5B", fg: "#FFFFFF", ring: "#091B3A" },
  SA: { bg: "#15803D", fg: "#FDE047", ring: "#14532D" },
  RSA: { bg: "#15803D", fg: "#FDE047", ring: "#14532D" },
  NZ: { bg: "#111827", fg: "#FFFFFF", ring: "#000000" },
  PAK: { bg: "#01411C", fg: "#FFFFFF", ring: "#012B12" },
  SL: { bg: "#0033A0", fg: "#FACC15", ring: "#00226B" },
  WI: { bg: "#7B182C", fg: "#FDE68A", ring: "#540F1D" },
  BAN: { bg: "#006A4E", fg: "#FFFFFF", ring: "#004734" },
  AFG: { bg: "#1D4ED8", fg: "#FFFFFF", ring: "#1E3A8A" },
  IRE: { bg: "#16A34A", fg: "#FFFFFF", ring: "#15803D" },
  ZIM: { bg: "#DC2626", fg: "#FDE047", ring: "#991B1B" },
};

interface TeamBadgeProps {
  code: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

/**
 * Crisp geometric franchise/country monogram crest — replaces emojis everywhere.
 */
export function TeamBadge({ code, size = "sm", className = "" }: TeamBadgeProps) {
  const key = (code || "TBD").toUpperCase().trim().slice(0, 4);
  const style = TEAM_STYLES[key] || { bg: "#1E293B", fg: "#FFFFFF", ring: "#334155" };

  const dim =
    size === "xs"
      ? "w-5 h-5 text-[8px] rounded"
      : size === "sm"
        ? "w-7 h-7 text-[9px] rounded-md"
        : size === "lg"
          ? "w-12 h-12 text-xs rounded-xl"
          : "w-9 h-9 text-[10px] rounded-lg";

  return (
    <span
      className={`inline-flex items-center justify-center font-heading font-extrabold tracking-tight shrink-0 select-none ${dim} ${className}`}
      style={{
        backgroundColor: style.bg,
        color: style.fg,
        boxShadow: `inset 0 0 0 1px ${style.ring}`,
      }}
      aria-label={key}
    >
      {key.slice(0, 4)}
    </span>
  );
}

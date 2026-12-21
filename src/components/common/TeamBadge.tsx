"use client";

import React, { useState } from "react";

const IPL_LOGO_CODES = new Set([
  "CSK", "MI", "RCB", "KKR", "SRH", "RR", "DC", "GT", "LSG", "PBKS",
]);

const COUNTRY_FLAG_CODES: Record<string, string> = {
  // ICC Full Members
  IND: "in", INDIA: "in",
  AUS: "au", AUSTRALIA: "au",
  ENG: "gb-eng", ENGLAND: "gb-eng",
  SA: "za", RSA: "za", "SOUTH AFRICA": "za",
  NZ: "nz", "NEW ZEALAND": "nz",
  PAK: "pk", PAKISTAN: "pk",
  SL: "lk", "SRI LANKA": "lk",
  BAN: "bd", BANGLADESH: "bd",
  AFG: "af", AFGHANISTAN: "af",
  IRE: "ie", IRELAND: "ie",
  ZIM: "zw", ZIMBABWE: "zw",
  // Associates & Emerging
  NED: "nl", NETHERLANDS: "nl",
  SCO: "gb-sct", SCOTLAND: "gb-sct",
  USA: "us", "UNITED STATES": "us",
  CAN: "ca", CANADA: "ca",
  NEP: "np", NEPAL: "np",
  OMA: "om", OMAN: "om",
  NAM: "na", NAMIBIA: "na",
  UAE: "ae", "UNITED ARAB EMIRATES": "ae",
  PNG: "pg", "PAPUA NEW GUINEA": "pg",
  HK: "hk", HKG: "hk", "HONG KONG": "hk",
  UGA: "ug", UGANDA: "ug",
  KEN: "ke", KENYA: "ke",
  BER: "bm", BERMUDA: "bm",
  JER: "je", JERSEY: "je",
  ITA: "it", ITALY: "it",
  SIN: "sg", SGP: "sg", SINGAPORE: "sg",
  MAS: "my", MALAYSIA: "my",
  THA: "th", THAILAND: "th",
  JPN: "jp", JAPAN: "jp",
  GER: "de", GERMANY: "de",
  DEN: "dk", DENMARK: "dk",
  KUW: "kw", KUWAIT: "kw",
  BHR: "bh", BAHRAIN: "bh",
  QAT: "qa", QATAR: "qa",
  SAU: "sa", "SAUDI ARABIA": "sa",
  TAN: "tz", TZA: "tz", TANZANIA: "tz",
  NGA: "ng", NIGERIA: "ng",
  RWA: "rw", RWANDA: "rw",
  ARG: "ar", ARGENTINA: "ar",
  BRA: "br", BRAZIL: "br",
  ESP: "es", SPAIN: "es",
  POR: "pt", PORTUGAL: "pt",
  FRA: "fr", FRANCE: "fr",
  MLT: "mt", MALTA: "mt",
  AUT: "at", AUSTRIA: "at",
  JAM: "jm", JAMAICA: "jm",
  BAR: "bb", BRB: "bb", BARBADOS: "bb",
  TTO: "tt", "TRINIDAD AND TOBAGO": "tt",
  GUY: "gy", GUYANA: "gy",
};

// Distinctive palette for Indian domestic state teams (BCCI Ranji / SMAT / VHT)
const STATE_TEAM_STYLES: Record<string, { bg: string; fg: string; ring: string }> = {
  MUM: { bg: "#1E3A8A", fg: "#FACC15", ring: "#172554" },
  KAR: { bg: "#991B1B", fg: "#FEF08A", ring: "#7F1D1D" },
  TN: { bg: "#D97706", fg: "#111827", ring: "#92400E" },
  DEL: { bg: "#1D4ED8", fg: "#FFFFFF", ring: "#1E3A8A" },
  GUJ: { bg: "#0F766E", fg: "#FFFFFF", ring: "#115E59" },
  SAU: { bg: "#EA580C", fg: "#FFFFFF", ring: "#9A3412" },
  BAR: { bg: "#7C2D12", fg: "#FDE68A", ring: "#451A03" },
  MAH: { bg: "#C2410C", fg: "#FFFFFF", ring: "#7C2D12" },
  VID: { bg: "#B91C1C", fg: "#FFFFFF", ring: "#7F1D1D" },
  BEN: { bg: "#047857", fg: "#FFFFFF", ring: "#065F46" },
  UP: { bg: "#0369A1", fg: "#FFFFFF", ring: "#0C4A6E" },
  MP: { bg: "#4338CA", fg: "#FFFFFF", ring: "#312E81" },
  RAJ: { bg: "#BE185D", fg: "#FFFFFF", ring: "#831843" },
  PUN: { bg: "#DC2626", fg: "#FFFFFF", ring: "#991B1B" },
  HAR: { bg: "#15803D", fg: "#FFFFFF", ring: "#14532D" },
  HP: { bg: "#0E7490", fg: "#FFFFFF", ring: "#155E75" },
  JK: { bg: "#3730A3", fg: "#FFFFFF", ring: "#1E1B4B" },
  HYD: { bg: "#0F172A", fg: "#F97316", ring: "#334155" },
  AP: { bg: "#0284C7", fg: "#FFFFFF", ring: "#075985" },
  KER: { bg: "#166534", fg: "#FDE047", ring: "#14532D" },
  GOA: { bg: "#0D9488", fg: "#FFFFFF", ring: "#115E59" },
  ODI: { bg: "#6D28D9", fg: "#FFFFFF", ring: "#4C1D95" },
  JHA: { bg: "#047857", fg: "#FDE68A", ring: "#064E3B" },
  ASS: { bg: "#9F1239", fg: "#FFFFFF", ring: "#881337" },
  SER: { bg: "#1E293B", fg: "#E2E8F0", ring: "#0F172A" },
  RLY: { bg: "#334155", fg: "#FACC15", ring: "#0F172A" },
  CHH: { bg: "#B45309", fg: "#FFFFFF", ring: "#78350F" },
  BIH: { bg: "#A16207", fg: "#FFFFFF", ring: "#713F12" },
  TRI: { bg: "#7E22CE", fg: "#FFFFFF", ring: "#581C87" },
  MIZ: { bg: "#0891B2", fg: "#FFFFFF", ring: "#155E75" },
  NAG: { bg: "#4D7C0F", fg: "#FFFFFF", ring: "#365314" },
  MEG: { bg: "#0F766E", fg: "#FDE68A", ring: "#134E4A" },
  MAN: { bg: "#BE123C", fg: "#FFFFFF", ring: "#881337" },
  ARU: { bg: "#1D4ED8", fg: "#FDE047", ring: "#1E3A8A" },
  SIK: { bg: "#4F46E5", fg: "#FFFFFF", ring: "#3730A3" },
  UTK: { bg: "#15803D", fg: "#FFFFFF", ring: "#166534" },
  CHA: { bg: "#2563EB", fg: "#FFFFFF", ring: "#1D4ED8" },
  PON: { bg: "#0369A1", fg: "#FDE68A", ring: "#075985" },
  WI: { bg: "#7B182C", fg: "#FDE68A", ring: "#540F1D" },
};

function resolveCountryIso(code: string, name?: string): string | null {
  const candidates = [code, name || ""]
    .map((s) =>
      s
        .toUpperCase()
        .replace(/WOMEN|MEN|UNDER-19|U19|LIONS|SHAHEENS|EMERGING|XI|\bA\b|-W|-A|-M|-U19/g, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(Boolean);

  for (const c of candidates) {
    if (COUNTRY_FLAG_CODES[c]) return COUNTRY_FLAG_CODES[c];
    for (const [k, iso] of Object.entries(COUNTRY_FLAG_CODES)) {
      if (k.length >= 4 && c.includes(k)) return iso;
    }
  }
  return null;
}

interface TeamBadgeProps {
  code: string;
  name?: string;
  imgUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

/**
 * Priority:
 * 1. Real logo URL from live CricketData API (covers BCCI state teams & associates!)
 * 2. Local official IPL PNG logo (/logos/{CODE}.png)
 * 3. Local country SVG flag (/flags/{iso}.svg) — supports Women, A, U19 & Lions variants
 * 4. Distinctive monogram crest for Indian domestic state teams & confederations
 */
export function TeamBadge({ code, name, imgUrl, size = "sm", className = "" }: TeamBadgeProps) {
  const [apiImgErr, setApiImgErr] = useState(false);
  const [localImgErr, setLocalImgErr] = useState(false);

  const raw = (code || "TBD").toUpperCase().trim();
  const shortKey = raw.slice(0, 4);

  const dimClass =
    size === "xs"
      ? "w-5 h-5"
      : size === "sm"
        ? "w-7 h-7"
        : size === "lg"
          ? "w-12 h-12"
          : "w-9 h-9";

  // 1. Live API logo URL (skip placeholder/default icons if empty)
  if (imgUrl && !apiImgErr && !imgUrl.includes("default-team") && !imgUrl.includes("no-image")) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 select-none overflow-hidden rounded-full bg-[#0B0D11] ring-1 ring-white/15 ${dimClass} ${className}`}
        title={name || raw}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgUrl}
          alt={`${name || raw} logo`}
          loading="lazy"
          onError={() => setApiImgErr(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  // 2. Local official IPL franchise PNG logo
  if (!localImgErr && IPL_LOGO_CODES.has(raw)) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 select-none overflow-hidden rounded-full bg-[#0B0D11] ring-1 ring-white/20 shadow-sm ${dimClass} ${className}`}
        title={name || raw}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/logos/${raw}.png`}
          alt={`${raw} logo`}
          loading="lazy"
          onError={() => setLocalImgErr(true)}
          className="w-full h-full object-cover scale-[1.04]"
        />
      </span>
    );
  }

  // 3. Local country SVG flag (with smart Women / A / U19 / Lions normalization)
  const isoCode = resolveCountryIso(raw, name);
  if (!localImgErr && isoCode) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 select-none overflow-hidden rounded-sm border border-[#E2E8F0] bg-[#F8FAFC] ${
          size === "xs"
            ? "w-5 h-3.5"
            : size === "sm"
              ? "w-7 h-5"
              : size === "lg"
                ? "w-12 h-8"
                : "w-9 h-6"
        } ${className}`}
        title={name || raw}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/flags/${isoCode}.svg`}
          alt={`${name || raw} flag`}
          loading="lazy"
          onError={() => setLocalImgErr(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  // 4. Clean color-coded monogram crest (Indian domestic state teams + WI)
  const stateKey = raw.replace(/[^A-Z]/g, "").slice(0, 3);
  const style =
    STATE_TEAM_STYLES[raw] ||
    STATE_TEAM_STYLES[stateKey] || { bg: "#1E293B", fg: "#FFFFFF", ring: "#334155" };

  const textDim =
    size === "xs"
      ? "text-[8px] rounded"
      : size === "sm"
        ? "text-[9px] rounded-md"
        : size === "lg"
          ? "text-xs rounded-xl"
          : "text-[10px] rounded-lg";

  return (
    <span
      className={`inline-flex items-center justify-center font-heading font-extrabold tracking-tight shrink-0 select-none ${dimClass} ${textDim} ${className}`}
      style={{
        backgroundColor: style.bg,
        color: style.fg,
        boxShadow: `inset 0 0 0 1px ${style.ring}`,
      }}
      title={name || raw}
      aria-label={name || shortKey}
    >
      {shortKey.slice(0, 3)}
    </span>
  );
}

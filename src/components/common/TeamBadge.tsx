"use client";

import React, { useState } from "react";

const IPL_LOGO_CODES = new Set([
  "CSK",
  "MI",
  "RCB",
  "KKR",
  "SRH",
  "RR",
  "DC",
  "GT",
  "LSG",
  "PBKS",
]);

const COUNTRY_FLAG_CODES: Record<string, string> = {
  // ICC Full Members
  IND: "in", INDIA: "in", "IND-W": "in", "IND-A": "in",
  AUS: "au", AUSTRALIA: "au", "AUS-W": "au", "AUS-A": "au",
  ENG: "gb-eng", ENGLAND: "gb-eng", "ENG-W": "gb-eng",
  SA: "za", RSA: "za", "SOUTH AFRICA": "za", "SA-W": "za",
  NZ: "nz", "NEW ZEALAND": "nz", "NZ-W": "nz",
  PAK: "pk", PAKISTAN: "pk", "PAK-W": "pk",
  SL: "lk", "SRI LANKA": "lk", "SL-W": "lk",
  BAN: "bd", BANGLADESH: "bd", "BAN-W": "bd",
  AFG: "af", AFGHANISTAN: "af",
  IRE: "ie", IRELAND: "ie",
  ZIM: "zw", ZIMBABWE: "zw",
  // Top ICC Associates & Emerging Nations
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
  CAY: "ky", "CAYMAN ISLANDS": "ky",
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

const TEAM_STYLES: Record<string, { bg: string; fg: string; ring: string }> = {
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
  IND: { bg: "#0B5ED7", fg: "#FFFFFF", ring: "#084298" },
  WI: { bg: "#7B182C", fg: "#FDE68A", ring: "#540F1D" },
};

interface TeamBadgeProps {
  code: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

/**
 * Renders real vector IPL franchise logos (/logos/{CODE}.svg) and crisp
 * country SVG flags (flagcdn.com) with a clean monogram fallback.
 */
export function TeamBadge({ code, size = "sm", className = "" }: TeamBadgeProps) {
  const [imgError, setImgError] = useState(false);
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

  // 1. Real vector IPL franchise logo
  if (!imgError && IPL_LOGO_CODES.has(raw)) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 select-none overflow-hidden rounded-md bg-white/95 p-0.5 border border-[#E2E8F0] ${dimClass} ${className}`}
        title={raw}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/logos/${raw}.svg`}
          alt={`${raw} logo`}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  // 2. Real country SVG flag via flagcdn.com
  const isoCode = COUNTRY_FLAG_CODES[raw];
  if (!imgError && isoCode) {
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
        title={raw}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://flagcdn.com/${isoCode}.svg`}
          alt={`${raw} flag`}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  // 3. Clean monogram fallback (e.g., WI or club teams)
  const style = TEAM_STYLES[shortKey] || { bg: "#1E293B", fg: "#FFFFFF", ring: "#334155" };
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
      aria-label={shortKey}
    >
      {shortKey}
    </span>
  );
}

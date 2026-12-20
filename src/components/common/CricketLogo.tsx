import React from "react";

interface CricketLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

/**
 * Original Cricket Hustle brand mark — crisp geometric crest with zero emojis.
 */
export function CricketLogo({
  variant = "light",
  size = "md",
  showTagline = false,
}: CricketLogoProps) {
  const markSize = size === "lg" ? 40 : size === "sm" ? 28 : 34;
  const titleClass =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
        ? "text-base"
        : "text-lg sm:text-[19px]";
  const primaryText = variant === "dark" ? "text-white" : "text-[#111827]";
  const subText = variant === "dark" ? "text-slate-400" : "text-[#64748B]";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="8" fill="#F04438" />
        {/* Stylized three stumps */}
        <rect x="12" y="13" width="3" height="17" rx="1.5" fill="#FFFFFF" />
        <rect x="18.5" y="11" width="3" height="19" rx="1.5" fill="#FFFFFF" />
        <rect x="25" y="13" width="3" height="17" rx="1.5" fill="#FFFFFF" />
        {/* Dynamic bail / speed stroke */}
        <rect x="11" y="9" width="18" height="2.6" rx="1.3" fill="#FF8A24" />
        {/* Cricket ball accent */}
        <circle cx="29" cy="27" r="4" fill="#111827" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>

      <div className="flex flex-col leading-none">
        <div className={`font-heading font-extrabold tracking-tight ${titleClass}`}>
          <span className={primaryText}>CRICKET</span>
          <span className="text-[#F04438] ml-1">HUSTLE</span>
        </div>
        {showTagline && (
          <span className={`text-[9px] font-bold tracking-[0.18em] uppercase mt-1 ${subText}`}>
            The Game Never Stops.
          </span>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";

interface EditorialImageProps {
  src?: string | null;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

/**
 * Reusable editorial image component with consistent aspect ratio,
 * lazy loading, and graceful fallback so broken images never appear.
 */
export function EditorialImage({
  src,
  alt,
  fallbackSrc = "/images/hero-ipl-stadium.jpg",
  className = "",
  aspectClass = "aspect-[16/9]",
  priority = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);
  const effectiveSrc = !src || failed ? fallbackSrc : src;

  return (
    <div className={`relative w-full overflow-hidden bg-[#E2E8F0] ${aspectClass}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={effectiveSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        onError={() => {
          if (!failed) setFailed(true);
        }}
        className={`w-full h-full object-cover transition-transform duration-300 ${className}`}
      />
    </div>
  );
}

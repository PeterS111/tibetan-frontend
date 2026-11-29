// app/components/stories/StoryCoverImage.tsx
"use client";

import { useState } from "react";
import { BookOpenText } from "lucide-react";

interface StoryCoverImageProps {
  src: string;
  alt: string;
  tibetanTitle: string;
  tag: string;
  variant?: "card" | "hero";
  loading?: "eager" | "lazy";
  className?: string;
}

export function StoryCoverImage({
  src,
  alt,
  tibetanTitle,
  tag,
  variant = "card",
  loading = "lazy",
  className = "",
}: StoryCoverImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showFallback = !src || failedSrc === src;

  if (!showFallback) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        fetchPriority={loading === "eager" ? "high" : undefined}
        onError={() => setFailedSrc(src)}
        className={`bg-[#091e36] object-cover object-center ${className}`}
      />
    );
  }

  if (variant === "hero") {
    return (
      <div
        aria-hidden="true"
        className={`relative overflow-hidden bg-gradient-to-br from-[#091e36] via-ink to-[#153b63] ${className}`}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-64 w-64 rounded-full bg-brand/10 blur-3xl" />
        <img
          src="/motif_mandala_gold.png"
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          className="pointer-events-none select-none absolute -right-16 top-1/2 -translate-y-1/2 w-80 h-80 object-contain opacity-[0.09]"
        />
        <div className="pointer-events-none select-none absolute inset-y-0 right-6 hidden md:flex items-center font-tibetan text-[7rem] leading-normal text-white/[0.045]">
          {tibetanTitle}
        </div>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden bg-gradient-to-br from-[#091e36] via-ink to-[#163c65] flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
    >
      {/* Subtle manuscript inner border */}
      <div className="pointer-events-none absolute inset-3 rounded-xl border border-brand/25" />
      <div className="pointer-events-none absolute inset-4 rounded-lg border border-white/10" />

      {/* Soft gold aura + mandala watermark */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-brand/10 blur-2xl" />
      <img
        src="/motif_mandala_gold.png"
        alt=""
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 object-contain opacity-[0.09]"
      />

      <div className="relative z-10 flex flex-col items-center max-w-[90%]">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-brand/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-brand mb-4">
          <BookOpenText size={11} />
          <span>{tag}</span>
        </div>

        <p
          lang="bo"
          className="font-tibetan text-2xl sm:text-3xl leading-[1.8] text-brand drop-shadow-xs"
        >
          {tibetanTitle}
        </p>

        <div className="mt-3 h-[1px] w-14 bg-gradient-to-r from-transparent via-brand/60 to-transparent" />

        <p className="mt-3 font-serif text-xs sm:text-sm text-white/75 line-clamp-2">
          {alt}
        </p>
      </div>
    </div>
  );
}

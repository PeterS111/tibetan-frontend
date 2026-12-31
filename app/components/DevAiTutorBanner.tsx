// app/components/DevAiTutorBanner.tsx
"use client";

import Link from "next/link";
import { Sparkles, Radio, ArrowRight } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useDevBypass } from "@/hooks/useDevBypass";

export function DevAiTutorBanner({ className }: { className?: string }) {
  const { isDevUnlocked, isChecking } = useDevBypass();

  if (isChecking || !isDevUnlocked) return null;

  return (
    <div
      className={twMerge(
        "bg-surface border border-brand/50 rounded-[1.5rem] p-4 sm:p-5 shadow-sm relative overflow-hidden",
        className
      )}
    >
      <div className="absolute -right-8 -top-8 w-28 h-28 bg-brand/15 rounded-full blur-2xl pointer-events-none" />
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-ink text-brand flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mb-1">
              <span className="font-serif font-medium text-base text-ink leading-snug">
                AI Translator &amp; AI Tutor
              </span>
              <span className="px-2 py-0.5 rounded-full bg-brand-light text-brand-dark border border-brand/30 text-[9px] font-bold uppercase tracking-widest shrink-0">
                Dev Only
              </span>
            </div>
            <p className="text-xs text-ink-muted leading-snug">
              Live bilingual translator &amp; voice + text Tibetan practice with Gen-la
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/dashboard/ai-tutor?mode=translate"
            className="inline-flex items-center gap-1.5 rounded-full bg-brand hover:bg-brand-dark text-ink px-4 py-2 text-xs font-bold transition-colors"
          >
            <Radio size={13} />
            <span>AI Translator</span>
          </Link>
          <Link
            href="/dashboard/ai-tutor?mode=tutor"
            className="inline-flex items-center gap-1.5 rounded-full bg-ink hover:bg-ink-light text-white px-4 py-2 text-xs font-bold transition-colors"
          >
            <span>AI Tutor</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}

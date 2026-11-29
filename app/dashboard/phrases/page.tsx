// app/dashboard/phrases/page.tsx
"use client";

import Link from "next/link";
import {
  ArrowLeft,
  MessagesSquare,
  Volume2,
  CheckCircle2,
  BookOpen,
  Clock,
} from "lucide-react";
import { usePlatform } from "@/hooks/usePlatform";
import { SiteFooter } from "@/app/components/ui/SiteFooter";

const PREVIEW_TOPICS = [
  "Greetings & Introductions",
  "Polite Requests & Thanks",
  "At the Teahouse & Ordering Food",
  "Numbers, Shopping & Bargaining",
  "Travel, Directions & Time",
  "Family, Friends & Daily Life",
];

export default function PhrasesPreviewPage() {
  const { isNative } = usePlatform();

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-5 pt-10 pb-8" : ""
      }`}
    >
      <div className="w-full max-w-3xl mx-auto">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>

        <div className="bg-surface border border-border-subtle rounded-3xl p-7 sm:p-10 shadow-sm relative overflow-hidden">
          <img
            src="/motif_mandala_gold.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-12 -top-12 w-56 h-56 object-contain opacity-[0.07]"
          />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2.5 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-light border border-brand/30 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-dark">
                <Clock size={12} /> Coming in the next update
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
                Everyday Speech · 17 Categories
              </span>
            </div>

            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-ink text-brand flex items-center justify-center shrink-0 shadow-xs">
                <MessagesSquare size={22} />
              </div>
              <div>
                <div className="font-tibetan text-2xl sm:text-3xl text-brand-dark leading-normal pb-0.5">
                  རྒྱུན་སྤྱོད་བརྗོད་པ།
                </div>
                <h1 className="font-serif font-normal text-2xl sm:text-3xl text-ink leading-snug">
                  148 Spoken Tibetan Phrases
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-ink-light leading-relaxed mb-7 max-w-2xl">
              We are preparing Tenzin&apos;s curated library of 148 everyday
              spoken Tibetan phrases across 17 practical situations — complete
              with Tibetan script, learner-friendly phonetics, native audio
              playback, and mastery tracking.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              <div className="bg-paper/70 border border-border-subtle rounded-2xl p-4 flex items-start gap-3">
                <Volume2
                  size={17}
                  className="text-brand-dark shrink-0 mt-0.5"
                />
                <div>
                  <div className="text-xs font-bold text-ink">
                    Listen &amp; Repeat
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Tap any phrase to hear natural Lhasa pronunciation clearly.
                  </p>
                </div>
              </div>
              <div className="bg-paper/70 border border-border-subtle rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2
                  size={17}
                  className="text-emerald-600 shrink-0 mt-0.5"
                />
                <div>
                  <div className="text-xs font-bold text-ink">
                    Track All 17 Sets
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Progress syncs automatically with Card II on your Dashboard.
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted mb-3">
                Included Situations Preview
              </div>
              <div className="flex flex-wrap gap-2">
                {PREVIEW_TOPICS.map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1.5 rounded-full bg-paper border border-border-subtle text-xs font-medium text-ink-light"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border-subtle">
              <Link href="/dashboard">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink hover:bg-ink-light text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                >
                  <ArrowLeft size={15} /> Back to Dashboard
                </button>
              </Link>
              <Link href="/dashboard/lessons">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand hover:bg-brand-dark text-ink text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                >
                  <BookOpen size={15} /> Continue Lessons
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

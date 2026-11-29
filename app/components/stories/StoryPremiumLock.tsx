// app/components/stories/StoryPremiumLock.tsx
"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Lock, Sparkles } from "lucide-react";
import { FREE_PREVIEW_STORY_SLUGS } from "@/app/lib/entitlements";

interface StoryPremiumLockProps {
  title?: string;
  description?: string;
  storyTitle?: string;
  tibetanTitle?: string;
  compact?: boolean;
  showFreeStoryLink?: boolean;
  showLibraryLink?: boolean;
}

const FREE_STORY_SLUG = FREE_PREVIEW_STORY_SLUGS[0];

export function StoryPremiumLock({
  title = "Unlock all 9 illustrated Tibetan stories & interactive lessons",
  description = "Loplao Premium is coming soon. Meanwhile, you can read and complete The Stone Lion Opens His Mouth — all 6 tabs and its vocabulary — for free.",
  storyTitle,
  tibetanTitle,
  compact = false,
  showFreeStoryLink = true,
  showLibraryLink = true,
}: StoryPremiumLockProps) {
  if (compact) {
    return (
      <div className="bg-surface border border-border-subtle rounded-2xl p-5 sm:p-6 shadow-2xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-light border border-brand/30 text-brand-dark flex items-center justify-center shrink-0">
              <Lock size={18} />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-dark mb-1">
                <Clock size={11} /> Loplao Premium — Coming Soon
              </div>
              <h3 className="font-serif font-normal text-lg text-ink leading-snug">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-ink-light mt-1 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          {showLibraryLink && (
            <Link
              href="/dashboard/stories"
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-border-subtle bg-paper hover:border-ink text-xs font-bold text-ink transition-colors"
            >
              <ArrowLeft size={14} /> Story library
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border-subtle rounded-3xl p-7 sm:p-10 shadow-sm relative overflow-hidden">
      <img
        src="/motif_mandala_gold.png"
        alt=""
        aria-hidden="true"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className="pointer-events-none select-none absolute -right-12 -top-12 w-52 h-52 object-contain opacity-[0.07]"
      />
      <div className="relative z-10 max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-light border border-brand/30 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-dark mb-5">
          <Sparkles size={12} /> Loplao Premium — Coming Soon
        </div>

        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-ink text-brand flex items-center justify-center shrink-0 shadow-xs">
            <Lock size={20} />
          </div>
          <div>
            {tibetanTitle && (
              <p
                lang="bo"
                className="font-tibetan text-xl text-brand-dark leading-normal pb-0.5"
              >
                {tibetanTitle}
              </p>
            )}
            <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink leading-snug">
              {storyTitle ? `Unlock “${storyTitle}”` : title}
            </h2>
            <p className="text-sm text-ink-light leading-relaxed mt-2">
              {description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-5 mt-6 border-t border-border-subtle">
          {showFreeStoryLink && (
            <Link
              href={`/dashboard/stories/${FREE_STORY_SLUG}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-brand hover:bg-brand-dark text-ink text-xs sm:text-sm font-bold transition-colors shadow-xs"
            >
              Read “The Stone Lion” free <ArrowRight size={15} />
            </Link>
          )}
          {showLibraryLink && (
            <Link
              href="/dashboard/stories"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-ink hover:bg-ink-light text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
            >
              <ArrowLeft size={15} /> Back to Stories
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// app/components/phrases/PhraseLearnPanel.tsx
"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  List,
  Lock,
  RectangleHorizontal,
} from "lucide-react";
import type { PhraseGroup, TibetanPhrase } from "@/app/data/phrases";
import { PhraseAudioButton } from "@/app/components/phrases/PhraseAudioButton";
import { PhrasePremiumLock } from "@/app/components/phrases/PhrasePremiumLock";

interface PhraseLearnPanelProps {
  group: PhraseGroup;
  visiblePhrases: TibetanPhrase[];
  lockedCount: number;
  onPractice: () => void;
}

export function PhraseLearnPanel({
  group,
  visiblePhrases,
  lockedCount,
  onPractice,
}: PhraseLearnPanelProps) {
  const [view, setView] = useState<"card" | "list">("card");
  const [index, setIndex] = useState(0);
  const [covered, setCovered] = useState(false);

  const safeIndex = Math.min(index, Math.max(0, visiblePhrases.length - 1));
  const phrase = visiblePhrases[safeIndex];
  const lockedPhrases =
    lockedCount > 0 ? group.phrases.slice(visiblePhrases.length) : [];

  if (!phrase) return null;

  return (
    <section>
      {/* Controls Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Phrase view"
          className="inline-flex gap-1 rounded-full border border-border-subtle bg-surface-muted p-1"
        >
          <button
            type="button"
            aria-pressed={view === "card"}
            onClick={() => setView("card")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
              view === "card"
                ? "bg-surface text-ink shadow-2xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <RectangleHorizontal size={14} /> Card
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
              view === "list"
                ? "bg-surface text-ink shadow-2xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <List size={14} /> List
          </button>
        </div>

        <button
          type="button"
          aria-pressed={covered}
          onClick={() => setCovered((v) => !v)}
          className="inline-flex min-h-10 items-center gap-1.5 sm:gap-2 rounded-full border border-border-subtle bg-surface px-3 sm:px-4 text-xs font-bold text-ink hover:border-ink transition-colors cursor-pointer"
        >
          {covered ? <Eye size={14} /> : <EyeOff size={14} />}
          {covered ? "Show translation" : "Cover translation"}
        </button>
      </div>

      {view === "card" ? (
        <>
          <article
            aria-label="Phrase card"
            className="rounded-3xl border border-border-subtle border-t-[3px] border-t-brand bg-surface px-5 py-6 sm:px-8 sm:py-7 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="inline-flex items-center rounded-full bg-brand-light border border-brand/25 px-3 py-1 text-[11px] font-bold text-brand-dark">
                {phrase.note}
              </span>
              <PhraseAudioButton
                key={phrase.id}
                phraseId={phrase.id}
                label="Play phrase"
                showSlow
                slowLayout="inline"
              />
            </div>

            <div className="flex min-h-[164px] flex-col items-center justify-center gap-3 py-6 text-center sm:min-h-[188px]">
              <p
                lang="bo"
                className="w-full break-words font-tibetan text-2xl sm:text-3xl leading-[1.95] pb-1 text-ink"
              >
                {phrase.tibetan}
              </p>
              <p className="text-sm sm:text-[15px] italic leading-relaxed text-ink-light">
                {phrase.pronunciation}
              </p>
            </div>

            <div className="flex min-h-16 items-center justify-center border-t border-border-subtle pt-4 text-center">
              {covered ? (
                <button
                  type="button"
                  onClick={() => setCovered(false)}
                  className="text-sm italic text-ink-muted hover:text-ink transition-colors cursor-pointer"
                >
                  Translation covered — tap to reveal
                </button>
              ) : (
                <p className="text-base sm:text-lg font-medium leading-relaxed text-ink">
                  {phrase.english}
                </p>
              )}
            </div>
          </article>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              aria-label="Previous phrase"
              title="Previous phrase"
              disabled={safeIndex === 0}
              onClick={() => setIndex((v) => Math.max(0, v - 1))}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink hover:border-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>

            <span
              aria-live="polite"
              className="text-sm font-semibold tabular-nums text-ink-light"
            >
              {safeIndex + 1} of {visiblePhrases.length}
              {lockedCount > 0 ? ` free` : ""}
            </span>

            <button
              type="button"
              aria-label="Next phrase"
              title="Next phrase"
              disabled={safeIndex === visiblePhrases.length - 1}
              onClick={() =>
                setIndex((v) => Math.min(visiblePhrases.length - 1, v + 1))
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink hover:border-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </>
      ) : (
        <div
          aria-label="Phrase list"
          className="rounded-3xl border border-border-subtle bg-surface divide-y divide-border-subtle/80 shadow-2xs overflow-hidden"
        >
          {visiblePhrases.map((item, itemIndex) => (
            <article
              key={item.id}
              className="flex items-start gap-3 px-4 py-4 sm:gap-3.5 sm:px-6"
            >
              <span className="w-6 shrink-0 pt-2 text-xs font-bold tabular-nums text-ink-muted">
                {String(itemIndex + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  lang="bo"
                  className="break-words font-tibetan text-xl sm:text-2xl leading-[1.9] pb-0.5 text-ink"
                >
                  {item.tibetan}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm italic leading-relaxed text-ink-light">
                  {item.pronunciation}
                </p>
                <p className="mt-1.5 text-sm sm:text-[15px] font-medium leading-relaxed text-ink">
                  {covered ? "Translation covered" : item.english}
                </p>
                <span className="mt-1.5 inline-block rounded-full bg-paper border border-border-subtle px-2.5 py-0.5 text-[10px] font-bold text-ink-muted">
                  {item.note}
                </span>
              </div>
              <PhraseAudioButton
                phraseId={item.id}
                label={`Play phrase ${itemIndex + 1}`}
                showSlow
                slowLayout="stack-mobile"
              />
            </article>
          ))}

          {lockedPhrases.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3.5 px-5 py-4 sm:px-6 bg-paper/50 text-ink-muted"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-6 shrink-0 text-xs font-bold tabular-nums text-ink-muted/70">
                  {String(visiblePhrases.length + idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-ink-muted truncate">
                    {item.english}
                  </div>
                  <div className="text-[11px] text-ink-muted/80">
                    Loplao Premium — Coming Soon
                  </div>
                </div>
              </div>
              <span className="w-8 h-8 rounded-full bg-surface border border-border-subtle flex items-center justify-center shrink-0">
                <Lock size={13} />
              </span>
            </div>
          ))}
        </div>
      )}

      {lockedCount > 0 && (
        <div className="mt-6">
          <PhrasePremiumLock
            compact
            title={`+${lockedCount} more phrases in ${group.title}`}
            description="You have free access to the first 5 phrases and practice exercises. Loplao Premium will unlock all 148 phrases across all 17 topics."
            showFreeTopicLink={false}
            showLibraryLink={false}
          />
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onPractice}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink hover:bg-ink-light px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors cursor-pointer"
        >
          Practise these phrases <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}

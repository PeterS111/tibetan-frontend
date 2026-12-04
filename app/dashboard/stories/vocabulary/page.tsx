// app/dashboard/stories/vocabulary/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, RotateCcw, Star } from "lucide-react";
import { STORIES } from "@/app/data/stories";
import { getStoryVocabAudioByKey } from "@/app/data/storyLessons";
import {
  STORY_LEARNING_EVENT,
  allStoryWords,
  dueWords,
  readLearning,
  recordWordAnswer,
  setWordFlag,
  type LibraryWord,
  type WordRecord,
} from "@/app/lib/storyLearning";
import { useEntitlements } from "@/hooks/useEntitlements";
import { usePlatform } from "@/hooks/usePlatform";
import { Button } from "@/app/components/ui/Button";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { StoryPremiumLock } from "@/app/components/stories/StoryPremiumLock";
import { InlineAudioButton } from "@/app/components/stories/StoryAudioPlayer";

type Filter = "all" | "learned" | "difficult" | "new";

export default function StoryVocabularyPage() {
  const { isNative } = usePlatform();
  const { hasFullStoryAccess, isStoryUnlocked } = useEntitlements();

  const [words, setWords] = useState<Record<string, WordRecord>>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [reviewing, setReviewing] = useState<LibraryWord[] | null>(null);

  useEffect(() => {
    const sync = () => setWords(readLearning().words);
    sync();
    window.addEventListener(STORY_LEARNING_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORY_LEARNING_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const accessibleSlugs = useMemo(
    () => STORIES.filter((s) => isStoryUnlocked(s.slug)).map((s) => s.slug),
    [isStoryUnlocked]
  );

  const all = useMemo(
    () => allStoryWords(accessibleSlugs),
    [accessibleSlugs]
  );

  const due = useMemo(
    () => dueWords(words, Date.now(), all),
    [words, all]
  );

  const shown = all.filter((w) => {
    const r = words[w.key];
    if (filter === "learned") return Boolean(r?.learned);
    if (filter === "difficult") return Boolean(r?.difficult);
    if (filter === "new") return !r?.learned;
    return true;
  });

  const learnedCount = all.filter((w) => words[w.key]?.learned).length;
  const difficultCount = all.filter((w) => words[w.key]?.difficult).length;

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-4 pt-8 pb-6" : ""
      }`}
    >
      <div className="w-full max-w-5xl mx-auto">
        <Link
          href="/dashboard/stories"
          className="inline-flex min-h-[44px] py-2.5 -my-2.5 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Stories
        </Link>

        {/* Hero Stats */}
        <section className="mt-4 rounded-3xl bg-ink p-6 sm:p-10 text-white shadow-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-brand">
            {hasFullStoryAccess
              ? "Words from every story"
              : "Words from your unlocked stories"}
          </p>
          <h1 className="mt-3 font-serif font-normal text-3xl sm:text-4xl">
            My Vocabulary{" "}
            <span
              lang="bo"
              className="inline-block whitespace-nowrap font-tibetan text-2xl sm:text-3xl leading-normal text-brand ml-1"
            >
              ཚིག་མཛོད།
            </span>
          </h1>
          <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 text-center sm:max-w-lg">
            <Stat n={all.length} label="words" />
            <Stat n={learnedCount} label="learned" />
            <Stat n={difficultCount} label="difficult" />
          </div>
        </section>

        {!hasFullStoryAccess && (
          <div className="mt-6">
            <StoryPremiumLock
              compact
              title="Unlock vocabulary from all 9 stories"
              description="Currently showing vocabulary from The Stone Lion Opens His Mouth. Loplao Premium will unlock all 100+ story words for your daily review."
              showLibraryLink={false}
            />
          </div>
        )}

        {/* Daily Review (Leitner Box 1–5 SRS) */}
        <section className="mt-7 rounded-2xl border border-border-subtle bg-surface p-6 shadow-2xs">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <h2 className="font-serif font-normal text-2xl text-ink">
                Daily review
              </h2>
              <p className="mt-1 text-sm text-ink-light">
                {due.length > 0
                  ? `${due.length} word${due.length === 1 ? "" : "s"} ready for review today.`
                  : "Nothing due. Mark words as learned or practise a story to fill your review."}
              </p>
            </div>
            <Button
              disabled={due.length === 0}
              onClick={() => setReviewing(due.slice(0, 20))}
              className="cursor-pointer"
            >
              Start review
            </Button>
          </div>
          {reviewing && (
            <Review words={reviewing} onClose={() => setReviewing(null)} />
          )}
        </section>

        {/* Word Filter & List */}
        <section className="mt-8 pb-10">
          <div
            role="group"
            aria-label="Show words"
            className="flex flex-wrap gap-2"
          >
            {(
              [
                ["all", "All"],
                ["new", "Not learned"],
                ["learned", "Learned"],
                ["difficult", "Difficult"],
              ] as const
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={filter === v}
                onClick={() => setFilter(v)}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  filter === v
                    ? "bg-brand text-ink shadow-2xs"
                    : "border border-border-subtle bg-surface text-ink-light hover:border-ink hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-5 divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface overflow-hidden shadow-2xs">
            {shown.length === 0 && (
              <p className="p-8 text-center text-sm text-ink-muted">
                No words here yet.
              </p>
            )}
            {shown.map((w) => {
              const r = words[w.key];
              const soundFile = getStoryVocabAudioByKey(w.key);
              return (
                <div
                  key={w.key}
                  className="grid gap-2.5 p-4 sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-center"
                >
                  <div className="flex items-center gap-2.5">
                    <InlineAudioButton
                      soundFile={soundFile}
                      itemKey={`vocab-${w.key}`}
                      label={`Listen to ${w.bo}`}
                    />
                    <p
                      lang="bo"
                      className="font-tibetan text-2xl leading-[1.7] text-ink"
                    >
                      {w.bo}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-ink">
                      {w.en}
                    </p>
                    <Link
                      href={`/dashboard/stories/${w.slug}?tab=words`}
                      className="text-xs font-medium text-ink-muted hover:text-brand-dark hover:underline"
                    >
                      {w.storyTitle}
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={r?.learned ?? false}
                      onClick={() =>
                        setWordFlag(w.key, "learned", !(r?.learned ?? false))
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 sm:px-3 sm:py-1 min-h-[38px] sm:min-h-0 text-xs font-bold transition-colors cursor-pointer ${
                        r?.learned
                          ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                          : "border border-border-strong text-ink hover:border-ink"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" /> Learned
                    </button>
                    <button
                      type="button"
                      aria-pressed={r?.difficult ?? false}
                      onClick={() =>
                        setWordFlag(
                          w.key,
                          "difficult",
                          !(r?.difficult ?? false)
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 sm:px-3 sm:py-1 min-h-[38px] sm:min-h-0 text-xs font-bold transition-colors cursor-pointer ${
                        r?.difficult
                          ? "bg-brand text-ink"
                          : "border border-border-strong text-ink hover:border-ink"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" /> Difficult
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-12">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 border border-white/10 px-2 py-3 sm:p-3.5">
      <p className="font-serif text-3xl text-brand tabular-nums">{n}</p>
      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-white/70">
        {label}
      </p>
    </div>
  );
}

function Review({
  words,
  onClose,
}: {
  words: LibraryWord[];
  onClose: () => void;
}) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [right, setRight] = useState(0);

  const w = words[i];
  if (!w) {
    return (
      <div className="mt-6 rounded-2xl border border-border-subtle bg-paper p-6 text-center">
        <p className="font-serif text-2xl text-ink">
          Review finished — {right} / {words.length} remembered
        </p>
        <Button
          variant="outline"
          className="mt-4 cursor-pointer"
          onClick={onClose}
        >
          <RotateCcw className="h-4 w-4" /> Done
        </Button>
      </div>
    );
  }

  const soundFile = getStoryVocabAudioByKey(w.key);

  const answer = (ok: boolean) => {
    recordWordAnswer(w.key, ok);
    if (ok) setRight(right + 1);
    setShown(false);
    setI(i + 1);
  };

  return (
    <div className="mt-6 rounded-2xl border border-border-subtle bg-paper p-6 sm:p-8 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-muted">
        Word {i + 1} of {words.length}
      </p>
      <div className="mt-5 flex items-center justify-center gap-3">
        <p
          lang="bo"
          className="font-tibetan text-4xl sm:text-5xl leading-[1.7] text-ink"
        >
          {w.bo}
        </p>
        <InlineAudioButton
          soundFile={soundFile}
          itemKey={`review-${w.key}`}
          label={`Listen to ${w.bo}`}
          size="md"
        />
      </div>

      {shown ? (
        <>
          <p className="mt-4 text-xl font-bold text-ink">{w.en}</p>
          <p
            lang="bo"
            className="mt-2 font-tibetan text-xl leading-[1.9] text-ink"
          >
            {w.exampleBo}
          </p>
          <p className="text-sm text-ink-light">{w.exampleEn}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => answer(false)}
              className="cursor-pointer"
            >
              Again
            </Button>
            <Button onClick={() => answer(true)} className="cursor-pointer">
              I knew it
            </Button>
          </div>
        </>
      ) : (
        <Button
          className="mt-6 cursor-pointer"
          onClick={() => setShown(true)}
        >
          Show meaning
        </Button>
      )}
    </div>
  );
}

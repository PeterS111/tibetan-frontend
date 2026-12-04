// app/components/phrases/PhraseLibraryWorkspace.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ListChecks,
  RotateCcw,
} from "lucide-react";
import { PHRASE_COUNT, PHRASE_GROUPS } from "@/app/data/phrases";
import { useAllPhraseProgress, type PhraseResult } from "@/app/lib/phraseProgress";
import {
  appendLibraryAnswer,
  buildLibraryMastery,
  buildMixedPractice,
  LIBRARY_BATCH_SIZE,
  librarySummary,
  readLibraryAttempt,
  saveLibraryReview,
  writeLibraryAttempt,
  type LibraryAttempt,
  type PracticeLevel,
} from "@/app/lib/phraseLibrary";
import type { PhraseExercise } from "@/app/lib/phraseExercises";
import { useEntitlements } from "@/hooks/useEntitlements";
import { usePlatform } from "@/hooks/usePlatform";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { PhraseExerciseRunner } from "@/app/components/phrases/PhraseExerciseRunner";
import { PhrasePremiumLock } from "@/app/components/phrases/PhrasePremiumLock";

export function PhraseLibraryWorkspace({
  mode,
}: {
  mode: "practice" | "mastery";
}) {
  const { isNative } = usePlatform();
  const { canUseAllTopicModes, isChecking } = useEntitlements();
  const progress = useAllPhraseProgress();

  const [level, setLevel] = useState<PracticeLevel>("All levels");
  const [size, setSize] = useState<10 | 20>(10);
  const [practice, setPractice] = useState<PhraseExercise[]>([]);
  const [round, setRound] = useState(0);

  const [attempt, setAttempt] = useState<LibraryAttempt | null>(null);
  const attemptRef = useRef<LibraryAttempt | null>(null);
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState<
    "setup" | "running" | "batch" | "summary"
  >("setup");
  const [batchStart, setBatchStart] = useState(0);
  const [storageFailed, setStorageFailed] = useState(false);

  const mastery = useMemo(() => buildLibraryMastery(), []);
  const missed = useMemo(
    () =>
      PHRASE_GROUPS.flatMap(
        (group) => progress[group.id]?.missedPhraseIds ?? []
      ),
    [progress]
  );
  const summary = useMemo(
    () => librarySummary(attempt?.results ?? []),
    [attempt]
  );

  const title =
    mode === "practice"
      ? "Practice all phrases"
      : "Full-library mastery check";

  useEffect(() => {
    const saved = readLibraryAttempt();
    attemptRef.current = saved;
    setAttempt(saved);
    if (
      mode === "mastery" &&
      saved &&
      librarySummary(saved.results).complete
    ) {
      setStage("summary");
    }
    setReady(true);
  }, [mode]);

  const persist = (next: LibraryAttempt) => {
    attemptRef.current = next;
    setAttempt(next);
    setStorageFailed(!writeLibraryAttempt(next));
  };

  const startPractice = () => {
    setPractice(buildMixedPractice(level, size, missed, round));
    setRound((v) => v + 1);
    setStage("running");
  };

  const startMastery = (fresh = false) => {
    const next: LibraryAttempt =
      fresh || !attemptRef.current
        ? { startedAt: Date.now(), results: [] }
        : attemptRef.current;
    persist(next);
    setBatchStart(
      Math.floor(next.results.length / LIBRARY_BATCH_SIZE) * LIBRARY_BATCH_SIZE
    );
    setStage("running");
  };

  const saveAnswer = (result: PhraseResult) => {
    const current = attemptRef.current;
    if (!current) return;
    const updated = appendLibraryAnswer(current, result);
    persist(updated);
    saveLibraryReview([result]);
  };

  const handleBatchComplete = () => {
    const answeredCount = attemptRef.current?.results.length ?? 0;
    setStage(answeredCount >= mastery.length ? "summary" : "batch");
  };

  const continueBatch = () => {
    const answeredCount = attemptRef.current?.results.length ?? 0;
    if (answeredCount >= mastery.length) {
      setStage("summary");
      return;
    }
    setBatchStart(answeredCount);
    setStage("running");
  };

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-5 pt-10 pb-8" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-5">
          <Link
            href="/dashboard/phrases"
            className="inline-flex min-h-11 -my-2.5 items-center gap-2 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} /> Phrase library
          </Link>
        </div>

        {/* Header */}
        <header className="border-b border-border-subtle pb-6">
          <div className="mb-2.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-dark">
            {mode === "practice" ? (
              <ListChecks size={15} />
            ) : (
              <Award size={15} />
            )}
            <span>
              {PHRASE_COUNT} phrases · {PHRASE_GROUPS.length} topics
            </span>
          </div>
          <h1 className="font-serif font-normal text-3xl sm:text-4xl leading-tight text-ink">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-light">
            {mode === "practice"
              ? "Mixed practice across topics, prioritizing phrases you missed in earlier sessions."
              : `One question per phrase · ${LIBRARY_BATCH_SIZE}-question batches · 80% to pass.`}
          </p>
          {mode === "mastery" && (
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              No pronunciation hints. Your progress saves automatically after
              every answer so you can finish across multiple sessions. Topic
              mastery badges remain separate.
            </p>
          )}
        </header>

        {storageFailed && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs sm:text-sm text-destructive"
          >
            This browser could not save your check locally. Keep this tab open
            to finish; progress may be lost if you close it.
          </p>
        )}

        {/* Premium Gate */}
        {!isChecking && !canUseAllTopicModes ? (
          <div className="mt-7">
            <PhrasePremiumLock
              title={
                mode === "practice"
                  ? "All-Topic Mixed Practice unlocks with Loplao Premium"
                  : "Full-Library Mastery Check unlocks with Loplao Premium"
              }
              description="Practise across all 148 phrases and test yourself in saved 20-question batches once Loplao Premium launches. You can try the first 5 phrases in Greetings & Politeness free right now."
            />
          </div>
        ) : !ready ? (
          <p className="py-10 text-sm text-ink-muted">Loading your progress…</p>
        ) : mode === "practice" ? (
          stage === "setup" ? (
            <section className="mt-6 rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm">
              <fieldset>
                <legend className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  Levels
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(
                    ["All levels", "Beginner 2", "Pre-Intermediate"] as const
                  ).map((val) => {
                    const active = level === val;
                    return (
                      <button
                        type="button"
                        key={val}
                        aria-pressed={active}
                        onClick={() => setLevel(val)}
                        className={`min-h-10 rounded-full border px-4 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                          active
                            ? "border-ink bg-ink text-white"
                            : "border-border-subtle bg-paper text-ink hover:border-ink"
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  Round length
                </legend>
                <div className="flex flex-wrap gap-2">
                  {([10, 20] as const).map((val) => {
                    const active = size === val;
                    return (
                      <button
                        type="button"
                        key={val}
                        aria-pressed={active}
                        onClick={() => setSize(val)}
                        className={`min-h-10 rounded-full border px-4 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                          active
                            ? "border-ink bg-ink text-white"
                            : "border-border-subtle bg-paper text-ink hover:border-ink"
                        }`}
                      >
                        {val} questions
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <p className="mt-5 text-xs text-ink-muted">
                {missed.length} phrase{missed.length === 1 ? "" : "s"} currently
                in your review queue across all topics.
              </p>

              <button
                type="button"
                onClick={startPractice}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand hover:bg-brand-dark px-6 text-xs sm:text-sm font-bold text-ink shadow-xs transition-colors cursor-pointer"
              >
                Start practice <ArrowRight size={15} />
              </button>
            </section>
          ) : (
            <section className="mt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
                <span className="font-semibold text-ink">
                  {level} · {practice.length} questions
                </span>
                <button
                  type="button"
                  onClick={() => setStage("setup")}
                  className="font-bold text-ink-light hover:text-ink transition-colors cursor-pointer"
                >
                  Change round
                </button>
              </div>
              <div className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-8 shadow-sm">
                <PhraseExerciseRunner
                  key={round}
                  exercises={practice}
                  mode="practice"
                  onComplete={saveLibraryReview}
                  onContinue={startPractice}
                />
              </div>
            </section>
          )
        ) : stage === "setup" ? (
          <section className="mt-6 rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm">
            {attempt && attempt.results.length > 0 && (
              <div className="mb-6">
                <div className="mb-2.5 flex items-center justify-between text-xs sm:text-sm font-semibold text-ink">
                  <span>Check in progress</span>
                  <span className="tabular-nums text-brand-dark">
                    {attempt.results.length} / {PHRASE_COUNT} answered
                  </span>
                </div>
                <ProgressBar
                  progress={attempt.results.length}
                  total={PHRASE_COUNT}
                  colorClass="bg-brand"
                  trackClass="bg-surface-muted"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => startMastery(false)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand hover:bg-brand-dark px-6 text-xs sm:text-sm font-bold text-ink shadow-xs transition-colors cursor-pointer"
              >
                {attempt && attempt.results.length > 0
                  ? "Resume check"
                  : "Start mastery check"}{" "}
                <ArrowRight size={15} />
              </button>

              {attempt && attempt.results.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Replace your saved mastery check and start again from question 1?"
                      )
                    ) {
                      startMastery(true);
                    }
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-subtle bg-paper hover:border-ink px-5 text-xs sm:text-sm font-bold text-ink transition-colors cursor-pointer"
                >
                  <RotateCcw size={15} /> Start again
                </button>
              )}
            </div>
          </section>
        ) : stage === "summary" ? (
          <section className="mt-6 rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm">
            <div className="flex items-start gap-4">
              {summary.passed ? (
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={26} />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-brand-light border border-brand/30 text-brand-dark flex items-center justify-center shrink-0">
                  <Award size={26} />
                </div>
              )}
              <div>
                <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink">
                  {summary.passed
                    ? "Full library mastered"
                    : "Check complete — keep practising"}
                </h2>
                <p className="mt-1.5 text-sm text-ink-light">
                  <strong className="text-ink">
                    {summary.correct} / {summary.total}
                  </strong>{" "}
                  correct · {Math.round(summary.score * 100)}% · Pass mark 80%
                </p>
              </div>
            </div>

            <h3 className="mt-8 mb-3 font-serif font-normal text-xl sm:text-2xl text-ink">
              Results by topic
            </h3>
            <ul className="divide-y divide-border-subtle border-y border-border-subtle">
              {summary.topics.map(({ group, correct, answered }) => {
                const pct = answered ? Math.round((correct / answered) * 100) : 0;
                return (
                  <li
                    key={group.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <Link
                      href={`/dashboard/phrases/${group.id}`}
                      className="min-w-0 group"
                    >
                      <span className="block text-sm font-bold text-ink group-hover:text-brand-dark transition-colors truncate">
                        {group.title}
                      </span>
                      <span
                        lang="bo"
                        className="mt-0.5 block font-tibetan text-sm leading-relaxed text-ink-light truncate"
                      >
                        {group.titleTibetan}
                      </span>
                    </Link>
                    <span className="shrink-0 text-xs sm:text-sm font-semibold tabular-nums text-ink-light">
                      {correct}/{answered} · {pct}%
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard/phrases/practice"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink hover:bg-ink-light px-6 text-xs sm:text-sm font-bold text-white transition-colors"
              >
                <RotateCcw size={15} /> Practice missed phrases
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Start a new full-library check? This replaces your current result."
                    )
                  ) {
                    startMastery(true);
                  }
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-subtle bg-paper hover:border-ink px-5 text-xs sm:text-sm font-bold text-ink transition-colors cursor-pointer"
              >
                New mastery check <ArrowRight size={15} />
              </button>
            </div>
          </section>
        ) : stage === "batch" ? (
          <section className="mt-6 rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink">
              Batch complete
            </h2>
            <p className="mt-2 text-sm text-ink-light">
              {attempt?.results.length ?? 0} / {PHRASE_COUNT} answered · Your
              progress is saved in this browser.
            </p>
            <div className="my-5">
              <ProgressBar
                progress={attempt?.results.length ?? 0}
                total={PHRASE_COUNT}
                colorClass="bg-brand"
                trackClass="bg-surface-muted"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={continueBatch}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand hover:bg-brand-dark px-6 text-xs sm:text-sm font-bold text-ink shadow-xs transition-colors cursor-pointer"
              >
                Next batch <ArrowRight size={15} />
              </button>
              <Link
                href="/dashboard/phrases"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-subtle bg-paper hover:border-ink px-5 text-xs sm:text-sm font-bold text-ink transition-colors"
              >
                Finish later
              </Link>
            </div>
          </section>
        ) : (
          <section className="mt-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
              <span className="font-semibold text-ink tabular-nums">
                Batch {Math.floor(batchStart / LIBRARY_BATCH_SIZE) + 1} of{" "}
                {Math.ceil(PHRASE_COUNT / LIBRARY_BATCH_SIZE)} ·{" "}
                {attempt?.results.length ?? 0} / {PHRASE_COUNT} answered
              </span>
              <Link
                href="/dashboard/phrases"
                className="font-bold text-ink-light hover:text-ink transition-colors"
              >
                Finish later
              </Link>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-8 shadow-sm">
              <PhraseExerciseRunner
                key={`${attempt?.startedAt ?? 0}-${batchStart}`}
                exercises={mastery.slice(
                  batchStart,
                  batchStart + LIBRARY_BATCH_SIZE
                )}
                mode="mastery"
                batch
                initialResults={attempt?.results.slice(batchStart) ?? []}
                onAnswer={saveAnswer}
                onComplete={handleBatchComplete}
              />
            </div>
          </section>
        )}
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

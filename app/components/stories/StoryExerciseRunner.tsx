// app/components/stories/StoryExerciseRunner.tsx
"use client";

import { useMemo, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { Button } from "@/app/components/ui/Button";
import type { StoryExercise } from "@/app/lib/storyExercises";

interface StoryExerciseRunnerProps {
  exercises: StoryExercise[];
  /** "learn" shows feedback and explanations after every answer; "test" waits until the end. */
  mode: "learn" | "test";
  title: string;
  onAnswer?: (ex: StoryExercise, correct: boolean) => void;
  onFinish?: (percent: number) => void;
  passMark?: number;
}

const KIND_LABEL: Record<StoryExercise["kind"], string> = {
  translate: "Choose the translation",
  meaning: "Find the Tibetan word",
  fill: "Fill the missing word",
  sentence: "Sentence meaning",
  comprehension: "Comprehension",
  truefalse: "True or false",
  grammar: "Grammar",
  order: "Build the sentence",
};

export function StoryExerciseRunner({
  exercises,
  mode,
  title,
  onAnswer,
  onFinish,
  passMark,
}: StoryExerciseRunnerProps) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  const done = index >= exercises.length;
  const ex = exercises[index];

  const restart = () => {
    setIndex(0);
    setResults([]);
    setPicked(null);
    setBuilt([]);
    setChecked(false);
  };

  const correctCount = results.filter(Boolean).length;
  const percent = exercises.length
    ? Math.round((correctCount / exercises.length) * 100)
    : 0;

  const isCorrect = useMemo(() => {
    if (!ex) return false;
    if (ex.kind === "order") {
      return (
        built.map((i) => ex.scrambled[i]).join("") === ex.tokens.join("")
      );
    }
    return picked === ex.correctIndex;
  }, [ex, built, picked]);

  if (exercises.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center text-sm text-ink-light">
        No exercises have been written for this story yet.
      </p>
    );
  }

  const advance = (correct: boolean) => {
    const next = [...results, correct];
    setResults(next);
    setPicked(null);
    setBuilt([]);
    setChecked(false);
    setIndex(index + 1);
    if (next.length === exercises.length) {
      onFinish?.(
        Math.round((next.filter(Boolean).length / exercises.length) * 100)
      );
    }
  };

  const submit = () => {
    if (!ex) return;
    onAnswer?.(ex, isCorrect);
    if (mode === "test") advance(isCorrect);
    else setChecked(true);
  };

  if (done) {
    const passed = passMark === undefined || percent >= passMark;
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-8 sm:p-10 text-center shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-dark">
          {title}
        </p>
        <p className="mt-4 font-serif text-5xl text-ink tabular-nums">
          {correctCount} / {exercises.length}
        </p>
        <p className="mt-2 text-sm text-ink-light">
          {percent}% correct
          {passMark !== undefined ? ` · pass mark ${passMark}%` : ""}
        </p>
        {passMark !== undefined && (
          <p
            className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold border ${
              passed
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-red-50 border-destructive/30 text-destructive"
            }`}
          >
            {passed ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            {passed ? "Passed" : "Not yet — try again"}
          </p>
        )}
        <div className="mt-7">
          <Button variant="outline" onClick={restart} className="cursor-pointer">
            <RotateCcw className="h-4 w-4" /> Start again
          </Button>
        </div>
      </div>
    );
  }

  if (!ex) return null;

  const ready =
    ex.kind === "order" ? built.length === ex.tokens.length : picked !== null;

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-6 lg:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-brand-dark">
          {KIND_LABEL[ex.kind]}
        </p>
        <p className="shrink-0 text-xs sm:text-sm font-medium text-ink-muted tabular-nums">
          Question {index + 1} of {exercises.length}
        </p>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full bg-brand rounded-full transition-all duration-300"
          style={{ width: `${(index / exercises.length) * 100}%` }}
        />
      </div>

      {ex.kind === "order" ? (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-ink text-base">
              Put the words in order: &ldquo;{ex.en}&rdquo;
            </p>
            {built.length > 0 && !checked && (
              <button
                type="button"
                onClick={() => setBuilt([])}
                className="text-xs font-bold text-ink-muted hover:text-ink underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div
            aria-label="Your sentence"
            className="mt-4 flex min-h-18 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-border-strong bg-paper/60 p-3.5"
          >
            {built.length === 0 && (
              <span className="text-sm text-ink-muted">
                Tap the Tibetan phrases below in order
              </span>
            )}
            {built.map((ti, bi) => (
              <button
                key={`${ti}-${bi}`}
                type="button"
                disabled={checked}
                onClick={() => setBuilt(built.filter((_, k) => k !== bi))}
                lang="bo"
                className="rounded-xl bg-ink px-3.5 py-2 font-tibetan text-xl leading-normal text-paper transition-transform active:scale-95 disabled:opacity-90 cursor-pointer"
              >
                {ex.scrambled[ti]}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {ex.scrambled.map((tok, ti) => {
              const used = built.includes(ti);
              return (
                <button
                  key={`${tok}-${ti}`}
                  type="button"
                  disabled={used || checked}
                  onClick={() => setBuilt([...built, ti])}
                  lang="bo"
                  className="rounded-xl border border-border-strong bg-paper hover:border-ink px-3.5 py-2 font-tibetan text-xl leading-normal text-ink transition-all active:scale-95 disabled:opacity-30 disabled:cursor-default cursor-pointer"
                >
                  {tok}
                </button>
              );
            })}
          </div>

          {checked && !isCorrect && (
            <div className="mt-4 rounded-xl border border-border-subtle bg-paper p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                Correct order
              </p>
              <p lang="bo" className="font-tibetan text-xl leading-[2] text-ink">
                {ex.tokens.join("")}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6">
          <p className="font-semibold text-ink text-base sm:text-lg leading-snug">
            {ex.prompt}
          </p>
          {ex.promptBo && (
            <p
              lang="bo"
              className="mt-3 font-tibetan text-2xl sm:text-3xl leading-[2.1] text-ink"
            >
              {ex.promptBo}
            </p>
          )}

          <div
            className={`mt-5 grid gap-2.5 ${
              ex.choices.length === 2 ? "grid-cols-2" : "sm:grid-cols-2"
            }`}
          >
            {ex.choices.map((c, ci) => {
              const sel = picked === ci;
              const state = checked
                ? ci === ex.correctIndex
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                  : sel
                  ? "border-destructive bg-red-50 text-destructive"
                  : "border-border-subtle bg-surface opacity-70"
                : sel
                ? "border-ink bg-brand-light/70 shadow-2xs"
                : "border-border-subtle bg-surface hover:border-ink/50";

              return (
                <button
                  key={`${c}-${ci}`}
                  type="button"
                  disabled={checked}
                  aria-pressed={sel}
                  onClick={() => setPicked(ci)}
                  lang={ex.choicesBo ? "bo" : undefined}
                  className={`rounded-xl border-2 px-4 py-3.5 text-left text-ink transition-all cursor-pointer disabled:cursor-default ${state} ${
                    ex.choicesBo
                      ? "font-tibetan text-2xl leading-[1.8]"
                      : "text-sm sm:text-[15px] font-medium"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {checked && (
        <div
          className={`mt-5 rounded-xl border p-4 ${
            isCorrect
              ? "bg-emerald-50 border-emerald-200"
              : "bg-red-50 border-destructive/25"
          }`}
          role="status"
        >
          <p
            className={`font-bold text-sm ${
              isCorrect ? "text-emerald-700" : "text-destructive"
            }`}
          >
            {isCorrect ? "Correct!" : "Not quite."}
          </p>
          {ex.kind !== "order" && ex.why && (
            <p className="mt-1 text-sm text-ink-light leading-relaxed">
              {ex.why}
            </p>
          )}
          {ex.kind !== "order" && !isCorrect && !ex.why && (
            <p className="mt-1 text-sm text-ink-light">
              The answer is{" "}
              <span
                lang={ex.choicesBo ? "bo" : undefined}
                className={
                  ex.choicesBo
                    ? "font-tibetan text-xl leading-normal text-ink"
                    : "font-bold text-ink"
                }
              >
                {ex.choices[ex.correctIndex]}
              </span>
              .
            </p>
          )}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        {checked ? (
          <Button onClick={() => advance(isCorrect)} className="cursor-pointer">
            {index + 1 === exercises.length ? "See results" : "Next question"}
          </Button>
        ) : (
          <Button
            onClick={submit}
            disabled={!ready}
            className="cursor-pointer"
          >
            {mode === "test"
              ? index + 1 === exercises.length
                ? "Finish"
                : "Next"
              : "Check answer"}
          </Button>
        )}
      </div>
    </div>
  );
}

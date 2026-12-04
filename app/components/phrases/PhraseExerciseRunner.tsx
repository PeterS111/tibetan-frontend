// app/components/phrases/PhraseExerciseRunner.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Headphones,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import type { PhraseExercise } from "@/app/lib/phraseExercises";
import { exerciseKindLabel } from "@/app/lib/phraseExercises";
import type { PhraseResult } from "@/app/lib/phraseProgress";
import { PHRASE_PASS_THRESHOLD } from "@/app/lib/phraseProgress";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { PhraseAudioButton } from "@/app/components/phrases/PhraseAudioButton";
import { useAudio } from "@/hooks/useAudio";

export { PhraseAudioButton };

interface RunnerProps {
  exercises: PhraseExercise[];
  mode: "practice" | "mastery" | "review";
  onComplete: (results: PhraseResult[]) => void;
  onContinue?: () => void;
  initialResults?: PhraseResult[];
  onAnswer?: (result: PhraseResult) => void;
  batch?: boolean;
}

export function PhraseExerciseRunner({
  exercises,
  mode,
  onComplete,
  onContinue,
  initialResults = [],
  onAnswer,
  batch = false,
}: RunnerProps) {
  const { stopAudio, playErrorBeep } = useAudio();
  const [step, setStep] = useState(
    Math.min(initialResults.length, Math.max(0, exercises.length - 1))
  );
  const [picked, setPicked] = useState<string | null>(null);
  const [assembled, setAssembled] = useState<number[]>([]);
  const [results, setResults] = useState<PhraseResult[]>(initialResults);
  const [finished, setFinished] = useState(
    exercises.length > 0 && initialResults.length >= exercises.length
  );

  const exercise = exercises[step];

  useEffect(() => {
    stopAudio();
  }, [step, stopAudio]);

  const selectedWords = useMemo(
    () => assembled.map((tokenIndex) => exercise?.tokens?.[tokenIndex] ?? ""),
    [assembled, exercise]
  );

  if (!exercise) return null;

  const isOrder = exercise.kind === "order";
  const checked = picked !== null;
  const correct = checked && picked === exercise.answer;
  const correctCount = results.filter((r) => r.correct).length;
  const finalScore = results.length ? correctCount / results.length : 0;

  const checkAnswer = (answer: string) => {
    if (checked) return;
    setPicked(answer);
    const isRight = answer === exercise.answer;
    if (!isRight) {
      playErrorBeep();
    }
    const result: PhraseResult = {
      phraseId: exercise.phraseId,
      correct: isRight,
    };
    setResults((current) => [...current, result]);
    onAnswer?.(result);
  };

  const next = () => {
    stopAudio();
    if (step + 1 >= exercises.length) {
      setFinished(true);
      onComplete(results);
      return;
    }
    setStep((current) => current + 1);
    setPicked(null);
    setAssembled([]);
  };

  const restart = () => {
    stopAudio();
    setStep(0);
    setPicked(null);
    setAssembled([]);
    setResults([]);
    setFinished(false);
  };

  if (finished) {
    const passed = finalScore >= PHRASE_PASS_THRESHOLD;
    return (
      <div className="py-4 text-center sm:py-8">
        <div
          className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${
            mode === "mastery" && passed
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-brand-light text-ink border border-brand/30"
          }`}
        >
          {mode === "mastery" && passed ? (
            <CheckCircle2 size={32} />
          ) : (
            <Check size={32} />
          )}
        </div>

        <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted">
          {batch
            ? "Batch complete"
            : mode === "mastery"
              ? passed
                ? "Topic mastered"
                : "Keep practising"
              : mode === "review"
                ? "Review complete"
                : "Practice complete"}
        </div>

        <h3 className="mt-2 font-serif font-normal text-3xl text-ink">
          {correctCount} out of {results.length} correct
        </h3>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-light">
          {batch
            ? "Your answers are saved as part of your full-library mastery check."
            : mode === "mastery"
              ? passed
                ? `You reached ${Math.round(finalScore * 100)}%. Your gold mastery badge is now saved.`
                : `You reached ${Math.round(finalScore * 100)}%. Score 80% or higher to earn the mastery badge. Missed phrases are waiting in Review.`
              : "Your answers have updated the Review queue, so you can return to any phrases that need more attention."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!batch && (
            <button
              type="button"
              onClick={restart}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-subtle bg-paper hover:border-ink px-5 text-xs sm:text-sm font-bold text-ink transition-colors cursor-pointer"
            >
              <RotateCcw size={15} /> Try again
            </button>
          )}
          {onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand hover:bg-brand-dark px-6 text-xs sm:text-sm font-bold text-ink shadow-xs transition-colors cursor-pointer"
            >
              {batch
                ? "Continue check"
                : mode === "mastery"
                  ? "Review phrases"
                  : "Continue"}{" "}
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Top Question Meta & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-dark">
          {exerciseKindLabel(exercise.kind)}
        </span>
        <span className="text-xs font-bold tabular-nums text-ink-muted">
          {step + 1} / {exercises.length}
        </span>
      </div>

      <div className="mt-3">
        <ProgressBar
          progress={step + (checked ? 1 : 0)}
          total={exercises.length}
          colorClass="bg-brand"
          trackClass="bg-surface-muted"
        />
      </div>

      {/* Prompt Block */}
      <div className="mt-7 border-l-[3px] border-brand pl-5 sm:pl-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="font-serif font-normal text-xl sm:text-2xl leading-snug text-ink">
              {exercise.prompt}
            </h3>

            {exercise.tibetanPrompt && (
              <p
                lang="bo"
                className="mt-4 font-tibetan text-2xl sm:text-3xl leading-[1.95] pb-1 text-ink break-words"
              >
                {exercise.tibetanPrompt}
              </p>
            )}

            {exercise.kind === "listen" && exercise.audioPhraseId && (
              <div className="mt-4 flex items-center gap-3 text-xs sm:text-sm text-ink-light">
                <Headphones size={18} className="text-brand-dark shrink-0" />
                <span>
                  The written phrase and pronunciation are hidden for this
                  listening question.
                </span>
              </div>
            )}

            {exercise.contextPhrase && (
              <div className="mt-4 rounded-2xl bg-paper border border-border-subtle p-4">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  {exercise.kind === "reply"
                    ? "Someone says"
                    : "Translation to complete"}
                </div>
                {exercise.contextPhrase.tibetan &&
                  exercise.kind === "reply" && (
                    <p
                      lang="bo"
                      className="mt-2 font-tibetan text-xl leading-[1.9] pb-0.5 text-ink"
                    >
                      {exercise.contextPhrase.tibetan}
                    </p>
                  )}
                <p className="mt-1.5 text-sm sm:text-base italic leading-relaxed text-ink-light">
                  {exercise.contextPhrase.english}
                </p>
              </div>
            )}

            {mode === "practice" &&
              exercise.pronunciation &&
              exercise.kind !== "listen" && (
                <p className="mt-3 text-sm italic text-ink-light">
                  {exercise.pronunciation}
                </p>
              )}
          </div>

          {exercise.kind === "listen" && exercise.audioPhraseId ? (
            <PhraseAudioButton
              phraseId={exercise.audioPhraseId}
              large
              autoPlay
              label="Play listening question"
            />
          ) : exercise.tibetanPrompt &&
            mode === "practice" &&
            exercise.audioFile ? (
            <PhraseAudioButton phraseId={exercise.phraseId} />
          ) : null}
        </div>
      </div>

      {/* Interaction Area: Word Ordering OR Multiple Choice */}
      {isOrder ? (
        <div className="mt-7">
          <div className="min-h-20 rounded-2xl border border-border-subtle bg-paper p-4">
            {selectedWords.length === 0 ? (
              <span className="text-sm italic text-ink-muted">
                Tap the words below to build the translation…
              </span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedWords.map((word, idx) => (
                  <button
                    key={`${word}-${assembled[idx]}`}
                    type="button"
                    disabled={checked}
                    onClick={() =>
                      setAssembled((current) =>
                        current.filter((_, itemIndex) => itemIndex !== idx)
                      )
                    }
                    className="min-h-10 rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-sm font-medium text-ink shadow-2xs hover:border-ink disabled:cursor-default cursor-pointer"
                    aria-label={`Remove ${word}`}
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {exercise.tokens?.map((word, tokenIndex) => {
              const used = assembled.includes(tokenIndex);
              return (
                <button
                  key={`${word}-${tokenIndex}`}
                  type="button"
                  disabled={checked || used}
                  onClick={() =>
                    setAssembled((current) => [...current, tokenIndex])
                  }
                  className={`min-h-10 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all ${
                    used
                      ? "border-dashed border-border-subtle bg-paper/50 text-transparent select-none cursor-default"
                      : "border-border-subtle bg-surface text-ink hover:border-brand hover:bg-brand-light/60 active:scale-95 cursor-pointer"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>

          {!checked && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={assembled.length === 0}
                onClick={() => checkAnswer(selectedWords.join(" "))}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink hover:bg-ink-light px-6 text-xs sm:text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer"
              >
                Check answer <ArrowRight size={15} />
              </button>
              {assembled.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAssembled([])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X size={14} /> Clear words
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {exercise.choices.map((choice) => {
            const isCorrectChoice = checked && choice.text === exercise.answer;
            const isWrongPick =
              picked === choice.text && choice.text !== exercise.answer;

            return (
              <button
                key={choice.id}
                type="button"
                disabled={checked}
                onClick={() => checkAnswer(choice.text)}
                className={`flex min-h-[68px] items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                  isCorrectChoice
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                    : isWrongPick
                      ? "border-destructive/60 bg-destructive/5 text-destructive"
                      : checked
                        ? "border-border-subtle/70 bg-paper/50 text-ink-muted opacity-75"
                        : "border-border-subtle bg-surface text-ink hover:border-brand hover:bg-brand-light/40 active:scale-[0.99] cursor-pointer"
                }`}
              >
                <span
                  lang={choice.tibetan ? "bo" : undefined}
                  className={
                    choice.tibetan
                      ? "font-tibetan text-xl sm:text-2xl leading-[1.85] pb-0.5"
                      : "text-sm sm:text-[15px] font-medium leading-relaxed"
                  }
                >
                  {choice.text}
                </span>
                {isCorrectChoice && (
                  <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
                )}
                {isWrongPick && (
                  <XCircle size={20} className="shrink-0 text-destructive" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback Banner */}
      {checked && (
        <div
          className={`mt-6 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            correct
              ? "border-emerald-200 bg-emerald-50/80"
              : "border-destructive/25 bg-destructive/5"
          }`}
        >
          <div className="flex items-start gap-3">
            {correct ? (
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
            ) : (
              <XCircle size={20} className="mt-0.5 shrink-0 text-destructive" />
            )}
            <div className="min-w-0">
              <div
                className={`text-sm font-bold ${
                  correct ? "text-emerald-800" : "text-destructive"
                }`}
              >
                {correct ? "Correct" : "Not quite"}
              </div>
              {!correct && (
                <div className="mt-1 text-sm leading-relaxed text-ink">
                  Answer:{" "}
                  <span
                    lang={exercise.kind === "translate" || exercise.kind === "reply" || exercise.kind === "missing" ? "bo" : undefined}
                    className={
                      (exercise.kind === "translate" || exercise.kind === "reply" || exercise.kind === "missing")
                        ? "font-tibetan text-lg leading-[1.9] pb-0.5"
                        : "font-semibold"
                    }
                  >
                    {exercise.answer}
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={next}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-ink hover:bg-ink-light px-5 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
          >
            {step + 1 === exercises.length ? "See results" : "Next question"}{" "}
            <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

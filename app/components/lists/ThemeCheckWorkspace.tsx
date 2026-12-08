// app/components/lists/ThemeCheckWorkspace.tsx
"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Award } from "lucide-react";
import { StoryExerciseRunner } from "@/app/components/stories/StoryExerciseRunner";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { usePlatform } from "@/hooks/usePlatform";
import {
  buildThemeCheck,
  useThemeProgress,
  type ThemeCheck,
} from "@/app/lib/culturalThemeChecks";
import type { CulturalResult } from "@/app/lib/culturalProgress";
import type { StoryExercise } from "@/app/lib/storyExercises";

export function ThemeCheckWorkspace({ check }: { check: ThemeCheck }) {
  const { isNative } = usePlatform();
  const exercises = useMemo(() => buildThemeCheck(check), [check]);
  const { progress, save } = useThemeProgress();
  const record = progress[check.id];
  const answers = useRef(new Map<string, CulturalResult>());
  const heading = check.category
    ? `${check.title} Mastery Check`
    : check.title;

  const onAnswer = (exercise: StoryExercise, correct: boolean) => {
    if (exercise.kind === "order" || !exercise.wordKey) return;
    answers.current.set(exercise.wordKey, {
      itemId: exercise.wordKey,
      correct,
    });
  };

  const onFinish = () => {
    save(check.id, [...answers.current.values()]);
    answers.current.clear();
  };

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-4 pt-8 pb-8" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-5">
          <Link
            href="/dashboard/lists"
            className="inline-flex min-h-11 -my-2.5 items-center gap-2 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="size-4" /> All Treasury of Lists
          </Link>
        </div>

        <section className="rounded-2xl bg-ink p-4 text-white shadow-md sm:p-8">
          <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand">
                {check.category ? "Theme mastery check" : "All five themes"}
              </p>
              <p
                lang="bo"
                className="mt-1.5 sm:mt-3 font-tibetan text-xl sm:text-2xl leading-[1.9] text-brand"
              >
                {check.tibetan}
              </p>
              <h1 className="font-serif font-normal text-2xl leading-tight sm:text-4xl">
                {heading}
              </h1>
              <p className="mt-2 sm:mt-3 max-w-2xl text-xs sm:text-sm leading-relaxed text-white/75">
                {check.category
                  ? `${check.questionCount} questions drawn from all ${check.lists.length} collections in this theme. Score 80% or higher to earn the theme badge.`
                  : `One question from each of the ${check.lists.length} collections across all five themes. Score 80% or higher to earn the Grand Treasury badge.`}
              </p>
            </div>
            {record?.mastered && (
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand px-3.5 py-2 text-xs font-bold text-ink">
                <Award className="size-4" /> Mastered
              </span>
            )}
          </div>
          <div className="mt-4 sm:mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-3.5 sm:pt-5 text-center">
            <Info label="Questions" value={String(exercises.length)} />
            <Info label="Pass mark" value="80%" />
            <Info
              label="Your best"
              value={
                record?.attempts
                  ? `${Math.round(record.bestScore * 100)}%`
                  : "—"
              }
            />
          </div>
        </section>

        <p className="my-5 text-sm text-ink-light">
          Missed items are added to each collection&apos;s Review tab. Theme
          results never change a collection&apos;s own mastery badge.
        </p>

        <StoryExerciseRunner
          key={check.id}
          title={heading}
          mode="test"
          passMark={80}
          exercises={exercises}
          onAnswer={onAnswer}
          onFinish={onFinish}
        />
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-serif text-2xl text-white tabular-nums">{value}</p>
      <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-white/60">
        {label}
      </p>
    </div>
  );
}

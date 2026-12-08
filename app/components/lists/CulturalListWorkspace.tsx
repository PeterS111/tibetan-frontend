// app/components/lists/CulturalListWorkspace.tsx
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ListChecks,
  RotateCcw,
} from "lucide-react";
import { StoryExerciseRunner } from "@/app/components/stories/StoryExerciseRunner";
import { Button } from "@/app/components/ui/Button";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { usePlatform } from "@/hooks/usePlatform";
import { RabjungCalculator } from "@/app/components/lists/RabjungCalculator";
import { SegmentedProgress } from "@/app/components/lists/SegmentedProgress";
import { ListAudioButton } from "@/app/components/lists/ListAudioButton";
import {
  getCulturalItemAudio,
  getCulturalListTitleAudio,
} from "@/app/data/culturalListAudio";
import {
  culturalItemId,
  getCulturalList,
  type CulturalList,
} from "@/app/data/culturalLists";
import {
  buildCulturalMastery,
  buildCulturalPractice,
  buildCulturalReview,
} from "@/app/lib/culturalExercises";
import {
  CULTURAL_PASS_THRESHOLD,
  useCulturalListProgress,
  type CulturalResult,
} from "@/app/lib/culturalProgress";
import type { StoryExercise } from "@/app/lib/storyExercises";
import { themeCheckForList } from "@/app/lib/culturalThemeData";

type WorkspaceTab = "study" | "practice" | "mastery" | "review";
type StudyMode = "study" | "recall";

const TABS: {
  id: WorkspaceTab;
  label: string;
  shortLabel: string;
  icon: typeof BookOpen;
}[] = [
  { id: "study", label: "Study", shortLabel: "Study", icon: BookOpen },
  { id: "practice", label: "Practice", shortLabel: "Practice", icon: ListChecks },
  { id: "mastery", label: "Mastery check", shortLabel: "Mastery", icon: Award },
  { id: "review", label: "Review", shortLabel: "Review", icon: RotateCcw },
];

export function CulturalListWorkspace({ list }: { list: CulturalList }) {
  const { isNative } = usePlatform();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("study");
  const [reviewSessionIds, setReviewSessionIds] = useState<string[]>([]);
  const answers = useRef(new Map<string, CulturalResult>());
  const workspaceRef = useRef<HTMLDivElement>(null);
  const { record, setLearned, savePractice, saveMastery } =
    useCulturalListProgress(list.id);

  const validItemIds = list.items.map((_, index) =>
    culturalItemId(list.id, index)
  );
  const learnedCount = record.learnedItemIds.filter((id) =>
    validItemIds.includes(id)
  ).length;
  const reviewIds = record.missedItemIds.filter((id) =>
    validItemIds.includes(id)
  );

  const practiceExercises = useMemo(() => buildCulturalPractice(list), [list]);
  const masteryExercises = useMemo(() => buildCulturalMastery(list), [list]);
  const reviewExercises = useMemo(
    () => buildCulturalReview(list, reviewSessionIds),
    [list, reviewSessionIds]
  );

  const themeCheck = themeCheckForList(list);

  const switchTab = (tab: WorkspaceTab) => {
    answers.current.clear();
    if (tab === "review") setReviewSessionIds(reviewIds);
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const scroller = workspaceRef.current?.closest(
        "main, .overflow-y-auto"
      ) as HTMLElement | null;
      if (scroller && scroller.scrollTop > 0) {
        scroller.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const recordAnswer = (exercise: StoryExercise, correct: boolean) => {
    if (exercise.kind === "order" || !exercise.wordKey) return;
    answers.current.set(exercise.wordKey, {
      itemId: exercise.wordKey,
      correct,
    });
  };

  const finishPractice = () => savePractice([...answers.current.values()]);
  const finishMastery = () => saveMastery([...answers.current.values()]);

  return (
    <div
      ref={workspaceRef}
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-4 pt-6 pb-8" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-3 sm:mb-5">
          <Link
            href="/dashboard/lists"
            className="inline-flex min-h-11 -my-2.5 items-center gap-2 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="size-4" /> All Treasury of Lists
          </Link>
        </div>

        {/* Collection Hero Card */}
        <section className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 sm:gap-5 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-dark">
                <span>{list.category}</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="rounded-full bg-brand-light border border-brand/30 px-2.5 py-0.5 tracking-normal text-ink">
                  {list.count === list.items.length
                    ? `${list.items.length} study items`
                    : `${list.count} traditional · ${list.items.length} core study items`}
                </span>
              </div>
              <div className="mt-2.5 sm:mt-4 flex flex-wrap items-center gap-3">
                <p
                  lang="bo"
                  className="font-tibetan text-2xl sm:text-3xl leading-[1.9] text-ink/85"
                >
                  {list.tibetan}
                </p>
                <ListAudioButton
                  audioKey={`title::${list.id}`}
                  audioFile={getCulturalListTitleAudio(list.id)}
                  label={`Play ${list.title} in Tibetan`}
                  showSlow
                  compact
                />
              </div>
              <h1 className="mt-0.5 sm:mt-1 font-serif font-normal text-3xl leading-tight text-ink sm:text-5xl">
                {list.title}
              </h1>
              <p className="mt-1 sm:mt-2 text-sm italic text-ink-light">
                {list.phonetic}
              </p>
              <p className="mt-2.5 sm:mt-4 max-w-3xl text-sm leading-relaxed text-ink-light sm:text-base">
                {list.desc}
              </p>
            </div>
            {record.mastered && (
              <span className="inline-flex shrink-0 self-start items-center gap-2 rounded-full bg-brand-light border border-brand/40 px-3.5 py-2 text-xs font-bold text-ink">
                <Award className="size-4 text-brand-dark" /> Mastered
              </span>
            )}
          </div>
          <div className="mt-4 sm:mt-7 grid gap-2.5 sm:gap-3 border-t border-border-subtle pt-4 sm:pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <SegmentedProgress
              value={learnedCount}
              total={list.items.length}
              label={`${list.title} study progress`}
            />
            <p className="text-xs font-bold text-ink tabular-nums">
              {learnedCount} / {list.items.length} marked learned
            </p>
          </div>
        </section>

        {/* Interactive Rabjung Calculator (only on rabjung-cycle) */}
        {list.id === "rabjung-cycle" && <RabjungCalculator />}

        {/* 4-Step Tab Bar */}
        <div className="mt-4 sm:mt-7 border-b border-border-subtle">
          <div
            role="tablist"
            aria-label="Cultural list learning steps"
            className="grid grid-cols-4 sm:flex sm:gap-1"
          >
            {TABS.map((tab, index) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`cultural-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`cultural-panel-${tab.id}`}
                  onClick={() => switchTab(tab.id)}
                  className={`relative inline-flex min-h-12 sm:min-h-14 items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-1.5 sm:px-5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active ? "text-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <span
                    className={`hidden sm:grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                      active
                        ? "bg-brand text-ink"
                        : "bg-surface-muted text-ink-muted"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <tab.icon className="size-3.5 sm:size-4 shrink-0" />
                  <span className="truncate sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  {tab.id === "review" && reviewIds.length > 0 && (
                    <span className="rounded-full bg-brand-light border border-brand/40 px-1.5 py-0.5 text-[10px] font-bold text-ink tabular-nums">
                      {reviewIds.length}
                    </span>
                  )}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Panel */}
        <div
          id={`cultural-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`cultural-tab-${activeTab}`}
          className="pt-5 sm:pt-7"
        >
          {activeTab === "study" && (
            <StudyPanel
              list={list}
              learnedItemIds={record.learnedItemIds}
              setLearned={setLearned}
              onPractice={() => switchTab("practice")}
            />
          )}

          {activeTab === "practice" && (
            <section>
              <StepHeading
                eyebrow="Step 2 · Practice"
                title="Recognise each term in both directions"
                description="Translate from Tibetan, find Tibetan terms and decide whether meanings are true. Missed items move into Review."
              />
              <div className="mb-5 grid grid-cols-3 gap-3">
                <InfoStat
                  label="Questions"
                  value={String(practiceExercises.length)}
                />
                <InfoStat label="Feedback" value="Immediate" />
                <InfoStat label="To review" value={String(reviewIds.length)} />
              </div>
              <StoryExerciseRunner
                key={`cultural-practice-${list.id}`}
                title="Treasury of Lists practice"
                mode="learn"
                exercises={practiceExercises}
                onAnswer={recordAnswer}
                onFinish={finishPractice}
              />
              <div className="mt-5 flex justify-end">
                <Button
                  onClick={() => switchTab("mastery")}
                  className="min-h-11 cursor-pointer"
                >
                  Continue to Mastery Check <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {activeTab === "mastery" && (
            <section>
              <StepHeading
                eyebrow="Step 3 · Mastery check"
                title="Show what you know"
                description={`One question for every study item. Score ${
                  CULTURAL_PASS_THRESHOLD * 100
                }% or higher to earn a permanent mastery badge.`}
              />
              <div className="mb-5 grid grid-cols-3 gap-3">
                <InfoStat
                  label="Questions"
                  value={String(masteryExercises.length)}
                />
                <InfoStat label="Pass mark" value="80%" />
                <InfoStat
                  label="Your best"
                  value={
                    record.attempts
                      ? `${Math.round(record.bestScore * 100)}%`
                      : "—"
                  }
                />
              </div>
              {record.mastered && (
                <p className="mb-5 flex items-center gap-3 rounded-xl border border-brand/40 bg-brand-light/70 p-4 text-sm text-ink">
                  <Award className="size-5 shrink-0 text-brand-dark" /> Mastery
                  earned. Retaking the check can improve your best score but
                  cannot remove your badge.
                </p>
              )}
              <StoryExerciseRunner
                key={`cultural-mastery-${list.id}`}
                title={`${list.title} mastery`}
                mode="test"
                passMark={80}
                exercises={masteryExercises}
                onAnswer={recordAnswer}
                onFinish={finishMastery}
              />
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <Link
                  href={`/dashboard/lists/check/${themeCheck.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong bg-surface px-5 text-xs sm:text-sm font-bold text-ink hover:border-ink transition-colors"
                >
                  {themeCheck.title} theme check{" "}
                  <ArrowRight className="size-4" />
                </Link>
                <Button
                  variant="outline"
                  onClick={() => switchTab("review")}
                  className="min-h-11 cursor-pointer"
                >
                  Review missed items <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {activeTab === "review" && (
            <section>
              <StepHeading
                eyebrow="Step 4 · Review"
                title={
                  reviewSessionIds.length
                    ? "Return to the items that need attention"
                    : "Your review queue is clear"
                }
                description={
                  reviewSessionIds.length
                    ? "A correct answer clears an item from this review set."
                    : "Complete Practice or a Mastery Check and any missed items will appear here automatically."
                }
              />
              {reviewSessionIds.length ? (
                <StoryExerciseRunner
                  key={`cultural-review-${list.id}-${reviewSessionIds.join("-")}`}
                  title="Treasury of Lists review"
                  mode="learn"
                  exercises={reviewExercises}
                  onAnswer={recordAnswer}
                  onFinish={finishPractice}
                />
              ) : (
                <div className="rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center shadow-2xs">
                  <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
                  <h2 className="mt-4 font-serif font-normal text-2xl text-ink">
                    Nothing is waiting for review
                  </h2>
                  <Button
                    className="mt-6 min-h-11 cursor-pointer"
                    onClick={() => switchTab("practice")}
                  >
                    Practice now <ArrowRight className="size-4" />
                  </Button>
                </div>
              )}
            </section>
          )}
        </div>

        <ConnectedLists list={list} />
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

function StudyPanel({
  list,
  learnedItemIds,
  setLearned,
  onPractice,
}: {
  list: CulturalList;
  learnedItemIds: string[];
  setLearned: (itemId: string, learned: boolean) => void;
  onPractice: () => void;
}) {
  const [mode, setMode] = useState<StudyMode>("study");
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const recall = mode === "recall";

  const toggleReveal = (index: number) => {
    setRevealed((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-dark">
            Step 1 · Study
          </p>
          <h2 className="mt-2 font-serif font-normal text-2xl sm:text-3xl text-ink">
            Learn the collection at your own pace
          </h2>
          <p className="mt-2 text-sm text-ink-light">
            Mark items as learned, or hide their English meanings to test your
            recall.
          </p>
        </div>
        <div
          role="group"
          aria-label="Study mode"
          className="grid w-full grid-cols-2 sm:flex sm:w-auto shrink-0 rounded-xl border border-border-subtle bg-surface p-1 shadow-2xs"
        >
          {(["study", "recall"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => {
                setMode(value);
                setRevealed(new Set());
              }}
              className={`min-h-11 rounded-lg px-4 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                mode === value
                  ? "bg-ink text-white"
                  : "text-ink hover:bg-paper"
              }`}
            >
              {value === "study" ? "Study Mode" : "Recall Quiz"}
            </button>
          ))}
        </div>
      </div>

      {recall && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ink px-5 py-3.5 text-white shadow-sm">
          <p className="text-sm">
            <strong>Recall Quiz:</strong> tap an answer area to reveal it.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setRevealed(new Set(list.items.map((_, index) => index)))
              }
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/20 px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer"
            >
              <Eye className="size-3.5" /> Reveal All
            </button>
            <button
              type="button"
              onClick={() => setRevealed(new Set())}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer"
            >
              <EyeOff className="size-3.5" /> Hide All
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {list.items.map((item, index) => {
          const id = culturalItemId(list.id, index);
          const learned = learnedItemIds.includes(id);
          const shown = !recall || revealed.has(index);
          return (
            <article
              key={id}
              className={`rounded-2xl border bg-surface p-5 shadow-2xs transition-colors ${
                learned
                  ? "border-brand/70 bg-brand-light/30"
                  : "border-border-subtle"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold tabular-nums ${
                      learned
                        ? "bg-brand text-ink"
                        : "bg-paper text-ink-muted border border-border-subtle"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p
                      lang="bo"
                      className="font-tibetan text-xl leading-[1.9] text-ink"
                    >
                      {item.tibetan}
                    </p>
                    <p className="text-xs italic text-ink-light">
                      {item.phonetic}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-pressed={learned}
                  onClick={() => setLearned(id, !learned)}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors cursor-pointer ${
                    learned
                      ? "border-brand bg-brand text-ink"
                      : "border-border-subtle bg-paper/60 text-ink hover:border-brand"
                  }`}
                >
                  <Check className="size-3.5" />{" "}
                  {learned ? "Learned" : "Mark learned"}
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <ListAudioButton
                  audioKey={id}
                  audioFile={getCulturalItemAudio(list.id, index)}
                  label={`Play ${item.english} in Tibetan`}
                  showSlow
                  compact
                />
              </div>
              <button
                type="button"
                disabled={!recall}
                onClick={() => recall && toggleReveal(index)}
                aria-label={
                  recall
                    ? `${shown ? "Hide" : "Reveal"} answer for ${item.tibetan}`
                    : undefined
                }
                className={`mt-4 block w-full border-t border-border-subtle pt-4 text-left ${
                  recall ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <span
                  className={`block transition ${
                    shown
                      ? ""
                      : "pointer-events-none select-none opacity-30 blur-md"
                  }`}
                  aria-hidden={!shown}
                >
                  <span className="block font-serif text-xl font-medium text-ink">
                    {item.english}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-light">
                    {item.meaning}
                  </span>
                </span>
                {recall && (
                  <span className="mt-2 block text-[11px] font-bold text-brand-dark">
                    {shown ? "Tap to hide answer" : "Tap to reveal answer"}
                  </span>
                )}
              </button>
            </article>
          );
        })}
      </div>

      <div className="mt-7 flex justify-end">
        <Button onClick={onPractice} className="min-h-11 cursor-pointer">
          Continue to Practice <ArrowRight className="size-4" />
        </Button>
      </div>
    </section>
  );
}

function ConnectedLists({ list }: { list: CulturalList }) {
  const related = list.related
    .map(getCulturalList)
    .filter((entry): entry is CulturalList => Boolean(entry));
  if (!related.length) return null;

  return (
    <section className="mt-14 border-t border-border-subtle pt-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-dark">
        Interconnected wisdom
      </p>
      <h2 className="mt-2 font-serif font-normal text-2xl text-ink">
        Connected Lists
      </h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((entry) => (
          <Link
            key={entry.id}
            href={`/dashboard/lists/${entry.id}`}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-4 shadow-2xs hover:border-brand transition-colors"
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-brand-dark">
                {entry.category}
              </span>
              <span className="mt-1 block font-serif text-lg text-ink">
                {entry.title}
              </span>
              <span
                lang="bo"
                className="mt-1 block truncate font-tibetan text-sm leading-[1.8] text-ink-light"
              >
                {entry.tibetan}
              </span>
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-light font-serif font-bold text-ink group-hover:bg-brand transition-colors tabular-nums">
              {entry.count}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function StepHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-dark">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif font-normal text-2xl sm:text-3xl text-ink">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-light">
        {description}
      </p>
    </div>
  );
}

function InfoStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface px-3 py-3 sm:px-4">
      <p className="text-[9px] font-bold uppercase tracking-widest text-ink-muted sm:text-[10px]">
        {label}
      </p>
      <p className="mt-1 font-serif text-xl text-ink sm:text-2xl tabular-nums">
        {value}
      </p>
    </div>
  );
}

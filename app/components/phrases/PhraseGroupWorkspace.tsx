// app/components/phrases/PhraseGroupWorkspace.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ListChecks,
  Lock,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { PhraseGroup } from "@/app/data/phrases";
import {
  buildMasteryExercises,
  buildPracticeExercises,
  buildReviewExercises,
} from "@/app/lib/phraseExercises";
import { usePhraseGroupProgress } from "@/app/lib/phraseProgress";
import { useEntitlements } from "@/hooks/useEntitlements";
import { usePlatform } from "@/hooks/usePlatform";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { PhraseLearnPanel } from "@/app/components/phrases/PhraseLearnPanel";
import { PhraseExerciseRunner } from "@/app/components/phrases/PhraseExerciseRunner";
import { PhrasePremiumLock } from "@/app/components/phrases/PhrasePremiumLock";

type WorkspaceTab = "learn" | "practice" | "mastery" | "review";

const TABS: { id: WorkspaceTab; label: string; icon: typeof BookOpen }[] = [
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "practice", label: "Practice", icon: ListChecks },
  { id: "mastery", label: "Mastery check", icon: Award },
  { id: "review", label: "Review", icon: RotateCcw },
];

export function PhraseGroupWorkspace({ group }: { group: PhraseGroup }) {
  const { isNative } = usePlatform();
  const {
    hasFullPhraseAccess,
    isTopicUnlocked,
    getVisiblePhrases,
    getLockedPhraseCount,
    isChecking,
  } = useEntitlements();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("learn");
  const [practiceAttempt, setPracticeAttempt] = useState(0);
  const [masteryAttempt, setMasteryAttempt] = useState(0);
  const [reviewSessionIds, setReviewSessionIds] = useState<string[]>([]);
  const { record, savePractice, saveMastery } = usePhraseGroupProgress(group.id);

  const topicUnlocked = isTopicUnlocked(group.id);
  const visiblePhrases = useMemo(
    () => getVisiblePhrases(group),
    [group, getVisiblePhrases]
  );
  const lockedCount = useMemo(
    () => getLockedPhraseCount(group),
    [group, getLockedPhraseCount]
  );

  const accessibleIds = useMemo(
    () =>
      hasFullPhraseAccess ? undefined : visiblePhrases.map((p) => p.id),
    [hasFullPhraseAccess, visiblePhrases]
  );

  const practiceExercises = useMemo(
    () => buildPracticeExercises(group, accessibleIds),
    [group, accessibleIds]
  );

  const masteryExercises = useMemo(
    () => buildMasteryExercises(group),
    [group]
  );

  const reviewIds = useMemo(() => {
    const allowedSet = new Set(visiblePhrases.map((p) => p.id));
    return record.missedPhraseIds.filter((id) => allowedSet.has(id));
  }, [record.missedPhraseIds, visiblePhrases]);

  const reviewExercises = useMemo(
    () => buildReviewExercises(group, reviewSessionIds),
    [group, reviewSessionIds]
  );

  const switchTab = (tab: WorkspaceTab) => {
    if (tab === "review") setReviewSessionIds(reviewIds);
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-5 pt-10 pb-8" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-3 sm:mb-5">
          <Link
            href="/dashboard/phrases"
            className="inline-flex min-h-11 py-2 -my-2 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} /> All phrase topics
          </Link>
        </div>

        {/* Topic Header */}
        <section className="border-b border-border-subtle pb-4 sm:pb-6">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="inline-flex items-center rounded-full bg-paper border border-border-subtle px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-light">
              {group.level}
            </span>
            {!hasFullPhraseAccess && topicUnlocked && (
              <span className="inline-flex items-center rounded-full bg-brand-light border border-brand/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-dark">
                Free Preview · 5 of {group.phrases.length} phrases
              </span>
            )}
            {record.mastered && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                <Award size={12} /> Mastered
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-serif font-normal text-3xl sm:text-4xl leading-tight text-ink">
              {group.title}
            </h1>
            <span
              lang="bo"
              className="font-tibetan text-2xl sm:text-3xl leading-[1.9] text-brand-dark/90"
            >
              {group.titleTibetan}
            </span>
          </div>

          <p
            className={`mt-1.5 sm:mt-2 text-xs sm:text-sm leading-relaxed text-ink-light ${
              activeTab !== "learn" ? "hidden sm:block" : ""
            }`}
          >
            {group.description}
          </p>

          <div className="mt-2 sm:mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
            <span>{group.phrases.length} phrases</span>
            <span>·</span>
            <span>
              Best score:{" "}
              <strong className="font-bold text-ink">
                {record.attempts
                  ? `${Math.round(record.bestScore * 100)}%`
                  : "Not tested"}
              </strong>
            </span>
            {reviewIds.length > 0 && (
              <>
                <span>·</span>
                <span className="font-semibold text-brand-dark">
                  {reviewIds.length} to review
                </span>
              </>
            )}
          </div>
        </section>

        {/* Locked Topic Guard */}
        {!isChecking && !topicUnlocked ? (
          <div className="mt-7">
            <PhrasePremiumLock
              title={`${group.title} is part of Loplao Premium`}
              description="Unlock all 148 spoken Tibetan phrases across all 17 topics, full mastery checks, and all-topic practice when Loplao Premium launches. Start with the 5 free phrases in Greetings & Politeness today."
            />
          </div>
        ) : (
          <>
            {/* 4-Step Tabs */}
            <div className="-mx-5 mt-3 sm:mt-5 overflow-x-auto px-5 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div
                role="tablist"
                aria-label="Phrase learning steps"
                className="flex min-w-max border-b border-border-subtle"
              >
                {TABS.map((tab, idx) => {
                  const active = activeTab === tab.id;
                  const masteryLocked =
                    tab.id === "mastery" && !hasFullPhraseAccess;
                  return (
                    <button
                      type="button"
                      key={tab.id}
                      id={`tab-${tab.id}`}
                      role="tab"
                      aria-selected={active}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => switchTab(tab.id)}
                      className={`relative inline-flex min-h-12 sm:min-h-14 items-center gap-1.5 sm:gap-2 px-3 sm:px-5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                        active
                          ? "text-ink"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <span
                        className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${
                          active
                            ? "bg-brand text-ink"
                            : "bg-surface-muted text-ink-muted"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <tab.icon size={15} />
                      <span>{tab.label}</span>
                      {masteryLocked && (
                        <Lock size={12} className="text-ink-muted" />
                      )}
                      {tab.id === "review" && reviewIds.length > 0 && (
                        <span className="rounded-full bg-brand-light border border-brand/30 px-2 py-0.5 text-[10px] font-bold text-brand-dark">
                          {reviewIds.length}
                        </span>
                      )}
                      {active && (
                        <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-brand" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Tab Panel */}
            <div
              id={`panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className="pt-4 sm:pt-6 pb-16 md:pb-0"
            >
              {activeTab === "learn" && (
                <PhraseLearnPanel
                  key={group.id}
                  group={group}
                  visiblePhrases={visiblePhrases}
                  lockedCount={lockedCount}
                  onPractice={() => switchTab("practice")}
                />
              )}

              {activeTab === "practice" && (
                <section>
                  <StepHeading
                    eyebrow="Step 2 · Practice"
                    title="Practise these phrases from multiple angles"
                    description="Match meanings, build translations, complete missing words, choose a natural reply, and translate into Tibetan. Missed phrases are added to Review."
                  />
                  <div className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-8 shadow-sm">
                    <PhraseExerciseRunner
                      key={`practice-${practiceAttempt}-${hasFullPhraseAccess ? "full" : "free"}`}
                      exercises={practiceExercises}
                      mode="practice"
                      onComplete={savePractice}
                      onContinue={() =>
                        switchTab(hasFullPhraseAccess ? "mastery" : "review")
                      }
                    />
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setPracticeAttempt((n) => n + 1)}
                      className="inline-flex min-h-11 items-center px-2 text-xs font-bold text-ink-muted hover:text-ink transition-colors cursor-pointer"
                    >
                      Restart practice set
                    </button>
                  </div>
                </section>
              )}

              {activeTab === "mastery" && (
                <section>
                  <StepHeading
                    eyebrow="Step 3 · Mastery check"
                    title="Show what you know"
                    description={`One question for each of the ${group.phrases.length} phrases. No pronunciation hints. Score 80% or higher to earn your permanent gold badge.`}
                  />

                  {!hasFullPhraseAccess ? (
                    <PhrasePremiumLock
                      title="Unlock full topic Mastery Checks"
                      description={`This Mastery Check covers all ${group.phrases.length} phrases in ${group.title}. Loplao Premium will unlock full Mastery Checks and gold topic badges across all 17 topics.`}
                      showFreeTopicLink={false}
                    />
                  ) : (
                    <>
                      <div className="mb-5 grid grid-cols-3 gap-3">
                        <InfoStat
                          label="Questions"
                          value={String(group.phrases.length)}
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

                      <div
                        className={`rounded-3xl border border-border-subtle bg-surface p-5 sm:p-8 shadow-sm ${
                          record.mastered
                            ? "border-t-[3px] border-t-brand"
                            : ""
                        }`}
                      >
                        {record.mastered && (
                          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-brand/30 bg-brand-light/70 p-4 text-xs sm:text-sm text-ink">
                            <Award
                              size={18}
                              className="shrink-0 text-brand-dark"
                            />
                            <span>
                              <strong>Mastery earned.</strong> You can retake
                              the check anytime to improve your best score —
                              your badge always stays saved.
                            </span>
                          </div>
                        )}
                        <PhraseExerciseRunner
                          key={`mastery-${masteryAttempt}`}
                          exercises={masteryExercises}
                          mode="mastery"
                          onComplete={saveMastery}
                          onContinue={() => switchTab("review")}
                        />
                      </div>

                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setMasteryAttempt((n) => n + 1)}
                          className="inline-flex min-h-11 items-center px-2 text-xs font-bold text-ink-muted hover:text-ink transition-colors cursor-pointer"
                        >
                          Start a fresh mastery attempt
                        </button>
                      </div>
                    </>
                  )}
                </section>
              )}

              {activeTab === "review" && (
                <section>
                  <StepHeading
                    eyebrow="Step 4 · Review"
                    title={
                      reviewSessionIds.length > 0
                        ? "Return to the phrases that need attention"
                        : "Keep these phrases fresh"
                    }
                    description={
                      reviewSessionIds.length > 0
                        ? "This set is built from your recent mistakes. Answering a phrase correctly clears it from your review queue."
                        : "Your review queue is clear. Complete any practice or mastery set and missed phrases will appear here automatically."
                    }
                  />

                  {reviewSessionIds.length > 0 ? (
                    <>
                      <div className="mb-5 flex items-center gap-3 rounded-2xl border border-brand/30 bg-brand-light/70 p-4 text-xs sm:text-sm text-ink">
                        <Sparkles
                          size={18}
                          className="shrink-0 text-brand-dark"
                        />
                        <span>
                          <strong>
                            {reviewSessionIds.length} phrase
                            {reviewSessionIds.length === 1 ? "" : "s"}
                          </strong>{" "}
                          selected from your recent practice and mastery
                          answers.
                        </span>
                      </div>

                      <div className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-8 shadow-sm">
                        <PhraseExerciseRunner
                          key={`review-${reviewSessionIds.join("-")}`}
                          exercises={reviewExercises}
                          mode="review"
                          onComplete={savePractice}
                          onContinue={() =>
                            switchTab(
                              hasFullPhraseAccess ? "mastery" : "learn"
                            )
                          }
                        />
                      </div>
                    </>
                  ) : (
                    <div className="rounded-3xl border border-border-subtle bg-surface p-7 text-center sm:p-10 shadow-sm">
                      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                        <Check size={26} />
                      </div>
                      <h3 className="mt-5 font-serif font-normal text-2xl text-ink">
                        Nothing is waiting for review
                      </h3>
                      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-light">
                        Complete a practice or mastery set and any missed
                        phrases will appear here automatically.
                      </p>
                      <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => switchTab("practice")}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand hover:bg-brand-dark px-6 text-xs sm:text-sm font-bold text-ink shadow-xs transition-colors cursor-pointer"
                        >
                          Practice now <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}
            </div>
          </>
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
    <div className="mb-3 sm:mb-5">
      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-dark">
        {eyebrow}
      </div>
      <h2 className="mt-1 sm:mt-1.5 font-serif font-normal text-xl sm:text-3xl text-ink">
        {title}
      </h2>
      <p className="hidden sm:block mt-2 max-w-2xl text-sm leading-relaxed text-ink-light">
        {description}
      </p>
    </div>
  );
}

function InfoStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface px-4 py-3.5 shadow-2xs">
      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">
        {label}
      </div>
      <div className="mt-1 font-serif text-2xl text-ink tabular-nums">
        {value}
      </div>
    </div>
  );
}

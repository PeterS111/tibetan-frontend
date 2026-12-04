// app/dashboard/phrases/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronDown,
  ListChecks,
  Lock,
  MessagesSquare,
  RotateCcw,
} from "lucide-react";
import {
  getPhraseGroup,
  PHRASE_COUNT,
  PHRASE_GROUPS,
  PHRASE_LEVELS,
  type PhraseLevel,
} from "@/app/data/phrases";
import { useAllPhraseProgress } from "@/app/lib/phraseProgress";
import { useEntitlements } from "@/hooks/useEntitlements";
import { usePlatform } from "@/hooks/usePlatform";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { FREE_PHRASE_COUNT } from "@/app/lib/entitlements";

const COLLAPSED_STORAGE_KEY = "loplao:phrases:collapsed-levels";

function readCollapsedLevels(): PhraseLevel[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is PhraseLevel =>
      PHRASE_LEVELS.some((level) => level === entry)
    );
  } catch {
    return [];
  }
}

function writeCollapsedLevels(levels: PhraseLevel[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(levels));
  } catch {
    // Keep page usable if storage is unavailable
  }
}

export default function PhrasesIndexPage() {
  const { isNative } = usePlatform();
  const {
    hasFullPhraseAccess,
    isTopicUnlocked,
    canUseAllTopicModes,
  } = useEntitlements();
  const progress = useAllPhraseProgress();

  const [selectedId, setSelectedId] = useState(PHRASE_GROUPS[0]?.id ?? "");
  const [collapsedLevels, setCollapsedLevels] = useState<PhraseLevel[]>([]);

  useEffect(() => {
    setCollapsedLevels(readCollapsedLevels());
  }, []);

  const selected = getPhraseGroup(selectedId) ?? PHRASE_GROUPS[0];
  const selectedProgress = selected ? progress[selected.id] : undefined;
  const selectedUnlocked = selected ? isTopicUnlocked(selected.id) : false;

  const masteredCount = PHRASE_GROUPS.filter(
    (group) => progress[group.id]?.mastered
  ).length;
  const reviewCount = PHRASE_GROUPS.reduce(
    (total, group) =>
      total + (progress[group.id]?.missedPhraseIds.length ?? 0),
    0
  );
  const overallProgress = Math.round(
    (masteredCount / PHRASE_GROUPS.length) * 100
  );

  const toggleLevel = (level: PhraseLevel) => {
    setCollapsedLevels((current) => {
      const next = current.includes(level)
        ? current.filter((entry) => entry !== level)
        : [...current, level];
      writeCollapsedLevels(next);
      return next;
    });
  };

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-5 pt-10 pb-8" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-5">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 -my-2.5 items-center gap-2 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>

        {/* Page Header */}
        <section className="border-b border-border-subtle pb-6">
          <div className="mb-2.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-dark">
            <MessagesSquare size={15} /> Phrase Library · Everyday Speech
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-serif font-normal text-3xl sm:text-4xl leading-tight text-ink">
              Tibetan Phrases
            </h1>
            <span
              lang="bo"
              className="font-tibetan text-2xl sm:text-3xl leading-[1.9] text-brand-dark"
            >
              རྒྱུན་སྤྱོད་བརྗོད་པ།
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-ink-light">
            <span>{PHRASE_COUNT} phrases</span>
            <span>{PHRASE_GROUPS.length} topics</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Award size={15} className="text-brand-dark" />
              {masteredCount} / {PHRASE_GROUPS.length} mastered
            </span>
            {!hasFullPhraseAccess && (
              <span className="inline-flex items-center rounded-full bg-brand-light border border-brand/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-dark">
                First {FREE_PHRASE_COUNT} phrases free
              </span>
            )}
          </div>
        </section>

        {/* Overall Journey Progress Bar */}
        <section className="my-6 rounded-2xl border border-border-subtle bg-surface p-5 shadow-2xs">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-ink-light">
              Your phrase journey
              <strong className="ml-2 text-sm font-bold text-ink tabular-nums">
                {overallProgress}%
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-ink-muted">
              <RotateCcw size={13} /> {reviewCount} to review
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                masteredCount === PHRASE_GROUPS.length
                  ? "bg-emerald-600"
                  : "bg-brand"
              }`}
              style={{
                width: `${
                  overallProgress > 0 ? Math.max(overallProgress, 4) : 0
                }%`,
              }}
            />
          </div>
        </section>

        {/* Two-Column Topic Picker + Sticky Preview */}
        <section className="pt-2">
          <h2 className="mb-4 font-serif font-normal text-2xl text-ink">
            Choose a topic
          </h2>

          <div className="grid gap-6 md:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
            {/* Left: Collapsible Level Accordions */}
            <nav aria-label="Phrase topics" className="space-y-4">
              {PHRASE_LEVELS.map((level) => {
                const levelGroups = PHRASE_GROUPS.filter(
                  (group) => group.level === level
                );
                const levelMastered = levelGroups.filter(
                  (group) => progress[group.id]?.mastered
                ).length;
                const open = !collapsedLevels.includes(level);
                const holdsSelection = levelGroups.some(
                  (group) => group.id === selectedId
                );

                return (
                  <div
                    key={level}
                    className="rounded-2xl border border-border-subtle bg-surface overflow-hidden shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => toggleLevel(level)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-paper/70 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink">
                        {level}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-[11px] font-medium text-ink-muted">
                        <span>
                          {levelGroups.length} topics · {levelMastered} mastered
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          size={16}
                          className={`text-ink-muted transition-transform duration-300 ${
                            open ? "" : "-rotate-90"
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      aria-hidden={!open}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <ul className="divide-y divide-border-subtle/70 border-t border-border-subtle">
                          {levelGroups.map((group) => {
                            const rec = progress[group.id];
                            const missed = rec?.missedPhraseIds.length ?? 0;
                            const active = group.id === selectedId;
                            const unlocked = isTopicUnlocked(group.id);

                            return (
                              <li key={group.id}>
                                <div
                                  className={`flex items-center justify-between gap-2 border-l-[3px] transition-colors ${
                                    active
                                      ? "border-brand bg-brand-light/55"
                                      : "border-transparent hover:bg-paper/70"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    tabIndex={open ? 0 : -1}
                                    onClick={() => setSelectedId(group.id)}
                                    aria-current={active ? "true" : undefined}
                                    className={`flex flex-1 min-w-0 items-center justify-between gap-3 pl-4 py-3 text-left cursor-pointer ${
                                      active ? "pr-1 md:pr-4" : "pr-4"
                                    }`}
                                  >
                                    <span className="min-w-0">
                                      <span className="flex items-center gap-2">
                                        <span className="truncate text-sm font-bold text-ink">
                                          {group.title}
                                        </span>
                                        {!hasFullPhraseAccess && unlocked && (
                                          <span className="shrink-0 rounded-full bg-brand-light border border-brand/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-dark">
                                            5 Free
                                          </span>
                                        )}
                                      </span>
                                      <span
                                        lang="bo"
                                        className="block truncate font-tibetan text-sm leading-[1.85] text-ink-light"
                                      >
                                        {group.titleTibetan}
                                      </span>
                                    </span>

                                    <span
                                      className={`shrink-0 items-center gap-2 text-xs text-ink-muted ${
                                        active && !rec?.mastered && unlocked
                                          ? "hidden md:flex"
                                          : "flex"
                                      }`}
                                    >
                                      {missed > 0 && (
                                        <span className="hidden sm:inline font-semibold text-brand-dark">
                                          {missed} to review
                                        </span>
                                      )}
                                      <span
                                        className={`tabular-nums font-medium ${
                                          active ? "hidden md:inline" : ""
                                        }`}
                                      >
                                        {group.phrases.length}
                                      </span>
                                      {rec?.mastered ? (
                                        <Award
                                          aria-label="Mastered"
                                          size={15}
                                          className="text-brand-dark"
                                        />
                                      ) : !unlocked ? (
                                        <Lock
                                          aria-label="Premium topic"
                                          size={14}
                                          className="text-ink-muted/70"
                                        />
                                      ) : (
                                        <span className="hidden md:inline-block w-[15px]" />
                                      )}
                                    </span>
                                  </button>

                                  {/* Direct open button on mobile for the active row */}
                                  {active && (
                                    <Link
                                      href={`/dashboard/phrases/${group.id}`}
                                      tabIndex={open ? 0 : -1}
                                      className="md:hidden mr-2.5 shrink-0 inline-flex min-h-11 items-center gap-1 rounded-full bg-ink px-3.5 text-xs font-bold text-white"
                                    >
                                      Open <ArrowRight size={12} />
                                    </Link>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>

                    {!open && holdsSelection && selected && (
                      <p className="border-t border-border-subtle/70 bg-paper/50 px-4 py-2 text-xs text-ink-muted">
                        Showing{" "}
                        <strong className="font-bold text-ink">
                          {selected.title}
                        </strong>{" "}
                        from this level
                      </p>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right: Sticky Selected Topic Preview + All-Topic Practice */}
            <div className="md:sticky md:top-6 md:self-start space-y-5">
              {selected && (
                <div className="rounded-3xl border border-border-subtle border-t-[3px] border-t-brand bg-surface p-6 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="rounded-full bg-paper border border-border-subtle px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-light">
                      {selected.level}
                    </span>
                    {selectedProgress?.mastered && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        <Award size={12} /> Mastered
                      </span>
                    )}
                    {!hasFullPhraseAccess && !selectedUnlocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-paper border border-border-subtle px-2.5 py-0.5 text-[10px] font-bold text-ink-muted">
                        <Lock size={11} /> Premium · Coming Soon
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif font-normal text-2xl leading-tight text-ink">
                    {selected.title}
                  </h3>
                  <div
                    lang="bo"
                    className="mt-1 font-tibetan text-xl leading-[1.9] text-brand-dark/90"
                  >
                    {selected.titleTibetan}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ink-light">
                    {selected.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span>{selected.phrases.length} phrases</span>
                    <span>
                      Best score:{" "}
                      <strong className="text-ink">
                        {selectedProgress?.attempts
                          ? `${Math.round(selectedProgress.bestScore * 100)}%`
                          : "Not tested"}
                      </strong>
                    </span>
                    {(selectedProgress?.missedPhraseIds.length ?? 0) > 0 && (
                      <span className="font-semibold text-brand-dark">
                        {selectedProgress?.missedPhraseIds.length} to review
                      </span>
                    )}
                  </div>

                  <div className="mt-5">
                    <Link
                      href={`/dashboard/phrases/${selected.id}`}
                      className={`inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 text-xs sm:text-sm font-bold shadow-xs transition-colors ${
                        selectedUnlocked
                          ? "bg-brand hover:bg-brand-dark text-ink"
                          : "bg-paper border border-border-subtle hover:border-ink text-ink"
                      }`}
                    >
                      {selectedUnlocked ? (
                        <>
                          {hasFullPhraseAccess
                            ? "Open topic"
                            : "Try 5 free phrases"}{" "}
                          <ArrowRight size={15} />
                        </>
                      ) : (
                        <>
                          <Lock size={14} /> Preview topic details{" "}
                          <ArrowRight size={14} />
                        </>
                      )}
                    </Link>
                  </div>
                </div>
              )}

              {/* All-Topic Practice & Mastery Card */}
              <div className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-2xs">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink">
                    All-topic practice
                  </span>
                  <span className="text-xs text-ink-muted">
                    All {PHRASE_GROUPS.length} topics · {PHRASE_COUNT} phrases
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-ink-light leading-relaxed mb-4">
                  Mix phrases across Beginner 2 and Pre-Intermediate or take the
                  full 148-phrase mastery check in saved 20-question batches.
                </p>

                <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
                  <Link
                    href="/dashboard/phrases/practice"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink hover:bg-ink-light px-5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors"
                  >
                    <ListChecks size={15} />
                    <span>Practice all</span>
                    {!canUseAllTopicModes && (
                      <Lock size={13} className="text-brand" />
                    )}
                  </Link>

                  <Link
                    href="/dashboard/phrases/mastery"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-border-strong bg-paper hover:border-ink px-5 text-xs sm:text-sm font-bold text-ink transition-colors"
                  >
                    <Award size={15} className="text-brand-dark" />
                    <span>Mastery check</span>
                    {!canUseAllTopicModes && (
                      <Lock size={13} className="text-ink-muted" />
                    )}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

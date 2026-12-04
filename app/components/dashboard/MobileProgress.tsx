// app/components/dashboard/MobileProgress.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Trophy,
  CheckCircle2,
  Lock,
  ChevronDown,
  Award,
  Copy,
  Check,
  ChevronsUpDown,
  ChevronRight,
  Target,
  BarChart2,
  Clock,
  Printer,
} from "lucide-react";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { useDevBypass } from "@/hooks/useDevBypass";
import {
  CertificateRecord,
  LearnedWordRecord,
  CourseProgressSummary,
  buildCourseSummaries,
  formatCourseSummaryText,
} from "@/app/lib/progressSummary";

interface MobileProgressProps {
  profile: any;
  modules: any[];
  certificates?: CertificateRecord[];
  learnedWords?: LearnedWordRecord[];
}

const UPCOMING_CERTIFICATES = [
  {
    slug: "beginner_2",
    title: "Beginner 2: Everyday Tibetan",
    tibetan: "ཉིན་རེའི་བོད་སྐད།",
    description:
      "Earned upon completing all Beginner 2 practical units and its Capstone Assessment.",
    status: "In Progress",
  },
  {
    slug: "intermediate",
    title: "Intermediate Tibetan",
    tibetan: "བར་རིམ་བོད་སྐད།",
    description:
      "Earned upon completing Pre-Intermediate and Intermediate grammar, register, and reading.",
    status: "Upcoming",
  },
  {
    slug: "advanced",
    title: "Advanced Scholar",
    tibetan: "མཐོ་རིམ་བོད་སྐད།",
    description:
      "Earned upon completing Classical grammar, literary register, and canonical reading.",
    status: "Upcoming",
  },
];

function formatUKDate(iso?: string): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function MobileProgress({
  profile,
  modules,
  certificates = [],
  learnedWords = [],
}: MobileProgressProps) {
  const { isDevUnlocked } = useDevBypass();
  const [activeTab, setActiveTab] = useState<"results" | "certificates">("results");
  const [copiedCourseId, setCopiedCourseId] = useState<string | null>(null);
  const [isCapacitor, setIsCapacitor] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean; isNative?: boolean } }).Capacitor;
      if (cap?.isNativePlatform?.() || cap?.isNative) {
        setIsCapacitor(true);
      }
    }
  }, []);

  const wordsKnown = Number(profile?.words_known) || learnedWords.length || 0;

  const summary = useMemo(
    () =>
      buildCourseSummaries({
        modules,
        isDevUnlocked,
        certificates,
        learnedWords,
        fallbackWordsKnown: wordsKnown,
      }),
    [modules, isDevUnlocked, certificates, learnedWords, wordsKnown]
  );

  // Auto-expand units with recorded quiz results so students see their full scores right away
  const defaultExpandedIds = useMemo(() => {
    const ids = new Set<number>();
    for (const course of summary.courses) {
      for (const unit of course.units) {
        if (!unit.isLocked && unit.quizzes.length > 0) {
          ids.add(unit.moduleId);
        }
      }
    }
    return ids;
  }, [summary]);

  const [expandedIds, setExpandedIds] = useState<Set<number>>(
    () => new Set(defaultExpandedIds)
  );
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    if (!hasInteracted) {
      setExpandedIds(new Set(defaultExpandedIds));
    }
  }, [defaultExpandedIds, hasInteracted]);

  const toggleUnit = (moduleId: number) => {
    setHasInteracted(true);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  };

  const toggleCourseAll = (course: CourseProgressSummary) => {
    setHasInteracted(true);
    const unlockedIds = course.units
      .filter((u) => !u.isLocked)
      .map((u) => u.moduleId);
    if (unlockedIds.length === 0) return;

    const allOpen = unlockedIds.every((id) => expandedIds.has(id));
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (allOpen) {
        unlockedIds.forEach((id) => next.delete(id));
      } else {
        unlockedIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const handleCopySummary = async (course: CourseProgressSummary) => {
    const text = formatCourseSummaryText(course);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCourseId(course.courseId);
      setTimeout(() => setCopiedCourseId(null), 2200);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopiedCourseId(course.courseId);
        setTimeout(() => setCopiedCourseId(null), 2200);
      } catch {}
    }
  };

  const b1Course = summary.courses.find((c) => c.courseId === "beginner1");
  const b1Cert =
    certificates.find((c) => c.course_slug === "beginner_1") ||
    b1Course?.certificate ||
    null;
  const hasEarnedB1 =
    Boolean(b1Cert) ||
    Boolean(
      b1Course && b1Course.totalUnits >= 7 && b1Course.completedUnits >= 7
    );
  const earnedCount = hasEarnedB1 ? Math.max(certificates.length, 1) : 0;

  return (
    <div className="px-5 pt-12 pb-28 animate-in fade-in">
      <div className="mb-6">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-tibetan text-2xl text-brand-dark leading-normal pb-0.5">
              ཡར་རྒྱས་དང་གྲུབ་འབྲས།
            </div>
            <h1 className="font-serif text-[32px] text-ink leading-tight mb-1.5">
              Progress
            </h1>
          </div>
          {!isCapacitor && (
            <button
              type="button"
              onClick={() => window.print()}
              className="print:hidden mt-1 inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-full bg-surface border border-border-subtle text-xs font-bold text-ink active:scale-95 transition-transform shrink-0 shadow-2xs"
            >
              <Printer size={14} />
              <span>Print / Save PDF</span>
            </button>
          )}
        </div>
        <p className="text-sm text-ink-light leading-relaxed">
          Your unit completion, detailed quiz scores, and official certificates.
        </p>
      </div>

      {/* Top 2 KPI Cards Side-by-Side (No Time Spent) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4">
        <div className="bg-surface border border-border-subtle rounded-2xl px-3.5 sm:px-5 py-4 shadow-2xs">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted whitespace-nowrap">
              Words Known
            </span>
            <span className="text-brand-dark shrink-0">
              <BookOpen size={16} />
            </span>
          </div>
          <div className="font-serif text-3xl text-ink tabular-nums leading-tight">
            {wordsKnown}
          </div>
          <div className="text-xs text-ink-light mt-1">Unique vocab</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-2xl px-3.5 sm:px-5 py-4 shadow-2xs">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted whitespace-nowrap">
              Completed
            </span>
            <span className="text-brand-dark shrink-0">
              <Trophy size={16} />
            </span>
          </div>
          <div className="font-serif text-3xl text-ink tabular-nums leading-tight">
            {`${summary.completedModulesCount}/${summary.totalModulesCount}`}
          </div>
          <div className="text-xs text-ink-light mt-1">Units finished</div>
        </div>
      </div>

      {/* Overall Quiz Accuracy Pill */}
      {summary.totalQuizzesTaken > 0 && summary.overallQuizPercent !== null && (
        <div className="bg-surface border border-border-subtle rounded-2xl px-4 py-3.5 mb-6 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center shrink-0">
              <Target size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                All Quizzes Combined
              </div>
              <div className="text-xs text-ink-light truncate">
                {summary.overallQuizScore} / {summary.overallQuizPossible} across{" "}
                {summary.totalQuizzesTaken}{" "}
                {summary.totalQuizzesTaken === 1 ? "quiz" : "quizzes"}
              </div>
            </div>
          </div>
          <div className="font-serif text-2xl text-emerald-700 tabular-nums shrink-0">
            {summary.overallQuizPercent.toFixed(1)}%
          </div>
        </div>
      )}

      {/* Unified Mobile Pill Switcher: Course Results | Certificates */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-surface border border-border-subtle mb-7 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab("results")}
          className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-xs font-bold transition-all ${
            activeTab === "results"
              ? "bg-ink text-white shadow-2xs"
              : "text-ink-light"
          }`}
        >
          <BarChart2 size={14} />
          Results
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("certificates")}
          className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-xs font-bold transition-all ${
            activeTab === "certificates"
              ? "bg-ink text-white shadow-2xs"
              : "text-ink-light"
          }`}
        >
          <Award size={14} />
          Certificates
          {earnedCount > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold leading-none ${
                activeTab === "certificates"
                  ? "bg-brand text-ink"
                  : "bg-brand-light text-brand-dark"
              }`}
            >
              {earnedCount}
            </span>
          )}
        </button>
      </div>

      {/* ================================================================
          TAB 1: COURSE RESULTS & EVERY QUIZ IN EVERY UNIT
      ================================================================ */}
      {activeTab === "results" && (
        <div className="space-y-9">
          {summary.courses.map((course) => {
            const unlockedUnits = course.units.filter((u) => !u.isLocked);
            const allExpanded =
              unlockedUnits.length > 0 &&
              unlockedUnits.every((u) => expandedIds.has(u.moduleId));
            const shortCourse =
              course.courseId === "beginner1" ? "Beginner 1" : "Beginner 2";

            return (
              <section key={course.courseId} className="space-y-3.5">
                {/* Course Summary Card */}
                <div className="bg-surface border border-border-subtle rounded-3xl p-5 shadow-2xs space-y-4">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-0.5">
                      {course.completedUnits} / {course.totalUnits} units ·{" "}
                      {course.courseCompletionPercent}%
                    </div>
                    <h2 className="font-serif text-2xl text-ink leading-snug">
                      {course.courseTitle}
                    </h2>
                  </div>

                  {/* Course Totals Grid */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-paper/80 border border-border-subtle rounded-2xl p-3">
                      <div className="text-[9px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                        {shortCourse} Quizzes
                      </div>
                      {course.totalQuizPossible > 0 &&
                      course.overallQuizPercent !== null ? (
                        <>
                          <div className="font-serif text-lg text-ink tabular-nums leading-tight">
                            {course.totalQuizScore} / {course.totalQuizPossible}
                          </div>
                          <div className="text-[11px] font-bold text-emerald-700 tabular-nums">
                            {course.overallQuizPercent.toFixed(1)}% overall
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-ink-muted">None yet</div>
                      )}
                    </div>

                    <div className="bg-paper/80 border border-border-subtle rounded-2xl p-3">
                      <div className="text-[9px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                        Vocab Mastered
                      </div>
                      <div className="font-serif text-lg text-ink tabular-nums leading-tight">
                        {course.vocabMastered}
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {course.vocabMastered === 1 ? "word" : "words"}
                      </div>
                    </div>
                  </div>

                  {/* Official Certificate Row (when earned) */}
                  {course.certificate?.certificate_code && (
                    <Link
                      href="/dashboard/certificate"
                      className="bg-brand-light/75 border border-brand/45 rounded-2xl px-3.5 py-3 flex items-center justify-between gap-2.5 active:scale-[0.99] transition-transform"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-brand text-ink flex items-center justify-center shrink-0">
                          <Award size={16} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[9px] font-bold uppercase tracking-widest text-brand-dark">
                            Official Certificate
                          </div>
                          <div className="font-mono text-xs font-bold text-ink truncate">
                            {course.certificate.certificate_code}
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-brand-dark shrink-0" />
                    </Link>
                  )}

                  {/* Action Pills: Copy Summary & Expand/Collapse All */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopySummary(course)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-paper border border-border-strong text-xs font-bold text-ink active:scale-95 transition-transform"
                    >
                      {copiedCourseId === course.courseId ? (
                        <>
                          <Check size={13} className="text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} /> Copy Summary
                        </>
                      )}
                    </button>
                    {unlockedUnits.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleCourseAll(course)}
                        className="inline-flex items-center justify-center gap-1 py-2 px-3.5 rounded-full bg-paper border border-border-subtle text-xs font-bold text-ink-light active:scale-95 transition-transform"
                      >
                        <ChevronsUpDown size={13} />
                        {allExpanded ? "Collapse" : "Expand"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Per-Unit Cards */}
                <div className="space-y-3">
                  {course.units.map((unit) => {
                    const isExpanded = expandedIds.has(unit.moduleId);
                    const displayUnitLabel =
                      course.courseId === "beginner2"
                        ? `Unit ${parseInt(unit.unitNumber, 10)}`
                        : `Unit ${unit.unitNumber}`;

                    return (
                      <div
                        key={unit.moduleId}
                        className={`bg-white rounded-[1.5rem] shadow-sm border overflow-hidden transition-all ${
                          unit.isLocked
                            ? "border-transparent bg-surface-muted/60 opacity-60"
                            : "border-border-subtle"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => !unit.isLocked && toggleUnit(unit.moduleId)}
                          disabled={unit.isLocked}
                          className="w-full p-4 sm:p-5 text-left active:bg-surface-muted/50 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-3.5">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-serif border shrink-0 ${
                                  unit.isCompleted
                                    ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                    : "bg-surface-muted border-border-strong text-ink"
                                }`}
                              >
                                {unit.isCompleted ? (
                                  <CheckCircle2 size={20} />
                                ) : (
                                  unit.unitNumber
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[9px] font-bold uppercase tracking-widest text-brand-dark">
                                  {displayUnitLabel}
                                  {unit.quizzes.length > 0 &&
                                    ` · ${unit.quizzes.length} ${
                                      unit.quizzes.length === 1 ? "quiz" : "quizzes"
                                    }`}
                                </div>
                                <h3 className="font-bold text-[15px] text-ink truncate">
                                  {unit.title}
                                </h3>
                              </div>
                            </div>

                            {unit.isLocked ? (
                              <Lock size={16} className="text-ink-muted shrink-0" />
                            ) : (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                                  {unit.completionPercent}%
                                </span>
                                <ChevronDown
                                  size={18}
                                  className={`text-ink-muted transition-transform duration-200 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                />
                              </div>
                            )}
                          </div>

                          <ProgressBar
                            progress={unit.clampedProgress}
                            total={unit.lessonCount}
                            colorClass={
                              unit.isCompleted ? "bg-emerald-500" : "bg-brand"
                            }
                          />
                        </button>

                        {isExpanded && !unit.isLocked && (
                          <div className="px-4 pb-4 pt-1 animate-in fade-in duration-150">
                            <div className="border-t border-border-subtle pt-3.5">
                              {unit.quizzes.length > 0 ? (
                                <div className="space-y-2">
                                  {unit.quizzes.map((q) => (
                                    <div
                                      key={q.title}
                                      className={`flex justify-between items-center gap-2 px-3.5 py-2.5 rounded-2xl border ${
                                        q.isFinalOrCapstone
                                          ? "bg-brand-light/40 border-brand/35"
                                          : "bg-surface-muted/80 border-border-subtle"
                                      }`}
                                    >
                                      <span className="text-xs font-bold text-ink leading-snug">
                                        {q.title}
                                      </span>
                                      <span
                                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums shrink-0 border ${
                                          q.passed
                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                            : "bg-amber-50 text-amber-800 border-amber-200"
                                        }`}
                                      >
                                        {q.score} / {q.total} ({q.percentage}%)
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-xs text-ink-muted italic text-center py-3.5 bg-surface-muted rounded-2xl border border-border-subtle">
                                  No quizzes completed in this unit yet.
                                </div>
                              )}

                              <div className="mt-1 flex justify-end">
                                <Link
                                  href={`/dashboard/lessons/${unit.moduleId}`}
                                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 -mr-3 text-xs font-bold text-brand-dark active:text-ink transition-colors"
                                >
                                  {unit.isCompleted ? "Review unit" : "Continue unit"}{" "}
                                  <ChevronRight size={14} />
                                </Link>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ================================================================
          TAB 2: CERTIFICATES (EARNED + UPCOMING)
      ================================================================ */}
      {activeTab === "certificates" && (
        <div className="space-y-7 animate-in fade-in duration-200">
          <section>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark mb-3 px-1">
              Earned Certificates ({earnedCount})
            </div>

            {hasEarnedB1 ? (
              <div className="bg-surface border-2 border-brand/60 rounded-3xl p-5 shadow-sm space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-brand-light border border-brand/40 text-brand-dark flex items-center justify-center shrink-0">
                    <Award size={24} />
                  </div>
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-bold uppercase tracking-widest text-emerald-700 mb-1.5">
                      <CheckCircle2 size={11} /> Verified · Completed
                    </div>
                    <h2 className="font-serif text-xl text-ink leading-snug">
                      {b1Cert?.course_title || "Beginner 1: Foundations"}
                    </h2>
                    <div className="font-tibetan text-base text-brand-dark leading-normal">
                      བོད་སྐད་སློབ་སྦྱོང་།
                    </div>
                  </div>
                </div>

                <div className="bg-paper/80 border border-border-subtle rounded-2xl p-3.5 space-y-1.5 text-xs text-ink-light">
                  {b1Cert && b1Cert.total > 0 && (
                    <div>
                      Score:{" "}
                      <strong className="text-ink">
                        {b1Cert.score} / {b1Cert.total} ({b1Cert.percentage}%)
                      </strong>
                    </div>
                  )}
                  {b1Cert?.issued_at && (
                    <div>
                      Issued:{" "}
                      <strong className="text-ink">
                        {formatUKDate(b1Cert.issued_at)}
                      </strong>
                    </div>
                  )}
                  {b1Cert?.certificate_code && (
                    <div>
                      Certificate ID:{" "}
                      <span className="font-mono font-bold text-ink">
                        {b1Cert.certificate_code}
                      </span>
                    </div>
                  )}
                </div>

                <Link href="/dashboard/certificate" className="block">
                  <button
                    type="button"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-ink text-white text-xs font-bold shadow-xs active:scale-95 transition-transform"
                  >
                    <Printer size={14} /> View Certificate
                  </button>
                </Link>
              </div>
            ) : (
              <div className="bg-surface border border-border-subtle rounded-3xl p-5 shadow-2xs space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-paper border border-border-subtle text-ink-muted flex items-center justify-center shrink-0">
                    <Award size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-0.5">
                      Next Certificate
                    </div>
                    <h2 className="font-serif text-xl text-ink mb-1">
                      Beginner 1: Foundations
                    </h2>
                    <p className="text-xs text-ink-light leading-relaxed">
                      Complete Units 1–6 and pass Unit 7 (Capstone Assessment) with 80%+ to earn your official certificate.
                    </p>
                  </div>
                </div>

                {b1Course && (
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
                      <span className="text-ink-muted">
                        {b1Course.completedUnits} of {b1Course.totalUnits} units
                      </span>
                      <span className="text-brand-dark tabular-nums">
                        {b1Course.courseCompletionPercent}%
                      </span>
                    </div>
                    <ProgressBar
                      progress={b1Course.completedUnits}
                      total={b1Course.totalUnits}
                      className="h-1.5"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <Link href="/dashboard/lessons?hub=beginner1" className="block">
                    <button
                      type="button"
                      className="w-full py-3 rounded-full bg-brand text-ink text-xs font-bold shadow-xs active:scale-95 transition-transform"
                    >
                      Continue Beginner 1
                    </button>
                  </Link>
                  {isDevUnlocked && (
                    <Link href="/dashboard/certificate" className="block">
                      <button
                        type="button"
                        className="w-full py-2.5 rounded-full bg-paper border border-border-strong text-ink text-[11px] font-bold"
                      >
                        Preview Certificate (Dev)
                      </button>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </section>

          <section>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted mb-3 px-1">
              Upcoming Certificates
            </div>
            <div className="space-y-3">
              {UPCOMING_CERTIFICATES.map((item) => (
                <div
                  key={item.slug}
                  className="bg-surface/90 border border-border-subtle rounded-2xl p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-surface-muted border border-border-subtle text-ink-muted flex items-center justify-center">
                      <Lock size={14} />
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-muted border border-border-subtle text-[9px] font-bold uppercase tracking-widest text-ink-muted">
                      <Clock size={10} /> {item.status}
                    </span>
                  </div>
                  <h3 className="font-serif text-base text-ink leading-snug">
                    {item.title}
                  </h3>
                  <div className="font-tibetan text-xs text-ink-muted leading-normal pb-0.5">
                    {item.tibetan}
                  </div>
                  <p className="text-xs text-ink-light leading-relaxed mt-1">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

// app/components/dashboard/WebProgress.tsx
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
  Printer,
  ArrowRight,
  Target,
  ChevronsUpDown,
  Clock,
  BarChart2,
} from "lucide-react";
import { StatCard } from "@/app/components/ui/StatCard";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { useDevBypass } from "@/hooks/useDevBypass";
import {
  CertificateRecord,
  LearnedWordRecord,
  CourseProgressSummary,
  buildCourseSummaries,
  formatCourseSummaryText,
  formatShortDate,
} from "@/app/lib/progressSummary";

interface WebProgressProps {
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

export function WebProgress({
  profile,
  modules,
  certificates = [],
  learnedWords = [],
}: WebProgressProps) {
  const { isDevUnlocked } = useDevBypass();
  const [activeTab, setActiveTab] = useState<"results" | "certificates">("results");
  const [copiedCourseId, setCopiedCourseId] = useState<string | null>(null);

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

  // Auto-expand every unit that has recorded quiz scores so students immediately see their detailed results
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

  const overallAccuracyValue =
    summary.overallQuizPercent !== null
      ? `${summary.overallQuizPercent.toFixed(1)}%`
      : "—";
  const overallAccuracySubtitle =
    summary.totalQuizzesTaken > 0
      ? `${summary.overallQuizScore} / ${summary.overallQuizPossible} across ${summary.totalQuizzesTaken} ${
          summary.totalQuizzesTaken === 1 ? "quiz" : "quizzes"
        }`
      : "Complete a mastery check";

  return (
    <div className="min-h-full flex flex-col justify-between animate-in fade-in duration-300">
      <div className="w-full max-w-5xl mx-auto pb-12">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-7 mb-7 border-b border-border-subtle">
          <div>
            <div className="font-tibetan text-2xl sm:text-3xl text-brand-dark leading-normal pb-0.5">
              ཡར་རྒྱས་དང་གྲུབ་འབྲས།
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-normal text-ink leading-tight">
              Your Progress
            </h1>
            <p className="text-sm sm:text-base text-ink-light mt-2 max-w-2xl leading-relaxed">
              Review your lesson completion, detailed quiz scores across every unit, and official Loplao certificates.
            </p>
          </div>

          {activeTab === "results" && (
            <button
              type="button"
              onClick={() => window.print()}
              className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-border-strong hover:border-ink text-xs font-bold text-ink transition-colors shadow-2xs cursor-pointer no-print shrink-0"
            >
              <Printer size={14} /> Print / Save PDF
            </button>
          )}
        </div>

        {/* 3 Clean Top KPIs (No unrealistic Time Spent) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            title="Words Known"
            value={wordsKnown}
            icon={<BookOpen size={19} />}
            subtitle="Unique Tibetan vocabulary"
          />
          <StatCard
            title="Units Completed"
            value={`${summary.completedModulesCount} / ${summary.totalModulesCount}`}
            icon={<Trophy size={19} />}
            subtitle="Syllabus units finished"
          />
          <StatCard
            title="Overall Quiz Score"
            value={overallAccuracyValue}
            icon={<Target size={19} />}
            subtitle={overallAccuracySubtitle}
          />
        </div>

        {/* Unified Section Switcher: Course Results | Certificates */}
        <div className="flex flex-wrap items-center gap-2 mb-8 no-print">
          <button
            type="button"
            onClick={() => setActiveTab("results")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "results"
                ? "bg-ink text-white shadow-xs"
                : "bg-surface border border-border-subtle text-ink-light hover:border-ink hover:text-ink"
            }`}
          >
            <BarChart2 size={15} />
            Course Results
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("certificates")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "certificates"
                ? "bg-ink text-white shadow-xs"
                : "bg-surface border border-border-subtle text-ink-light hover:border-ink hover:text-ink"
            }`}
          >
            <Award size={15} />
            Certificates
            {earnedCount > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === "certificates"
                    ? "bg-brand text-ink"
                    : "bg-brand-light text-brand-dark border border-brand/35"
                }`}
              >
                {earnedCount}
              </span>
            )}
          </button>
        </div>

        {/* ================================================================
            TAB 1: COURSE RESULTS & PER-UNIT QUIZ SCORES
        ================================================================ */}
        {activeTab === "results" && (
          <div className="space-y-12">
            {summary.courses.map((course) => {
              const unlockedUnits = course.units.filter((u) => !u.isLocked);
              const allExpanded =
                unlockedUnits.length > 0 &&
                unlockedUnits.every((u) => expandedIds.has(u.moduleId));
              const shortCourse =
                course.courseId === "beginner1" ? "Beginner 1" : "Beginner 2";

              return (
                <section key={course.courseId} className="space-y-5">
                  {/* Course Results Summary Card */}
                  <div className="bg-surface border border-border-subtle rounded-3xl p-6 sm:p-7 shadow-2xs">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 border-b border-border-subtle">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-dark">
                            Course Results Summary
                          </span>
                          <span className="text-border-strong">·</span>
                          <span className="text-[11px] font-bold text-ink-muted">
                            {course.completedUnits} of {course.totalUnits} units completed ({course.courseCompletionPercent}%)
                          </span>
                        </div>
                        <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink leading-snug">
                          {course.courseTitle}
                        </h2>
                        <div className="font-tibetan text-lg text-ink-light leading-normal">
                          {course.tibetanTitle}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopySummary(course)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-paper border border-border-strong hover:border-ink text-xs font-bold text-ink transition-colors cursor-pointer"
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
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-paper border border-border-subtle hover:border-ink text-xs font-bold text-ink-light hover:text-ink transition-colors cursor-pointer"
                          >
                            <ChevronsUpDown size={13} />
                            {allExpanded ? "Collapse All" : "Expand All"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Course Totals Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
                      <div className="bg-paper/70 border border-border-subtle rounded-2xl px-4 py-3.5">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                          Overall {shortCourse} Quizzes
                        </div>
                        {course.totalQuizPossible > 0 &&
                        course.overallQuizPercent !== null ? (
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-serif text-2xl text-ink tabular-nums">
                              {course.totalQuizScore} / {course.totalQuizPossible}
                            </span>
                            <span className="text-sm font-bold text-emerald-700 tabular-nums">
                              ({course.overallQuizPercent.toFixed(1)}%)
                            </span>
                          </div>
                        ) : (
                          <div className="text-sm font-medium text-ink-muted">
                            No quizzes completed yet
                          </div>
                        )}
                      </div>

                      <div className="bg-paper/70 border border-border-subtle rounded-2xl px-4 py-3.5">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                          {shortCourse} Vocabulary Mastered
                        </div>
                        <div className="font-serif text-2xl text-ink tabular-nums">
                          {course.vocabMastered}{" "}
                          <span className="text-sm font-sans font-semibold text-ink-light">
                            {course.vocabMastered === 1 ? "word" : "words"}
                          </span>
                        </div>
                      </div>

                      <div className="bg-paper/70 border border-border-subtle rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                            Official Certificate
                          </div>
                          {course.certificate?.certificate_code ? (
                            <div className="font-mono text-xs sm:text-sm font-bold text-ink truncate">
                              {course.certificate.certificate_code}
                            </div>
                          ) : (
                            <div className="text-xs font-medium text-ink-muted">
                              {course.courseId === "beginner1"
                                ? "Complete Units 1–7 to earn"
                                : "Coming with course capstone"}
                            </div>
                          )}
                        </div>
                        {course.certificate?.certificate_code && (
                          <Link
                            href="/dashboard/certificate"
                            className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand text-ink hover:bg-brand-dark text-[11px] font-bold transition-colors no-print"
                          >
                            <Award size={13} /> View
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Per-Unit Detailed Breakdown */}
                  <div className="space-y-3.5">
                    {course.units.map((unit) => {
                      const isExpanded = expandedIds.has(unit.moduleId);
                      const displayUnitLabel =
                        course.courseId === "beginner2"
                          ? `Unit ${parseInt(unit.unitNumber, 10)}`
                          : `Unit ${unit.unitNumber}`;

                      return (
                        <div
                          key={unit.moduleId}
                          className={`bg-surface rounded-[1.5rem] shadow-2xs border overflow-hidden transition-all ${
                            unit.isLocked
                              ? "border-border-subtle/60 bg-surface-muted/45 opacity-65"
                              : "border-border-subtle"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => !unit.isLocked && toggleUnit(unit.moduleId)}
                            disabled={unit.isLocked}
                            className="w-full px-5 sm:px-6 py-5 text-left hover:bg-surface-muted/25 transition-colors cursor-pointer disabled:cursor-default"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div
                                  className={`w-11 h-11 rounded-full flex items-center justify-center font-serif text-base border shrink-0 ${
                                    unit.isCompleted
                                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                      : "bg-white border-border-strong text-ink"
                                  }`}
                                >
                                  {unit.isCompleted ? (
                                    <CheckCircle2 size={22} />
                                  ) : (
                                    unit.unitNumber
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-brand-dark">
                                      {displayUnitLabel}
                                    </span>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                                      · {unit.clampedProgress} of {unit.lessonCount} steps
                                    </span>
                                  </div>
                                  <h3 className="font-bold text-base sm:text-lg text-ink truncate">
                                    {unit.title}
                                  </h3>
                                </div>
                              </div>

                              {unit.isLocked ? (
                                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted shrink-0">
                                  <Lock size={15} /> Locked
                                </div>
                              ) : (
                                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                                  {unit.quizzes.length > 0 &&
                                    unit.quizAveragePercent !== null && (
                                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-light/75 border border-brand/35 text-[11px] font-bold text-ink tabular-nums">
                                        <span>
                                          {unit.quizzes.length}{" "}
                                          {unit.quizzes.length === 1 ? "quiz" : "quizzes"}
                                        </span>
                                        <span className="text-brand-dark">·</span>
                                        <span>
                                          {unit.quizScoreSum}/{unit.quizTotalSum} (
                                          {unit.quizAveragePercent.toFixed(0)}%)
                                        </span>
                                      </span>
                                    )}
                                  <span className="text-sm font-bold text-ink-muted tabular-nums w-11 text-right">
                                    {unit.completionPercent}%
                                  </span>
                                  <ChevronDown
                                    size={19}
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
                            <div className="px-5 sm:px-6 pb-5 pt-1 animate-in fade-in duration-150">
                              <div className="border-t border-border-subtle pt-4">
                                {unit.quizzes.length > 0 ? (
                                  <div className="divide-y divide-border-subtle/70 rounded-2xl border border-border-subtle bg-paper/45 overflow-hidden">
                                    {unit.quizzes.map((q) => (
                                      <div
                                        key={q.title}
                                        className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
                                          q.isFinalOrCapstone ? "bg-brand-light/30" : ""
                                        }`}
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                          <span
                                            className={`w-2 h-2 rounded-full shrink-0 ${
                                              q.passed ? "bg-emerald-500" : "bg-amber-500"
                                            }`}
                                          />
                                          <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <span
                                                className={`text-sm ${
                                                  q.isFinalOrCapstone
                                                    ? "font-bold text-ink"
                                                    : "font-semibold text-ink"
                                                }`}
                                              >
                                                {q.title}
                                              </span>
                                              {q.isFinalOrCapstone && (
                                                <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-brand/20 text-brand-dark border border-brand/35">
                                                  Assessment
                                                </span>
                                              )}
                                            </div>
                                            {q.updatedAt && (
                                              <div className="text-[11px] text-ink-muted mt-0.5">
                                                Best recorded {formatShortDate(q.updatedAt)}
                                              </div>
                                            )}
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                          <span
                                            className={`text-xs font-bold px-3 py-1.5 rounded-full tabular-nums border ${
                                              q.passed
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : "bg-amber-50 text-amber-800 border-amber-200"
                                            }`}
                                          >
                                            {q.score} / {q.total} ({q.percentage}%)
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="text-sm text-ink-muted italic text-center py-5 bg-paper/50 rounded-2xl border border-border-subtle">
                                    No quizzes completed in this unit yet.
                                  </div>
                                )}

                                <div className="mt-3 flex justify-end no-print">
                                  <Link
                                    href={`/dashboard/lessons/${unit.moduleId}`}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-light hover:text-brand-dark transition-colors"
                                  >
                                    {unit.isCompleted ? "Review unit" : "Continue unit"}{" "}
                                    <ArrowRight size={13} />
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
          <div className="space-y-10 animate-in fade-in duration-200">
            <section>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-dark mb-4">
                Earned Certificates ({earnedCount})
              </div>

              {hasEarnedB1 ? (
                <div className="bg-surface border-2 border-brand/60 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
                  <img
                    src="/motif_mandala_gold.png"
                    alt=""
                    aria-hidden="true"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="pointer-events-none select-none absolute -right-12 -top-12 w-48 h-48 object-contain opacity-[0.07]"
                  />

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-brand-light border border-brand/40 text-brand-dark flex items-center justify-center shrink-0 shadow-xs">
                        <Award size={28} />
                      </div>
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
                          <CheckCircle2 size={12} /> Verified · Completed
                        </div>
                        <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink leading-snug">
                          {b1Cert?.course_title || "Beginner 1: Foundations"}
                        </h2>
                        <div className="font-tibetan text-lg text-brand-dark leading-normal pb-1">
                          བོད་སྐད་སློབ་སྦྱོང་།
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-ink-light">
                          {b1Cert && b1Cert.total > 0 && (
                            <span>
                              Score:{" "}
                              <strong className="text-ink">
                                {b1Cert.score} / {b1Cert.total} ({b1Cert.percentage}%)
                              </strong>
                            </span>
                          )}
                          {b1Cert?.issued_at && (
                            <span>
                              Issued:{" "}
                              <strong className="text-ink">
                                {formatUKDate(b1Cert.issued_at)}
                              </strong>
                            </span>
                          )}
                          {b1Cert?.certificate_code && (
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-paper border border-border-subtle text-ink-muted">
                              {b1Cert.certificate_code}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <Link href="/dashboard/certificate">
                        <button
                          type="button"
                          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-ink hover:bg-ink-light text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                        >
                          <Printer size={15} /> View &amp; Save PDF
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-paper border border-border-subtle text-ink-muted flex items-center justify-center shrink-0">
                        <Award size={22} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-1">
                          Next Available Certificate
                        </div>
                        <h2 className="font-serif font-normal text-xl sm:text-2xl text-ink mb-1">
                          Beginner 1: Foundations
                        </h2>
                        <p className="text-xs sm:text-sm text-ink-light leading-relaxed mb-3">
                          Complete all 6 foundational units and pass Unit 7 (Capstone Assessment) with 80% or higher to earn your official certificate.
                        </p>
                        {b1Course && (
                          <div className="max-w-xs">
                            <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                              <span className="text-ink-muted">
                                {b1Course.completedUnits} of {b1Course.totalUnits} units completed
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
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <Link href="/dashboard/lessons?hub=beginner1">
                        <button
                          type="button"
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-brand hover:bg-brand-dark text-ink text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                        >
                          Continue Beginner 1 <ArrowRight size={15} />
                        </button>
                      </Link>
                      {isDevUnlocked && (
                        <Link href="/dashboard/certificate">
                          <button
                            type="button"
                            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-paper border border-border-strong hover:border-ink text-ink text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Preview Certificate (Dev)
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted mb-4">
                Upcoming Course Certificates
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {UPCOMING_CERTIFICATES.map((item) => (
                  <div
                    key={item.slug}
                    className="bg-surface/80 border border-border-subtle rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-surface-muted border border-border-subtle text-ink-muted flex items-center justify-center">
                          <Lock size={15} />
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-muted border border-border-subtle text-[9px] font-bold uppercase tracking-widest text-ink-muted">
                          <Clock size={10} /> {item.status}
                        </span>
                      </div>
                      <h3 className="font-serif font-normal text-lg text-ink leading-snug">
                        {item.title}
                      </h3>
                      <div className="font-tibetan text-sm text-ink-muted leading-normal pb-1">
                        {item.tibetan}
                      </div>
                      <p className="text-xs text-ink-light leading-relaxed mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Full-Bleed Loplao SiteFooter */}
      <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14 no-print">
        <SiteFooter />
      </div>
    </div>
  );
}

// app/lib/progressSummary.ts

import {
  getDisplayUnitNumber,
  isBeginner1Module,
  isBeginner2Module,
} from "@/app/data/syllabus";

export interface QuizResultEntry {
  title: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  isFinalOrCapstone: boolean;
  updatedAt?: string;
}

export interface UnitProgressSummary {
  moduleId: number;
  unitNumber: string;
  title: string;
  courseId: "beginner1" | "beginner2";
  status: string;
  isLocked: boolean;
  isCompleted: boolean;
  clampedProgress: number;
  lessonCount: number;
  completionPercent: number;
  quizzes: QuizResultEntry[];
  quizScoreSum: number;
  quizTotalSum: number;
  quizAveragePercent: number | null;
  passedQuizCount: number;
}

export interface CertificateRecord {
  id?: number;
  certificate_code: string;
  course_slug: string;
  course_title: string;
  recipient_name: string;
  score: number;
  total: number;
  percentage: number;
  issued_at: string;
}

export interface LearnedWordRecord {
  word_key?: string;
  tibetan?: string;
  module_id?: number;
}

export interface CourseProgressSummary {
  courseId: "beginner1" | "beginner2";
  courseTitle: string;
  tibetanTitle: string;
  units: UnitProgressSummary[];
  completedUnits: number;
  totalUnits: number;
  courseCompletionPercent: number;
  totalQuizScore: number;
  totalQuizPossible: number;
  overallQuizPercent: number | null;
  totalQuizzesTaken: number;
  totalQuizzesPassed: number;
  vocabMastered: number;
  certificate: CertificateRecord | null;
}

// Expected number of quizzes per unit (Mastery Checks / Drills + Final Test / Capstone).
// Used so partial unit progress only counts PASSED quizzes (>= 80%), never clicked-through sections.
export const EXPECTED_QUIZZES_PER_MODULE: Record<number, number> = {
  1: 3,
  2: 4,
  3: 5,
  4: 6,
  5: 7,
  6: 5,
  7: 1,
  8: 11,
  9: 12,
};

/**
 * Single source of truth for a single unit's progress percentage (Desktop & Mobile).
 * Strictly quiz-based: clicking through sections without passing quizzes gives 0%.
 * - Passing the unit's Final Test / Capstone (status === "completed") = 100%.
 * - Passing intermediate Mastery Check quizzes (>= 80%) gives proportional credit up to 90% until the Final Test is passed.
 */
export function computeUnitQuizPercent(mod: any): number {
  if (!mod) return 0;
  const quizzes = parseMasteryScores(mod.mastery_scores);
  const passedFinal = quizzes.some((q) => q.isFinalOrCapstone && q.passed);
  if (mod.status === "completed" || passedFinal) {
    return 100;
  }
  const passedCount = quizzes.filter((q) => q.passed).length;
  if (passedCount <= 0) {
    return 0;
  }
  const modId = Number(mod.module_id ?? mod.moduleId ?? 0);
  const expected = Math.max(
    EXPECTED_QUIZZES_PER_MODULE[modId] || 1,
    quizzes.length
  );
  return Math.min(90, Math.round((passedCount / expected) * 100));
}

/**
 * Single source of truth for a course's overall progress percentage (Desktop & Mobile).
 * Averages quiz-only unit completion across all units in the course (using totalUnitsDenominator if upcoming units exist).
 */
export function computeCourseQuizPercent(
  mods: any[],
  totalUnitsDenominator?: number
): number {
  const safeMods = Array.isArray(mods) ? mods : [];
  const denom = Math.max(totalUnitsDenominator || safeMods.length, 1);
  if (safeMods.length === 0) return 0;
  const sum = safeMods.reduce((acc, m) => acc + computeUnitQuizPercent(m), 0);
  return Math.min(100, Math.round(sum / denom));
}

function isFinalOrCapstoneTitle(title: string): boolean {
  const lower = title.trim().toLowerCase();
  return (
    lower.includes("final test") ||
    lower.includes("capstone") ||
    lower.includes("final assessment")
  );
}

export function parseMasteryScores(raw: unknown): QuizResultEntry[] {
  let obj: Record<string, any> = {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") obj = parsed;
    } catch {
      obj = {};
    }
  } else if (raw && typeof raw === "object") {
    obj = raw as Record<string, any>;
  }

  const entries: QuizResultEntry[] = [];
  for (const [title, qData] of Object.entries(obj)) {
    const cleanTitle = (title || "").trim();
    if (!cleanTitle) continue;

    let score = 0;
    let total = 10;
    let updatedAt: string | undefined;

    if (typeof qData === "object" && qData !== null) {
      score = Number(qData.score ?? 0);
      total = Number(qData.total ?? 10);
      if (typeof qData.updated_at === "string" && qData.updated_at.trim()) {
        updatedAt = qData.updated_at.trim();
      }
    } else if (typeof qData === "number") {
      score = qData;
    } else {
      const n = Number(qData);
      if (!isNaN(n)) score = n;
    }

    if (!isFinite(score) || score < 0) score = 0;
    if (!isFinite(total) || total <= 0) total = 10;
    const clampedScore = Math.min(score, total);
    const percentage = Math.round((clampedScore / total) * 100);

    entries.push({
      title: cleanTitle,
      score: clampedScore,
      total,
      percentage,
      passed: total > 0 ? clampedScore / total >= 0.8 : false,
      isFinalOrCapstone: isFinalOrCapstoneTitle(cleanTitle),
      updatedAt,
    });
  }

  // Sort: Mastery Checks alphabetically first, Final Test / Capstone Assessment at the end
  entries.sort((a, b) => {
    if (a.isFinalOrCapstone !== b.isFinalOrCapstone) {
      return a.isFinalOrCapstone ? 1 : -1;
    }
    return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" });
  });

  return entries;
}

export function buildCourseSummaries(params: {
  modules: any[];
  isDevUnlocked: boolean;
  certificates?: CertificateRecord[];
  learnedWords?: LearnedWordRecord[];
  fallbackWordsKnown?: number;
}): {
  courses: CourseProgressSummary[];
  overallQuizScore: number;
  overallQuizPossible: number;
  overallQuizPercent: number | null;
  totalQuizzesTaken: number;
  totalQuizzesPassed: number;
  completedModulesCount: number;
  totalModulesCount: number;
} {
  const {
    modules,
    isDevUnlocked,
    certificates = [],
    learnedWords = [],
    fallbackWordsKnown = 0,
  } = params;

  const sortedMods = [...(modules || [])].sort(
    (a, b) => Number(a.module_id) - Number(b.module_id)
  );

  const unitSummaries: UnitProgressSummary[] = sortedMods.map((mod) => {
    const moduleId = Number(mod.module_id);
    const courseId: "beginner1" | "beginner2" = isBeginner2Module(moduleId)
      ? "beginner2"
      : "beginner1";
    const isLocked = mod.status === "locked" && !isDevUnlocked;
    const isCompleted = mod.status === "completed";
    const lessonCount = Math.max(1, Number(mod.lesson_count) || 1);
    const clampedProgress = isCompleted
      ? lessonCount
      : Math.min(Math.max(0, Number(mod.progress) || 0), lessonCount);
    const completionPercent = computeUnitQuizPercent(mod);

    const quizzes = parseMasteryScores(mod.mastery_scores);
    const quizScoreSum = quizzes.reduce((acc, q) => acc + q.score, 0);
    const quizTotalSum = quizzes.reduce((acc, q) => acc + q.total, 0);
    const passedQuizCount = quizzes.filter((q) => q.passed).length;
    const quizAveragePercent =
      quizTotalSum > 0
        ? Number(((quizScoreSum / quizTotalSum) * 100).toFixed(1))
        : null;

    return {
      moduleId,
      unitNumber: getDisplayUnitNumber(moduleId),
      title: mod.title || `Unit ${getDisplayUnitNumber(moduleId)}`,
      courseId,
      status: mod.status || "locked",
      isLocked,
      isCompleted,
      clampedProgress,
      lessonCount,
      completionPercent,
      quizzes,
      quizScoreSum,
      quizTotalSum,
      quizAveragePercent,
      passedQuizCount,
    };
  });

  const b1WordsCount =
    learnedWords.length > 0
      ? learnedWords.filter((w) => isBeginner1Module(Number(w.module_id))).length
      : fallbackWordsKnown;

  const b2WordsCount =
    learnedWords.length > 0
      ? learnedWords.filter((w) => isBeginner2Module(Number(w.module_id))).length
      : 0;

  const b1Cert =
    certificates.find((c) => c.course_slug === "beginner_1") || null;
  const b2Cert =
    certificates.find((c) => c.course_slug === "beginner_2") || null;

  const buildCourse = (
    courseId: "beginner1" | "beginner2",
    courseTitle: string,
    tibetanTitle: string,
    vocabMastered: number,
    certificate: CertificateRecord | null
  ): CourseProgressSummary => {
    const units = unitSummaries.filter((u) => u.courseId === courseId);
    const completedUnits = units.filter((u) => u.isCompleted).length;
    const totalUnits = units.length;

    const courseCompletionPercent =
      totalUnits > 0
        ? Math.min(
            100,
            Math.round(
              units.reduce((acc, u) => acc + u.completionPercent, 0) / totalUnits
            )
          )
        : 0;

    const totalQuizScore = units.reduce((acc, u) => acc + u.quizScoreSum, 0);
    const totalQuizPossible = units.reduce((acc, u) => acc + u.quizTotalSum, 0);
    const totalQuizzesTaken = units.reduce((acc, u) => acc + u.quizzes.length, 0);
    const totalQuizzesPassed = units.reduce((acc, u) => acc + u.passedQuizCount, 0);
    const overallQuizPercent =
      totalQuizPossible > 0
        ? Number(((totalQuizScore / totalQuizPossible) * 100).toFixed(1))
        : null;

    return {
      courseId,
      courseTitle,
      tibetanTitle,
      units,
      completedUnits,
      totalUnits,
      courseCompletionPercent,
      totalQuizScore,
      totalQuizPossible,
      overallQuizPercent,
      totalQuizzesTaken,
      totalQuizzesPassed,
      vocabMastered,
      certificate,
    };
  };

  const courses: CourseProgressSummary[] = [
    buildCourse(
      "beginner1",
      "Beginner 1: Foundations",
      "སྔོན་འགྲོ་དང་པོ།",
      b1WordsCount,
      b1Cert
    ),
    buildCourse(
      "beginner2",
      "Beginner 2: Everyday Tibetan",
      "ཉིན་རེའི་བོད་སྐད།",
      b2WordsCount,
      b2Cert
    ),
  ].filter((c) => c.units.length > 0);

  const overallQuizScore = unitSummaries.reduce((a, u) => a + u.quizScoreSum, 0);
  const overallQuizPossible = unitSummaries.reduce((a, u) => a + u.quizTotalSum, 0);
  const totalQuizzesTaken = unitSummaries.reduce((a, u) => a + u.quizzes.length, 0);
  const totalQuizzesPassed = unitSummaries.reduce((a, u) => a + u.passedQuizCount, 0);
  const overallQuizPercent =
    overallQuizPossible > 0
      ? Number(((overallQuizScore / overallQuizPossible) * 100).toFixed(1))
      : null;

  return {
    courses,
    overallQuizScore,
    overallQuizPossible,
    overallQuizPercent,
    totalQuizzesTaken,
    totalQuizzesPassed,
    completedModulesCount: unitSummaries.filter((u) => u.isCompleted).length,
    totalModulesCount: unitSummaries.length,
  };
}

export function formatShortDate(iso?: string): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatCourseSummaryText(course: CourseProgressSummary): string {
  const header = `Your ${course.courseTitle} Results Summary`;
  const divider = "-".repeat(header.length);
  const lines: string[] = [header, divider, ""];

  for (const unit of course.units) {
    const displayNum = course.courseId === "beginner2" ? parseInt(unit.unitNumber, 10) : unit.unitNumber;
    lines.push(`Unit ${displayNum}: ${unit.title}`);
    if (unit.quizzes.length > 0) {
      for (const q of unit.quizzes) {
        lines.push(`  • ${q.title}: ${q.score} / ${q.total} (${q.percentage}%)`);
      }
    } else if (unit.isLocked) {
      lines.push("  • Locked");
    } else {
      lines.push("  • No quizzes recorded yet");
    }
    lines.push("");
  }

  const shortCourse =
    course.courseId === "beginner1" ? "Beginner 1" : "Beginner 2";

  if (course.totalQuizPossible > 0 && course.overallQuizPercent !== null) {
    lines.push(
      `Overall across all ${shortCourse} quizzes: ${course.totalQuizScore} / ${course.totalQuizPossible} (${course.overallQuizPercent.toFixed(1)}%)`
    );
  } else {
    lines.push(`Overall across all ${shortCourse} quizzes: No quizzes completed yet`);
  }

  lines.push(`${shortCourse} vocabulary mastered: ${course.vocabMastered} words`);

  if (course.certificate?.certificate_code) {
    lines.push(`Official Certificate ID: ${course.certificate.certificate_code}`);
  }

  return lines.join("\n");
}

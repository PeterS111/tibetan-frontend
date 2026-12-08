// app/lib/hubProgress.ts
// Shared client-side helpers for the 4-Card Welcome Hub (Desktop & Mobile).

import { isBeginner1Module, isBeginner2Module } from "@/app/data/syllabus";
import { computeCourseQuizPercent } from "@/app/lib/progressSummary";
import { CULTURAL_ITEM_COUNT, CULTURAL_LISTS } from "@/app/data/culturalLists";

export const PHRASE_TOTAL_CATEGORIES = 17;
export const PHRASE_TOTAL_COUNT = 148;
export const STORY_TOTAL_COUNT = 9;
export const CULTURAL_LIST_TOTAL_COUNT = CULTURAL_LISTS.length;
export const CULTURAL_ITEM_TOTAL_COUNT = CULTURAL_ITEM_COUNT;

export const PHRASE_PROGRESS_KEY = "loplao:phrase-progress";
export const STORY_PROGRESS_KEY = "loplao:story-progress";
export const CULTURAL_LIST_PROGRESS_KEY = "loplao:cultural-list-progress";

function parseProgressCount(raw: string | null, maxVal: number): number {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "number" && Number.isFinite(parsed)) {
      return Math.max(0, Math.min(maxVal, Math.floor(parsed)));
    }
    if (Array.isArray(parsed)) {
      return Math.max(0, Math.min(maxVal, parsed.length));
    }
    if (parsed && typeof parsed === "object") {
      if (typeof parsed.masteredCount === "number") {
        return Math.max(0, Math.min(maxVal, Math.floor(parsed.masteredCount)));
      }
      if (typeof parsed.understoodCount === "number") {
        return Math.max(0, Math.min(maxVal, Math.floor(parsed.understoodCount)));
      }
      if (Array.isArray(parsed.mastered)) {
        return Math.max(0, Math.min(maxVal, parsed.mastered.length));
      }
      if (Array.isArray(parsed.understood)) {
        return Math.max(0, Math.min(maxVal, parsed.understood.length));
      }
      if (Array.isArray(parsed.completedCategories)) {
        return Math.max(0, Math.min(maxVal, parsed.completedCategories.length));
      }
      let count = 0;
      for (const val of Object.values(parsed)) {
        if (
          val === true ||
          val === "mastered" ||
          val === "understood" ||
          val === "completed" ||
          (typeof val === "object" &&
            val !== null &&
            ((val as Record<string, unknown>).mastered === true ||
              (val as Record<string, unknown>).understood === true ||
              (val as Record<string, unknown>).completed === true))
        ) {
          count += 1;
        }
      }
      return Math.max(0, Math.min(maxVal, count));
    }
  } catch {
    // Ignore malformed localStorage entries
  }
  return 0;
}

export function readLocalHubProgress(): {
  phrasesMastered: number;
  storiesUnderstood: number;
  listsMastered: number;
  listItemsLearned: number;
} {
  if (typeof window === "undefined") {
    return {
      phrasesMastered: 0,
      storiesUnderstood: 0,
      listsMastered: 0,
      listItemsLearned: 0,
    };
  }
  const rawLists = localStorage.getItem(CULTURAL_LIST_PROGRESS_KEY);
  let listItemsLearned = 0;
  if (rawLists) {
    try {
      const parsed = JSON.parse(rawLists) as Record<
        string,
        { learnedItemIds?: unknown }
      >;
      if (parsed && typeof parsed === "object") {
        for (const rec of Object.values(parsed)) {
          if (rec && Array.isArray(rec.learnedItemIds)) {
            listItemsLearned += rec.learnedItemIds.length;
          }
        }
      }
    } catch {
      // Ignore malformed localStorage entries
    }
  }
  return {
    phrasesMastered: parseProgressCount(
      localStorage.getItem(PHRASE_PROGRESS_KEY),
      PHRASE_TOTAL_CATEGORIES
    ),
    storiesUnderstood: parseProgressCount(
      localStorage.getItem(STORY_PROGRESS_KEY),
      STORY_TOTAL_COUNT
    ),
    listsMastered: parseProgressCount(rawLists, CULTURAL_LIST_TOTAL_COUNT),
    listItemsLearned,
  };
}

export function computeActiveCourseSummary(modules: any[], nextModule: any): {
  courseLabel: string;
  percent: number;
  completedUnits: number;
  totalUnits: number;
} {
  const safeMods = Array.isArray(modules) ? modules : [];
  const b1 = safeMods.filter((m) => isBeginner1Module(m.module_id));
  const b2 = safeMods.filter((m) => isBeginner2Module(m.module_id));

  const allB1Completed =
    b1.length > 0 && b1.every((m) => m.status === "completed");
  const activeIsB2 = Number(nextModule?.module_id) >= 8 || allB1Completed;

  const targetMods = activeIsB2 && b2.length > 0 ? b2 : b1;
  const completedUnits = targetMods.filter(
    (m) => m.status === "completed"
  ).length;
  const totalUnits = activeIsB2 ? 10 : Math.max(targetMods.length, 7);
  // Strictly quiz-based progress (identical across Desktop & Mobile)
  const percent = computeCourseQuizPercent(targetMods, totalUnits);

  return {
    courseLabel: activeIsB2 ? "Beginner 2" : "Beginner 1",
    percent,
    completedUnits,
    totalUnits,
  };
}

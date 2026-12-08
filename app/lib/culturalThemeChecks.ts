// app/lib/culturalThemeChecks.ts
// Client-side Theme & Grand Treasury Check persistence hook.
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CULTURAL_PASS_THRESHOLD,
  EMPTY_CULTURAL_RECORD,
  mergeCulturalPractice,
  readCulturalProgress,
  writeCulturalProgress,
  type CulturalResult,
} from "@/app/lib/culturalProgress";

export {
  ALL_THEME_CHECKS,
  GRAND_CHECK,
  GRAND_CHECK_ID,
  THEME_CHECKS,
  THEME_CHECK_LENGTH,
  buildThemeCheck,
  getThemeCheck,
  selectThemeItems,
  themeCheckForList,
  themeSlug,
  type ThemeCheck,
} from "@/app/lib/culturalThemeData";

export interface ThemeCheckRecord {
  mastered: boolean;
  bestScore: number;
  attempts: number;
  masteredAt?: number;
}

export const EMPTY_THEME_RECORD: ThemeCheckRecord = {
  mastered: false,
  bestScore: 0,
  attempts: 0,
};

export function applyThemeAttempt(
  previous: ThemeCheckRecord,
  results: CulturalResult[],
  now = Date.now()
): ThemeCheckRecord {
  if (results.length === 0) return previous;
  const score =
    results.filter((result) => result.correct).length / results.length;
  const mastered = previous.mastered || score >= CULTURAL_PASS_THRESHOLD;
  return {
    mastered,
    bestScore: Math.max(previous.bestScore, score),
    attempts: previous.attempts + 1,
    ...(mastered ? { masteredAt: previous.masteredAt ?? now } : {}),
  };
}

const STORAGE_KEY = "loplao:cultural-theme-checks";
const EVENT = "loplao:cultural-theme-checks";

export function readThemeProgress(): Record<string, ThemeCheckRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ThemeCheckRecord>) : {};
  } catch {
    return {};
  }
}

/** Saves the theme record and feeds missed items into each list's Review only — never list mastery. */
export function saveThemeAttempt(
  checkId: string,
  results: CulturalResult[]
): ThemeCheckRecord {
  const all = readThemeProgress();
  const next = applyThemeAttempt(all[checkId] ?? EMPTY_THEME_RECORD, results);
  all[checkId] = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      const lists = readCulturalProgress();
      const byList = new Map<string, CulturalResult[]>();
      for (const result of results) {
        const listId = result.itemId.split("::")[0] ?? "";
        if (!listId) continue;
        byList.set(listId, [...(byList.get(listId) ?? []), result]);
      }
      for (const [listId, listResults] of byList) {
        lists[listId] = mergeCulturalPractice(
          lists[listId] ?? EMPTY_CULTURAL_RECORD,
          listResults
        );
      }
      writeCulturalProgress(lists);
      window.dispatchEvent(new CustomEvent(EVENT));
    } catch {
      // Keep the session usable when storage is unavailable
    }
  }
  return next;
}

export function useThemeProgress() {
  const [progress, setProgress] = useState<Record<string, ThemeCheckRecord>>(
    {}
  );
  useEffect(() => {
    const update = () => setProgress(readThemeProgress());
    update();
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  const save = useCallback(
    (checkId: string, results: CulturalResult[]) =>
      saveThemeAttempt(checkId, results),
    []
  );
  return { progress, save };
}

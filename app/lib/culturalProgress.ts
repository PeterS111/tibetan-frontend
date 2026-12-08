// app/lib/culturalProgress.ts
// Client-side Treasury of Lists progress, learned items, review queue, and mastery persistence.
// Mirrors app/lib/phraseProgress.ts with same-tab + StorageEvent syncing for Dashboard Card IV.
"use client";

import { useCallback, useEffect, useState } from "react";

export const CULTURAL_PASS_THRESHOLD = 0.8;
export const CULTURAL_LIST_PROGRESS_KEY = "loplao:cultural-list-progress";
export const CULTURAL_LIST_PROGRESS_EVENT = "loplao:cultural-list-progress";

export interface CulturalResult {
  itemId: string;
  correct: boolean;
}

export interface CulturalListRecord {
  mastered: boolean;
  bestScore: number;
  attempts: number;
  masteredAt?: number;
  learnedItemIds: string[];
  missedItemIds: string[];
}

export const EMPTY_CULTURAL_RECORD: CulturalListRecord = {
  mastered: false,
  bestScore: 0,
  attempts: 0,
  learnedItemIds: [],
  missedItemIds: [],
};

export type CulturalProgressMap = Record<string, CulturalListRecord>;

export function readCulturalProgress(): CulturalProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CULTURAL_LIST_PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as CulturalProgressMap) : {};
  } catch {
    return {};
  }
}

export function writeCulturalProgress(data: CulturalProgressMap) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(data);
    window.localStorage.setItem(CULTURAL_LIST_PROGRESS_KEY, serialized);
    window.dispatchEvent(new CustomEvent(CULTURAL_LIST_PROGRESS_EVENT));
    try {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: CULTURAL_LIST_PROGRESS_KEY,
          newValue: serialized,
        })
      );
    } catch {
      // Ignore environments where StorageEvent constructor is restricted
    }
  } catch {
    // Keep the current session usable when browser storage is unavailable
  }
}

export function mergeCulturalPractice(
  previous: CulturalListRecord,
  results: CulturalResult[]
): CulturalListRecord {
  const answered = new Set(results.map((result) => result.itemId));
  const missed = new Set(
    previous.missedItemIds.filter((id) => !answered.has(id))
  );
  for (const result of results) {
    if (result.correct) missed.delete(result.itemId);
    else missed.add(result.itemId);
  }
  return { ...previous, missedItemIds: [...missed] };
}

export function applyCulturalMastery(
  previous: CulturalListRecord,
  results: CulturalResult[],
  now = Date.now()
): CulturalListRecord {
  if (results.length === 0) return previous;
  const score =
    results.filter((result) => result.correct).length / results.length;
  const mastered = previous.mastered || score >= CULTURAL_PASS_THRESHOLD;
  const withReview = mergeCulturalPractice(previous, results);
  return {
    ...withReview,
    mastered,
    bestScore: Math.max(previous.bestScore, score),
    attempts: previous.attempts + 1,
    ...(mastered ? { masteredAt: previous.masteredAt ?? now } : {}),
  };
}

export function getCulturalListRecord(listId: string): CulturalListRecord {
  return readCulturalProgress()[listId] ?? EMPTY_CULTURAL_RECORD;
}

export function setCulturalItemLearned(
  listId: string,
  itemId: string,
  learned: boolean
): CulturalListRecord {
  const all = readCulturalProgress();
  const previous = all[listId] ?? EMPTY_CULTURAL_RECORD;
  const learnedItemIds = learned
    ? [...new Set([...previous.learnedItemIds, itemId])]
    : previous.learnedItemIds.filter((id) => id !== itemId);
  const next = { ...previous, learnedItemIds };
  all[listId] = next;
  writeCulturalProgress(all);
  return next;
}

export function saveCulturalPractice(
  listId: string,
  results: CulturalResult[]
): CulturalListRecord {
  const all = readCulturalProgress();
  const previous = all[listId] ?? EMPTY_CULTURAL_RECORD;
  const next = mergeCulturalPractice(previous, results);
  all[listId] = next;
  writeCulturalProgress(all);
  return next;
}

export function saveCulturalMastery(
  listId: string,
  results: CulturalResult[]
): CulturalListRecord {
  const all = readCulturalProgress();
  const previous = all[listId] ?? EMPTY_CULTURAL_RECORD;
  const next = applyCulturalMastery(previous, results);
  all[listId] = next;
  writeCulturalProgress(all);
  return next;
}

export function useCulturalListProgress(listId: string) {
  const [record, setRecord] = useState<CulturalListRecord>(
    EMPTY_CULTURAL_RECORD
  );

  useEffect(() => {
    const update = () => setRecord(getCulturalListRecord(listId));
    update();
    window.addEventListener(CULTURAL_LIST_PROGRESS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CULTURAL_LIST_PROGRESS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, [listId]);

  const setLearned = useCallback(
    (itemId: string, learned: boolean) => {
      const next = setCulturalItemLearned(listId, itemId, learned);
      setRecord(next);
      return next;
    },
    [listId]
  );

  const savePractice = useCallback(
    (results: CulturalResult[]) => {
      const next = saveCulturalPractice(listId, results);
      setRecord(next);
      return next;
    },
    [listId]
  );

  const saveMastery = useCallback(
    (results: CulturalResult[]) => {
      const next = saveCulturalMastery(listId, results);
      setRecord(next);
      return next;
    },
    [listId]
  );

  return { record, setLearned, savePractice, saveMastery };
}

export function useAllCulturalProgress(): CulturalProgressMap {
  const [progress, setProgress] = useState<CulturalProgressMap>({});

  useEffect(() => {
    const update = () => setProgress(readCulturalProgress());
    update();
    window.addEventListener(CULTURAL_LIST_PROGRESS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CULTURAL_LIST_PROGRESS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return progress;
}

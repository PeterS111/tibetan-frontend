// app/lib/phraseProgress.ts
// Client-side phrase mastery & review queue persistence.
// Persists under PHRASE_PROGRESS_KEY ("loplao:phrase-progress") so Dashboard Card II stays in sync.
"use client";

import { useCallback, useEffect, useState } from "react";
import { PHRASE_PROGRESS_KEY } from "@/app/lib/hubProgress";

export const PHRASE_PASS_THRESHOLD = 0.8;

export interface PhraseResult {
  phraseId: string;
  correct: boolean;
}

export interface PhraseGroupRecord {
  mastered: boolean;
  bestScore: number;
  attempts: number;
  masteredAt?: number;
  missedPhraseIds: string[];
}

export const EMPTY_PHRASE_RECORD: PhraseGroupRecord = {
  mastered: false,
  bestScore: 0,
  attempts: 0,
  missedPhraseIds: [],
};

export type PhraseProgressMap = Record<string, PhraseGroupRecord>;

const PROGRESS_EVENT = "loplao:phrase-progress";

function readAll(): PhraseProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PHRASE_PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as PhraseProgressMap) : {};
  } catch {
    return {};
  }
}

function writeAll(data: PhraseProgressMap) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(data);
    window.localStorage.setItem(PHRASE_PROGRESS_KEY, serialized);
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
    // Also notify same-tab listeners watching `storage` (e.g. Dashboard Card II)
    try {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: PHRASE_PROGRESS_KEY,
          newValue: serialized,
        })
      );
    } catch {
      // Ignore environments where StorageEvent constructor is restricted
    }
  } catch {
    // Keep session usable if browser storage is unavailable
  }
}

export function mergePracticeResults(
  previous: PhraseGroupRecord,
  results: PhraseResult[]
): PhraseGroupRecord {
  const answered = new Set(results.map((r) => r.phraseId));
  const missed = new Set(
    previous.missedPhraseIds.filter((id) => !answered.has(id))
  );
  for (const result of results) {
    if (result.correct) missed.delete(result.phraseId);
    else missed.add(result.phraseId);
  }
  return { ...previous, missedPhraseIds: [...missed] };
}

export function applyMasteryAttempt(
  previous: PhraseGroupRecord,
  results: PhraseResult[],
  now = Date.now()
): PhraseGroupRecord {
  if (results.length === 0) return previous;
  const correct = results.filter((r) => r.correct).length;
  const score = correct / results.length;
  const mastered = previous.mastered || score >= PHRASE_PASS_THRESHOLD;
  const withReview = mergePracticeResults(previous, results);
  return {
    ...withReview,
    mastered,
    bestScore: Math.max(previous.bestScore, score),
    attempts: previous.attempts + 1,
    ...(mastered ? { masteredAt: previous.masteredAt ?? now } : {}),
  };
}

export function getPhraseGroupRecord(groupId: string): PhraseGroupRecord {
  return readAll()[groupId] ?? EMPTY_PHRASE_RECORD;
}

export function savePracticeResults(
  groupId: string,
  results: PhraseResult[]
): PhraseGroupRecord {
  const all = readAll();
  const previous = all[groupId] ?? EMPTY_PHRASE_RECORD;
  const next = mergePracticeResults(previous, results);
  all[groupId] = next;
  writeAll(all);
  return next;
}

export function saveMasteryAttempt(
  groupId: string,
  results: PhraseResult[]
): PhraseGroupRecord {
  const all = readAll();
  const previous = all[groupId] ?? EMPTY_PHRASE_RECORD;
  const next = applyMasteryAttempt(previous, results);
  all[groupId] = next;
  writeAll(all);
  return next;
}

export function usePhraseGroupProgress(groupId: string) {
  const [record, setRecord] = useState<PhraseGroupRecord>(EMPTY_PHRASE_RECORD);

  useEffect(() => {
    const update = () => setRecord(getPhraseGroupRecord(groupId));
    update();
    window.addEventListener(PROGRESS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, [groupId]);

  const savePractice = useCallback(
    (results: PhraseResult[]) => {
      const next = savePracticeResults(groupId, results);
      setRecord(next);
      return next;
    },
    [groupId]
  );

  const saveMastery = useCallback(
    (results: PhraseResult[]) => {
      const next = saveMasteryAttempt(groupId, results);
      setRecord(next);
      return next;
    },
    [groupId]
  );

  return { record, savePractice, saveMastery };
}

export function useAllPhraseProgress(): PhraseProgressMap {
  const [progress, setProgress] = useState<PhraseProgressMap>({});

  useEffect(() => {
    const update = () => setProgress(readAll());
    update();
    window.addEventListener(PROGRESS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return progress;
}

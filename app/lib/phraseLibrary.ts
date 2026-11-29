// app/lib/phraseLibrary.ts
// All-topic mixed practice (10/20 questions) and full-library 148-phrase mastery check
// (saved 20-question batches) wired through app/lib/choiceOrder.ts.

import { PHRASE_GROUPS, type PhraseLevel } from "@/app/data/phrases";
import { applyDeterministicChoiceOrder } from "@/app/lib/choiceOrder";
import {
  buildMasteryExercises,
  buildPracticeExercises,
  makeExercise,
  type ExerciseChoice,
  type PhraseExercise,
  type PhraseExerciseKind,
} from "@/app/lib/phraseExercises";
import {
  PHRASE_PASS_THRESHOLD,
  savePracticeResults,
  type PhraseResult,
} from "@/app/lib/phraseProgress";

export type PracticeLevel = PhraseLevel | "All levels";

export const LIBRARY_BATCH_SIZE = 20;
export const LIBRARY_STORAGE_KEY = "loplao:phrase-library-mastery";

export interface LibraryAttempt {
  startedAt: number;
  results: PhraseResult[];
}

function interleave<T>(lists: T[][]): T[] {
  const maxLen = Math.max(0, ...lists.map((list) => list.length));
  const out: T[] = [];
  for (let i = 0; i < maxLen; i++) {
    for (const list of lists) {
      if (list[i] !== undefined) out.push(list[i]);
    }
  }
  return out;
}

/**
 * Deterministic 148-question mastery plan interleaved across all 17 topics,
 * with globally balanced, non-repeating choice boxes via applyDeterministicChoiceOrder.
 */
export function buildLibraryMastery(): PhraseExercise[] {
  const interleaved = interleave(
    PHRASE_GROUPS.map((group) => buildMasteryExercises(group))
  );
  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(
    interleaved,
    "phrases:library:mastery"
  );
}

export function buildMixedPractice(
  level: PracticeLevel,
  size: 10 | 20,
  missed: string[] = [],
  round = 0
): PhraseExercise[] {
  const groups = PHRASE_GROUPS.filter(
    (group) => level === "All levels" || group.level === level
  );
  if (groups.length === 0) return [];

  const offset = round % groups.length;
  const rotated = [...groups.slice(offset), ...groups.slice(0, offset)];

  const pool = interleave(
    rotated.map((group) => {
      const shift = round % group.phrases.length;
      const shifted = [
        ...group.phrases.slice(shift),
        ...group.phrases.slice(0, shift),
      ];
      return shifted.map((phrase) => ({ group, phrase }));
    })
  );

  const missedSet = new Set(missed);
  const ordered = [
    ...pool.filter(({ phrase }) => missedSet.has(phrase.id)),
    ...pool.filter(({ phrase }) => !missedSet.has(phrase.id)),
  ];

  const kinds: PhraseExerciseKind[] = [
    "match",
    "listen",
    "order",
    "missing",
    "translate",
  ];

  const raw = ordered.slice(0, size).map(({ group, phrase }, index) => {
    const reply = buildPracticeExercises(group).find(
      (ex) => ex.kind === "reply"
    );
    if (reply && reply.phraseId === phrase.id && !missedSet.has(phrase.id)) {
      return { ...reply, id: `mixed-r${round}-${reply.id}` };
    }
    const kind = kinds[(index + round) % kinds.length] ?? "match";
    return makeExercise(group, phrase, kind, `mixed-r${round}`, {
      listenFallback: index % 2 === 0 ? "match" : "translate",
    });
  });

  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(
    raw,
    `phrases:library:mixed:${level}:${size}:${round}`
  );
}

export function appendLibraryAnswer(
  attempt: LibraryAttempt,
  result: PhraseResult
): LibraryAttempt {
  const plan = buildLibraryMastery();
  const expected = plan[attempt.results.length];
  if (!expected || expected.phraseId !== result.phraseId) return attempt;
  return { ...attempt, results: [...attempt.results, result] };
}

export function librarySummary(results: PhraseResult[]) {
  const total = buildLibraryMastery().length;
  const correct = results.filter((r) => r.correct).length;
  const complete = results.length === total;
  return {
    total,
    correct,
    complete,
    score: results.length ? correct / results.length : 0,
    passed: complete && total > 0 && correct / total >= PHRASE_PASS_THRESHOLD,
    topics: PHRASE_GROUPS.map((group) => {
      const ids = new Set(group.phrases.map((p) => p.id));
      const answers = results.filter((r) => ids.has(r.phraseId));
      return {
        group,
        answered: answers.length,
        correct: answers.filter((r) => r.correct).length,
      };
    }),
  };
}

export function readLibraryAttempt(): LibraryAttempt | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (
      !value ||
      typeof value !== "object" ||
      !("startedAt" in value) ||
      typeof (value as LibraryAttempt).startedAt !== "number" ||
      !("results" in value) ||
      !Array.isArray((value as LibraryAttempt).results)
    ) {
      return null;
    }
    const parsed = value as LibraryAttempt;
    const plan = buildLibraryMastery();
    if (parsed.results.length > plan.length) return null;
    const valid = parsed.results.every(
      (answer: unknown, index: number) =>
        Boolean(answer) &&
        typeof answer === "object" &&
        "phraseId" in (answer as PhraseResult) &&
        (answer as PhraseResult).phraseId === plan[index]?.phraseId &&
        "correct" in (answer as PhraseResult) &&
        typeof (answer as PhraseResult).correct === "boolean"
    );
    return valid ? { startedAt: parsed.startedAt, results: parsed.results } : null;
  } catch {
    return null;
  }
}

export function writeLibraryAttempt(attempt: LibraryAttempt): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(attempt));
    return true;
  } catch {
    return false;
  }
}

export function saveLibraryReview(results: PhraseResult[]): void {
  for (const group of PHRASE_GROUPS) {
    const ids = new Set(group.phrases.map((p) => p.id));
    const answers = results.filter((r) => ids.has(r.phraseId));
    if (answers.length > 0) {
      savePracticeResults(group.id, answers);
    }
  }
}

// app/lib/choiceOrder.ts
// Single source of truth for deterministic, non-repeating multiple-choice box ordering
// across all Loplao exercises: Lessons, Practice, Phrases, Fables, and Mastery Checks.

/**
 * Deterministic 32-bit FNV-1a hash.
 * Produces identical results across reloads, devices, and resumed sessions.
 */
export function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Deterministically sorts an array of items using a stable key + seed.
 */
export function deterministicShuffle<T>(
  items: readonly T[],
  getKey: (item: T) => string,
  seed: string
): T[] {
  return [...items]
    .map((item) => ({
      item,
      key: getKey(item),
      score: fnv1a32(`${seed}::${getKey(item)}`),
    }))
    .sort((a, b) => (a.score !== b.score ? a.score - b.score : a.key.localeCompare(b.key)))
    .map((entry) => entry.item);
}

/**
 * Picks the next deterministic target box slot for a question:
 *  - Uses every available box position (0..choiceCount-1) evenly per block
 *  - NEVER places the correct answer in the same box twice in a row
 *  - Generated strictly from the question's own stable ID
 */
export class ChoiceSlotPlanner {
  private bags = new Map<number, number[]>();
  private lastSlot = -1;

  nextSlot(questionId: string, choiceCount: number): number {
    if (choiceCount <= 1) {
      this.lastSlot = 0;
      return 0;
    }

    let bag = this.bags.get(choiceCount);
    if (!bag || bag.length === 0) {
      bag = Array.from({ length: choiceCount }, (_, i) => i);
    }

    let candidates = bag.filter((slot) => slot !== this.lastSlot);
    if (candidates.length === 0) {
      // Only possible if choiceCount changed mid-quiz and the lone remaining slot matched lastSlot
      candidates = Array.from({ length: choiceCount }, (_, i) => i).filter(
        (slot) => slot !== this.lastSlot
      );
    }

    const pickIdx = fnv1a32(`${questionId}::slot`) % candidates.length;
    const chosen = candidates[pickIdx];

    const remaining = bag.filter((slot) => slot !== chosen);
    this.bags.set(choiceCount, remaining);
    this.lastSlot = chosen;
    return chosen;
  }
}

export interface GenericChoice {
  value: string;
  label?: string;
  tib?: string;
}

export interface GenericQuestion<C extends GenericChoice = GenericChoice> {
  id?: string;
  questionText?: string;
  promptText?: string;
  promptHighlight?: string;
  prominentTibetan?: string;
  audioString?: string;
  answer: string;
  choices: C[];
}

export function deriveQuestionId<C extends GenericChoice>(
  q: GenericQuestion<C>,
  scopeKey: string,
  indexFallback: number
): string {
  if (q.id && q.id.trim()) {
    return `${scopeKey}::${q.id.trim()}`;
  }
  const parts = [
    q.promptText || "",
    q.promptHighlight || "",
    q.questionText || "",
    q.prominentTibetan || "",
    q.audioString || "",
    q.answer || "",
  ]
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length > 0) {
    return `${scopeKey}::${parts.join("|")}`;
  }
  return `${scopeKey}::q_${indexFallback}`;
}

/**
 * Applies Tenzin's deterministic choice-box rule to a sequence of questions:
 *  - Correct answer never stays in Box 1
 *  - All 4 box positions (0, 1, 2, 3) are used evenly
 *  - Never the same correct-answer box twice in a row
 *  - Same question ID always produces the exact same box arrangement
 */
export function applyDeterministicChoiceOrder<
  C extends GenericChoice,
  Q extends GenericQuestion<C>
>(questions: readonly Q[], scopeKey: string): Q[] {
  const planner = new ChoiceSlotPlanner();
  const seenQuestionIds = new Map<string, number>();

  return questions.map((q, idx) => {
    const baseId = deriveQuestionId(q, scopeKey, idx);
    const dupCount = seenQuestionIds.get(baseId) ?? 0;
    seenQuestionIds.set(baseId, dupCount + 1);
    const qId = dupCount === 0 ? baseId : `${baseId}#${dupCount}`;

    // 1. Deduplicate choices cleanly by trimmed value
    const seenVals = new Set<string>();
    const uniqueChoices: C[] = [];
    for (const c of q.choices || []) {
      const v = (c.value ?? "").trim();
      if (!seenVals.has(v)) {
        seenVals.add(v);
        uniqueChoices.push(c);
      }
    }

    if (uniqueChoices.length <= 1) {
      return { ...q, id: q.id || qId, choices: uniqueChoices };
    }

    const ansTrim = (q.answer ?? "").trim();
    const correctChoice = uniqueChoices.find((c) => (c.value ?? "").trim() === ansTrim);
    if (!correctChoice) {
      return { ...q, id: q.id || qId, choices: uniqueChoices };
    }

    const wrongChoices = uniqueChoices.filter((c) => c !== correctChoice);

    // 2. Deterministically order distractors from the question's own ID
    const orderedWrongs = deterministicShuffle(
      wrongChoices,
      (c) => `${c.value}|${c.label || ""}|${c.tib || ""}`,
      `${qId}::wrongs`
    );

    // 3. Place the correct answer at its guaranteed balanced, non-repeating box slot
    const targetSlot = planner.nextSlot(qId, uniqueChoices.length);
    const orderedChoices = [...orderedWrongs];
    orderedChoices.splice(targetSlot, 0, correctChoice);

    return {
      ...q,
      id: q.id || qId,
      choices: orderedChoices,
    };
  });
}

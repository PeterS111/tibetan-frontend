// app/lib/culturalExercises.ts
// Deterministic exercises for Treasury of Lists (Practice, Mastery Check, Review).
// Multiple-choice ordering flows through app/lib/choiceOrder.ts; True/False stays ["True", "False"].

import {
  applyDeterministicChoiceOrder,
  type GenericChoice,
  type GenericQuestion,
} from "@/app/lib/choiceOrder";
import type { ChoiceExercise, StoryExercise } from "@/app/lib/storyExercises";
import {
  CULTURAL_LISTS,
  culturalItemId,
  type CulturalItem,
  type CulturalList,
} from "@/app/data/culturalLists";

type McqAdapter = GenericQuestion<GenericChoice> & {
  _source: ChoiceExercise;
};

export function orderCulturalExercises(
  list: StoryExercise[],
  scopeKey: string
): StoryExercise[] {
  const mcqIndices: number[] = [];
  const mcqAdapters: McqAdapter[] = [];

  list.forEach((ex, idx) => {
    if (ex.kind === "order" || ex.kind === "truefalse") return;
    const answer = ex.choices[ex.correctIndex] ?? ex.choices[0] ?? "";
    mcqIndices.push(idx);
    mcqAdapters.push({
      id: ex.id,
      promptText: ex.prompt,
      prominentTibetan: ex.promptBo,
      answer,
      choices: ex.choices.map((c) => ({ value: c, label: c })),
      _source: ex,
    });
  });

  if (mcqAdapters.length === 0) return list;

  const ordered = applyDeterministicChoiceOrder(mcqAdapters, scopeKey);
  const result = [...list];

  ordered.forEach((item, pos) => {
    const targetIdx = mcqIndices[pos];
    if (targetIdx === undefined) return;
    const orderedStrings = item.choices.map((c) => c.value);
    const ansTrim = item.answer.trim();
    const newCorrectIdx = orderedStrings.findIndex((c) => c.trim() === ansTrim);
    result[targetIdx] = {
      ...item._source,
      choices: orderedStrings,
      correctIndex: newCorrectIdx >= 0 ? newCorrectIdx : 0,
    };
  });

  return result;
}

function hash(value: string) {
  let result = 2166136261;
  for (const char of value) {
    result = Math.imul(result ^ char.charCodeAt(0), 16777619);
  }
  return result >>> 0;
}

function alternatives(
  list: CulturalList,
  item: CulturalItem,
  field: "english" | "tibetan"
): string[] {
  const categoryItems = CULTURAL_LISTS.filter(
    (entry) => entry.category === list.category
  ).flatMap((entry) => entry.items);
  const allItems = CULTURAL_LISTS.flatMap((entry) => entry.items);
  const pools = [list.items, categoryItems, allItems];
  const output: string[] = [];
  const target = item[field];
  const seed = hash(`${list.id}:${item.english}:${field}`);

  for (const pool of pools) {
    if (pool.length === 0) continue;
    const rotated = [
      ...pool.slice(seed % pool.length),
      ...pool.slice(0, seed % pool.length),
    ];
    for (const candidate of rotated) {
      const value = candidate[field];
      if (value !== target && !output.includes(value)) output.push(value);
      if (output.length === 3) return output;
    }
  }
  return output;
}

export function choiceExercise(
  list: CulturalList,
  item: CulturalItem,
  itemIndex: number,
  kind: "translate" | "meaning",
  idPrefix: string
): StoryExercise {
  const itemId = culturalItemId(list.id, itemIndex);
  if (kind === "translate") {
    return {
      id: `${idPrefix}-${list.id}-${itemIndex}-translate`,
      kind,
      prompt: "What does this cultural term mean?",
      promptBo: item.tibetan,
      choices: [item.english, ...alternatives(list, item, "english")],
      correctIndex: 0,
      choicesBo: false,
      wordKey: itemId,
      why: `${item.tibetan} (${item.phonetic}) — ${item.meaning}`,
    };
  }
  return {
    id: `${idPrefix}-${list.id}-${itemIndex}-meaning`,
    kind,
    prompt: `Which Tibetan term means “${item.english}”?`,
    choices: [item.tibetan, ...alternatives(list, item, "tibetan")],
    correctIndex: 0,
    choicesBo: true,
    wordKey: itemId,
    why: `${item.tibetan} (${item.phonetic}) — ${item.meaning}`,
  };
}

function trueFalseExercise(
  list: CulturalList,
  itemIndex: number,
  idPrefix: string
): StoryExercise {
  const item = list.items[itemIndex];
  const isTrue = itemIndex % 2 === 0;
  const other = list.items[(itemIndex + 1) % list.items.length];
  const english = isTrue ? item.english : other.english;
  return {
    id: `${idPrefix}-${list.id}-${itemIndex}-truefalse`,
    kind: "truefalse",
    prompt: `“${english}” is the English name for this term.`,
    promptBo: item.tibetan,
    choices: ["True", "False"],
    correctIndex: isTrue ? 0 : 1,
    choicesBo: false,
    wordKey: culturalItemId(list.id, itemIndex),
    why: `${item.tibetan} means “${item.english}”. ${item.meaning}`,
  };
}

const PRACTICE_KINDS = ["translate", "meaning", "truefalse"] as const;

export function buildCulturalPractice(
  list: CulturalList,
  focusIds?: string[]
): StoryExercise[] {
  const indexedItems = list.items
    .map((item, index) => ({ item, index, id: culturalItemId(list.id, index) }))
    .filter((entry) => !focusIds?.length || focusIds.includes(entry.id));
  const questionCount = Math.min(12, Math.max(6, indexedItems.length));
  const exercises: StoryExercise[] = [];

  for (let index = 0; index < questionCount; index += 1) {
    const entry = indexedItems[index % indexedItems.length];
    if (!entry) continue;
    const kind = PRACTICE_KINDS[index % PRACTICE_KINDS.length];
    exercises.push(
      kind === "truefalse"
        ? trueFalseExercise(
            list,
            entry.index,
            focusIds?.length ? "review" : "practice"
          )
        : choiceExercise(
            list,
            entry.item,
            entry.index,
            kind,
            focusIds?.length ? "review" : "practice"
          )
    );
  }
  return orderCulturalExercises(exercises, `cultural-practice:${list.id}`);
}

const MASTERY_KINDS = ["translate", "meaning"] as const;

export function buildCulturalMastery(list: CulturalList): StoryExercise[] {
  return orderCulturalExercises(
    list.items.map((item, index) =>
      choiceExercise(
        list,
        item,
        index,
        MASTERY_KINDS[index % MASTERY_KINDS.length],
        "mastery"
      )
    ),
    `cultural-mastery:${list.id}`
  );
}

export function buildCulturalReview(
  list: CulturalList,
  itemIds: string[]
): StoryExercise[] {
  const indexedItems = list.items
    .map((item, index) => ({ item, index, id: culturalItemId(list.id, index) }))
    .filter((entry) => itemIds.includes(entry.id));
  return orderCulturalExercises(
    indexedItems.map((entry, index) =>
      choiceExercise(
        list,
        entry.item,
        entry.index,
        MASTERY_KINDS[index % MASTERY_KINDS.length],
        "review"
      )
    ),
    `cultural-review:${list.id}:${itemIds.join(",")}`
  );
}

// app/lib/storyExercises.ts
// Deterministic exercises generated from a story's authored vocabulary, sentences, grammar and questions.
// All multiple-choice ordering flows exclusively through app/lib/choiceOrder.ts.
// True/False buttons remain fixed as ["True", "False"].

import { getLesson, vocabKey } from "@/app/data/storyLessons";
import { STORY_QUESTIONS } from "@/app/lib/storyQuiz";
import {
  applyDeterministicChoiceOrder,
  deterministicShuffle,
  fnv1a32,
  type GenericChoice,
  type GenericQuestion,
} from "@/app/lib/choiceOrder";

export type ChoiceExercise = {
  id: string;
  kind:
    | "translate"
    | "meaning"
    | "fill"
    | "sentence"
    | "comprehension"
    | "truefalse"
    | "grammar";
  prompt: string;
  promptBo?: string;
  choices: string[];
  correctIndex: number;
  choicesBo: boolean;
  why?: string;
  wordKey?: string;
};

export type OrderExercise = {
  id: string;
  kind: "order";
  en: string;
  tokens: string[];
  scrambled: string[];
};

export type StoryExercise = ChoiceExercise | OrderExercise;

export const STORY_MASTERY_PASS = 80;

type McqAdapter = GenericQuestion<GenericChoice> & {
  _source: ChoiceExercise;
};

/**
 * Applies Loplao's single-source-of-truth deterministic choice ordering
 * (evenly balanced box slots, never repeating the same slot twice in a row)
 * to every multiple-choice item while keeping Order and True/False items untouched.
 */
function orderChoiceExercises(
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

function pickOthers(
  pool: string[],
  exclude: string,
  n: number,
  seedKey: string
): string[] {
  const uniqueRest = Array.from(new Set(pool.filter((x) => x !== exclude)));
  return deterministicShuffle(uniqueRest, (x) => x, seedKey).slice(0, n);
}

function scrambleTokens(tokens: string[], seedKey: string): string[] {
  const indexed = tokens.map((tok, i) => ({ tok, i }));
  const shuffled = deterministicShuffle(
    indexed,
    (entry) => `${entry.i}::${entry.tok}`,
    seedKey
  ).map((entry) => entry.tok);

  if (shuffled.join("") === tokens.join("") && shuffled.length > 1) {
    const first = shuffled.shift();
    if (first !== undefined) shuffled.push(first);
  }
  // Extra deterministic nudge if still identical (e.g. symmetric tokens)
  if (shuffled.join("") === tokens.join("") && shuffled.length > 2) {
    const shift = (fnv1a32(seedKey) % (shuffled.length - 1)) + 1;
    return [...shuffled.slice(shift), ...shuffled.slice(0, shift)];
  }
  return shuffled;
}

function buildRawVocabExercises(slug: string): StoryExercise[] {
  const l = getLesson(slug);
  const ens = l.vocab.map((v) => v.en);
  const bos = l.vocab.map((v) => v.bo);
  const out: StoryExercise[] = [];

  l.vocab.forEach((v, i) => {
    if (l.vocab.length < 4) return;
    const seedKey = `${slug}::vocab::${i}::${v.bo}`;
    if (i % 2 === 0) {
      out.push({
        id: `${slug}-tr-${i}`,
        kind: "translate",
        prompt: "What does this word mean?",
        promptBo: v.bo,
        choices: [v.en, ...pickOthers(ens, v.en, 3, `${seedKey}::en`)],
        correctIndex: 0,
        choicesBo: false,
        wordKey: vocabKey(slug, v.bo),
      });
    } else {
      out.push({
        id: `${slug}-me-${i}`,
        kind: "meaning",
        prompt: `Which Tibetan word means “${v.en}”?`,
        choices: [v.bo, ...pickOthers(bos, v.bo, 3, `${seedKey}::bo`)],
        correctIndex: 0,
        choicesBo: true,
        wordKey: vocabKey(slug, v.bo),
      });
    }
    if (i % 3 === 0 && v.exampleBo.includes(v.bo)) {
      out.push({
        id: `${slug}-fill-${i}`,
        kind: "fill",
        prompt: `Fill the gap: “${v.exampleEn}”`,
        promptBo: v.exampleBo.replace(v.bo, " ____ "),
        choices: [v.bo, ...pickOthers(bos, v.bo, 3, `${seedKey}::fill`)],
        correctIndex: 0,
        choicesBo: true,
        wordKey: vocabKey(slug, v.bo),
      });
    }
  });
  return out;
}

function buildRawSentenceExercises(slug: string): StoryExercise[] {
  const l = getLesson(slug);
  const ens = l.sentences.map((s) => s.en);
  const out: StoryExercise[] = [];

  l.sentences.forEach((s, i) => {
    out.push({
      id: `${slug}-ord-${i}`,
      kind: "order",
      en: s.en,
      tokens: s.tokens,
      scrambled: scrambleTokens(s.tokens, `${slug}::order::${i}::${s.en}`),
    });
    if (ens.length >= 3) {
      const distractors = pickOthers(ens, s.en, 2, `${slug}::sen::${i}`);
      out.push({
        id: `${slug}-sen-${i}`,
        kind: "sentence",
        prompt: "Choose the English meaning",
        promptBo: s.tokens.join(""),
        choices: [s.en, ...distractors],
        correctIndex: 0,
        choicesBo: false,
      });
    }
  });
  return out;
}

function buildRawComprehensionMcq(slug: string): ChoiceExercise[] {
  const l = getLesson(slug);
  return (STORY_QUESTIONS[slug] ?? []).map((q, i) => ({
    id: `${slug}-cq-${i}`,
    kind: "comprehension",
    prompt: q.q,
    choices: [q.answer, ...q.wrong],
    correctIndex: 0,
    choicesBo: false,
    ...(l.explanations[i] ? { why: l.explanations[i] } : {}),
  }));
}

function buildRawGrammarExercises(slug: string, idPrefix = "gm"): ChoiceExercise[] {
  const l = getLesson(slug);
  return l.grammar.map((g, i) => ({
    id: `${slug}-${idPrefix}-${i}`,
    kind: "grammar",
    prompt: g.practice.q,
    choices: [g.practice.answer, ...g.practice.wrong],
    correctIndex: 0,
    choicesBo: /[\u0F00-\u0FFF]/.test(g.practice.answer),
  }));
}

/** Inline Quick Checks on the Grammar tab, ordered deterministically together via choiceOrder.ts. */
export function buildGrammarQuickChecks(slug: string): ChoiceExercise[] {
  const raw = buildRawGrammarExercises(slug, "gp");
  return orderChoiceExercises(raw, `story::${slug}::grammar-quick-checks`) as ChoiceExercise[];
}

export function buildVocabExercises(slug: string): StoryExercise[] {
  return orderChoiceExercises(buildRawVocabExercises(slug), `story::${slug}::vocab`);
}

export function buildSentenceExercises(slug: string): StoryExercise[] {
  return orderChoiceExercises(buildRawSentenceExercises(slug), `story::${slug}::sentences`);
}

export function buildComprehension(slug: string): StoryExercise[] {
  const l = getLesson(slug);
  const mc: StoryExercise[] = buildRawComprehensionMcq(slug);
  const tf: StoryExercise[] = l.trueFalse.map((t, i) => ({
    id: `${slug}-tf-${i}`,
    kind: "truefalse",
    prompt: t.statement,
    choices: ["True", "False"],
    correctIndex: t.isTrue ? 0 : 1,
    choicesBo: false,
    why: t.why,
  }));

  // True/False questions go after the second and fourth multiple-choice ones.
  const out = [...mc];
  tf.forEach((t, i) => out.splice(Math.min(out.length, 2 + i * 3), 0, t));

  return orderChoiceExercises(out, `story::${slug}::comprehension`);
}

export function buildPractice(slug: string): StoryExercise[] {
  const v = buildRawVocabExercises(slug);
  const s = buildRawSentenceExercises(slug);
  const out: StoryExercise[] = [];
  const max = Math.max(v.length, s.length);
  for (let i = 0; i < max; i++) {
    const vi = v[i];
    if (vi) out.push(vi);
    if (i % 2 === 1) {
      const si = s[(i - 1) / 2];
      if (si) out.push(si);
    }
  }
  for (const x of s) {
    if (!out.includes(x)) out.push(x);
  }
  return orderChoiceExercises(out, `story::${slug}::practice`);
}

/** Mixed test: comprehension, grammar, vocabulary and sentence questions, no hints. */
export function buildMastery(slug: string): StoryExercise[] {
  const comp: StoryExercise[] = buildRawComprehensionMcq(slug);
  const vocab: StoryExercise[] = buildRawVocabExercises(slug).filter(
    (e) => e.kind !== "fill"
  );
  const grammar: StoryExercise[] = buildRawGrammarExercises(slug, "gm");
  const sent: StoryExercise[] = buildRawSentenceExercises(slug);

  const out: StoryExercise[] = [];
  const lists: StoryExercise[][] = [comp, vocab, grammar, sent];
  for (let i = 0; out.length < 40 && lists.some((x) => x[i] !== undefined); i++) {
    for (const list of lists) {
      const item = list[i];
      if (item && out.length < 40) {
        out.push(item);
      }
    }
  }
  return orderChoiceExercises(out, `story::${slug}::mastery`);
}

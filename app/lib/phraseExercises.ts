// app/lib/phraseExercises.ts
// Generates all 6 phrase exercise types and orders multiple-choice boxes via choiceOrder.ts.
// Pedagogically hardened:
//  - "order": strips caps & punctuation, adds 2-3 English distractors from the topic.
//  - "missing": blanks a real Tibetan syllable chunk with 4 Tibetan choices.
//  - "reply": 4 Tibetan reply choices with zero English or phonetic answer spoilers.

import {
  getPhraseAudioFile,
  hasPhraseAudio,
  type PhraseGroup,
  type TibetanPhrase,
} from "@/app/data/phrases";
import {
  applyDeterministicChoiceOrder,
  type GenericChoice,
  type GenericQuestion,
} from "@/app/lib/choiceOrder";

export type PhraseExerciseKind =
  | "match"
  | "listen"
  | "order"
  | "missing"
  | "reply"
  | "translate";

export interface ExerciseChoice extends GenericChoice {
  id: string;
  value: string;
  text: string;
  tibetan?: boolean;
}

export interface PhraseExercise extends GenericQuestion<ExerciseChoice> {
  id: string;
  kind: PhraseExerciseKind;
  phraseId: string;
  prompt: string;
  tibetanPrompt?: string;
  contextPhrase?: TibetanPhrase;
  audioPhraseId?: string;
  audioFile?: string;
  pronunciation?: string;
  choices: ExerciseChoice[];
  answer: string;
  tokens?: string[];
}

const KIND_LABELS: Record<PhraseExerciseKind, string> = {
  match: "Match the meaning",
  listen: "Listen & choose",
  order: "Build the translation",
  missing: "Complete the Tibetan",
  reply: "Choose the best reply",
  translate: "Translate into Tibetan",
};

export function exerciseKindLabel(kind: PhraseExerciseKind): string {
  return KIND_LABELS[kind];
}

function getDistractors(pool: readonly TibetanPhrase[], phrase: TibetanPhrase, count = 3): TibetanPhrase[] {
  const idx = pool.findIndex((p) => p.id === phrase.id);
  const start = idx >= 0 ? (idx + 1) % pool.length : 0;
  const out: TibetanPhrase[] = [];
  for (let i = 0; i < pool.length && out.length < count; i++) {
    const candidate = pool[(start + i) % pool.length];
    if (candidate && candidate.id !== phrase.id) out.push(candidate);
  }
  return out;
}

function englishChoices(pool: readonly TibetanPhrase[], phrase: TibetanPhrase): ExerciseChoice[] {
  const correct: ExerciseChoice = { id: phrase.id, value: phrase.english, text: phrase.english };
  const wrong: ExerciseChoice[] = getDistractors(pool, phrase, 3).map((item) => ({
    id: item.id, value: item.english, text: item.english,
  }));
  return [correct, ...wrong];
}

function tibetanChoices(pool: readonly TibetanPhrase[], phrase: TibetanPhrase): ExerciseChoice[] {
  const correct: ExerciseChoice = {
    id: phrase.id, value: phrase.tibetan, text: phrase.tibetan, tibetan: true, tib: phrase.tibetan,
  };
  const wrong: ExerciseChoice[] = getDistractors(pool, phrase, 3).map((item) => ({
    id: item.id, value: item.tibetan, text: item.tibetan, tibetan: true, tib: item.tibetan,
  }));
  return [correct, ...wrong];
}

function normalizeTile(raw: string): string {
  return raw.replace(/^["'“(\[]+|["'”)\],.!?;:/]+$/g, "").trim().toLowerCase();
}

function cleanEnglishWords(english: string): string[] {
  return english.split(/\s+/).map(normalizeTile).filter((w) => w.length > 0 && w !== "...");
}

function splitTibetanChunks(tibetan: string): string[] {
  const clean = tibetan.replace(/\([^)]*\)/g, "").replace(/\.\.\./g, " ").replace(/[།༎/]/g, " ").trim();
  const syllables = clean.split(/[་\s]+/).map((s) => s.trim()).filter((s) => s.length > 0 && /[\u0F00-\u0FFF]/.test(s));
  if (syllables.length < 3) return [];
  const chunks: string[] = [];
  for (let i = 0; i < syllables.length; i += 2) {
    chunks.push(i + 1 < syllables.length ? `${syllables[i]}་${syllables[i + 1]}` : syllables[i]!);
  }
  return chunks.length >= 2 ? chunks : [];
}

function tibetanBlankChoices(pool: readonly TibetanPhrase[], phrase: TibetanPhrase, target: string): ExerciseChoice[] {
  const distractors: string[] = [];
  const seen = new Set<string>([target]);
  for (const other of getDistractors(pool, phrase, pool.length - 1)) {
    if (distractors.length >= 3) break;
    for (const ch of splitTibetanChunks(other.tibetan)) {
      if (!seen.has(ch)) {
        seen.add(ch);
        distractors.push(ch);
        break;
      }
    }
  }
  return [target, ...distractors].map((chunk, idx) => ({
    id: `bo-${idx}-${chunk}`, value: chunk, text: chunk, tibetan: true, tib: chunk,
  }));
}

function orderTokensWithDistractors(
  pool: readonly TibetanPhrase[],
  phrase: TibetanPhrase,
  shift: number
): { tokens: string[]; answer: string } {
  const targetWords = cleanEnglishWords(phrase.english);
  const targetSet = new Set(targetWords);
  const distractors: string[] = [];
  for (const other of getDistractors(pool, phrase, pool.length - 1)) {
    if (distractors.length >= 3) break;
    for (const w of cleanEnglishWords(other.english)) {
      if (w.length >= 3 && !targetSet.has(w) && !distractors.includes(w)) {
        distractors.push(w);
        if (distractors.length >= 3) break;
      }
    }
  }
  const shuffled = [...targetWords, ...distractors];
  let seed = (shift + 17) * 2654435761;
  for (let i = shuffled.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = shuffled[i]!;
    shuffled[i] = shuffled[j]!;
    shuffled[j] = tmp;
  }
  return { tokens: shuffled, answer: targetWords.join(" ") };
}

const REPLY_SCENARIOS: Record<string, { answerIndex: number; contextIndex?: number; contextEnglish?: string }> = {
  "greetings-politeness": { answerIndex: 4, contextIndex: 3 },
  "introducing-yourself": { answerIndex: 1, contextIndex: 0 },
  "eating-tea-houses": { answerIndex: 0, contextEnglish: "A server asks, “What would you like to drink?”" },
  "shopping-numbers": { answerIndex: 6, contextEnglish: "The shopkeeper wraps up the item you chose. What do you say in Tibetan?" },
  "getting-around": { answerIndex: 7, contextEnglish: "Your taxi reaches the right spot. What do you ask the driver in Tibetan?" },
  "at-a-monastery": { answerIndex: 1, contextEnglish: "You meet a monk at the monastery entrance. What do you ask in Tibetan?" },
  "making-plans": { answerIndex: 5, contextIndex: 2 },
  "weather-small-talk": { answerIndex: 3, contextEnglish: "Your host looks out at the rain and asks about the weather. What do you say in Tibetan?" },
  "health-emergencies": { answerIndex: 0, contextEnglish: "You need urgent help from someone nearby. What do you say in Tibetan?" },
  "at-a-tibetan-home": { answerIndex: 8, contextEnglish: "You are leaving after a lovely meal at a Tibetan home. What do you say to your hosts in Tibetan?" },
  "buddhism-dharma-teachings": { answerIndex: 4, contextEnglish: "The teacher invites questions after the teaching. What do you say in Tibetan?" },
  "meditation-practice": { answerIndex: 1, contextIndex: 0 },
  "retreats-offerings": { answerIndex: 6, contextEnglish: "You are learning a mantra and need guidance on reciting it. What do you ask in Tibetan?" },
  "mind-karma-reflection": { answerIndex: 3, contextEnglish: "A friend is becoming angry during a disagreement. What do you say in Tibetan?" },
  "phone-internet": { answerIndex: 5, contextEnglish: "Your host confirms that Wi-Fi is available. What do you ask next in Tibetan?" },
  "daily-routine": { answerIndex: 8, contextEnglish: "Your host is going to bed. What do you say in Tibetan?" },
  "hotels-accommodation": { answerIndex: 0, contextEnglish: "You arrive at a hotel without a reservation. What do you ask first in Tibetan?" },
};

function resolveExerciseKind(
  requestedKind: PhraseExerciseKind,
  phrase: TibetanPhrase,
  phraseIndex: number,
  listenFallback?: "match" | "translate"
): PhraseExerciseKind {
  if (requestedKind === "listen" && !hasPhraseAudio(phrase.id)) {
    return listenFallback ?? (phraseIndex % 2 === 0 ? "match" : "translate");
  }
  if (requestedKind === "order" && cleanEnglishWords(phrase.english).length < 2) return "match";
  if (requestedKind === "missing" && splitTibetanChunks(phrase.tibetan).length < 2) return "translate";
  return requestedKind;
}

export function makeExercise(
  group: PhraseGroup,
  phrase: TibetanPhrase,
  requestedKind: PhraseExerciseKind,
  idPrefix: string,
  options?: { distractorPool?: readonly TibetanPhrase[]; listenFallback?: "match" | "translate"; allowedIds?: readonly string[] }
): PhraseExercise {
  const index = Math.max(0, group.phrases.findIndex((p) => p.id === phrase.id));
  const kind = resolveExerciseKind(requestedKind, phrase, index, options?.listenFallback);
  const pool = options?.distractorPool && options.distractorPool.length >= 4 ? options.distractorPool : group.phrases;
  const audioFile = getPhraseAudioFile(phrase.id) ?? undefined;
  const base = { id: `${idPrefix}-${kind}-${phrase.id}`, kind, phraseId: phrase.id, audioFile };

  if (kind === "match") {
    return { ...base, pronunciation: phrase.pronunciation, prompt: "What does this phrase mean?", tibetanPrompt: phrase.tibetan, choices: englishChoices(pool, phrase), answer: phrase.english };
  }
  if (kind === "listen") {
    return { ...base, prompt: "Listen, then choose the meaning you hear.", audioPhraseId: phrase.id, audioFile, choices: englishChoices(pool, phrase), answer: phrase.english };
  }
  if (kind === "translate") {
    return { ...base, prompt: `How do you say “${phrase.english}” in Tibetan?`, choices: tibetanChoices(pool, phrase), answer: phrase.tibetan };
  }
  if (kind === "order") {
    const built = orderTokensWithDistractors(pool, phrase, index);
    return { ...base, pronunciation: phrase.pronunciation, prompt: "Build the English translation (ignore the extra words).", tibetanPrompt: phrase.tibetan, choices: [], tokens: built.tokens, answer: built.answer };
  }
  if (kind === "missing") {
    const chunks = splitTibetanChunks(phrase.tibetan);
    const blankIdx = index % chunks.length;
    const target = chunks[blankIdx]!;
    const blanked = chunks.map((c, i) => (i === blankIdx ? "_____" : c)).join("་").replace(/་_____/g, " _____").replace(/_____་/g, "_____ ");
    const choices = tibetanBlankChoices(pool, phrase, target);
    if (choices.length < 4) {
      return { ...base, kind: "translate", prompt: `How do you say “${phrase.english}” in Tibetan?`, choices: tibetanChoices(pool, phrase), answer: phrase.tibetan };
    }
    return { ...base, prompt: `Complete the Tibetan phrase for “${phrase.english}”.`, tibetanPrompt: blanked, choices, answer: target };
  }

  // kind === "reply" -> 4 Tibetan choices, no English or phonetic answer spoiler
  const scenario = REPLY_SCENARIOS[group.id];
  const cand = scenario ? group.phrases[scenario.answerIndex] : undefined;
  const allowed = cand && (!options?.allowedIds?.length || options.allowedIds.includes(cand.id));
  const ans = allowed ? cand : phrase;
  const ctx = allowed && scenario?.contextIndex !== undefined ? group.phrases[scenario.contextIndex] : undefined;
  const contextPhrase: TibetanPhrase = ctx
    ? { ...ctx, english: ctx.pronunciation }
    : { ...ans, id: `${ans.id}-scenario`, tibetan: "", english: (allowed ? scenario?.contextEnglish : undefined) ?? "Choose the Tibetan phrase that best fits this situation." };

  return {
    ...base,
    id: `${idPrefix}-reply-${ans.id}`,
    phraseId: ans.id,
    audioFile: getPhraseAudioFile(ans.id) ?? undefined,
    prompt: "Choose the most natural Tibetan reply.",
    contextPhrase,
    choices: tibetanChoices(pool, ans),
    answer: ans.tibetan,
  };
}

const PRACTICE_KINDS: PhraseExerciseKind[] = ["match", "listen", "order", "missing", "reply", "translate"];
const MASTERY_KINDS: PhraseExerciseKind[] = ["match", "translate", "listen"];

export function buildPracticeExercises(group: PhraseGroup, focusIds?: string[]): PhraseExercise[] {
  const pool = focusIds?.length ? group.phrases.filter((p) => focusIds.includes(p.id)) : group.phrases;
  if (pool.length === 0) return [];
  const raw = PRACTICE_KINDS.map((kind, idx) =>
    makeExercise(group, pool[idx % pool.length]!, kind, focusIds?.length ? "practice-focused" : "practice", {
      distractorPool: pool.length >= 4 ? pool : group.phrases, listenFallback: "translate", allowedIds: focusIds,
    })
  );
  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(raw, `phrases:practice:${group.id}`);
}

export function buildMasteryExercises(group: PhraseGroup, allowedIds?: string[]): PhraseExercise[] {
  const pool = allowedIds?.length ? group.phrases.filter((p) => allowedIds.includes(p.id)) : group.phrases;
  if (pool.length === 0) return [];
  const raw = pool.map((phrase, idx) =>
    makeExercise(group, phrase, MASTERY_KINDS[idx % MASTERY_KINDS.length]!, "mastery", {
      distractorPool: pool.length >= 4 ? pool : group.phrases, listenFallback: idx % 2 === 0 ? "match" : "translate", allowedIds,
    })
  );
  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(raw, `phrases:mastery:${group.id}`);
}

export function buildReviewExercises(group: PhraseGroup, phraseIds: string[]): PhraseExercise[] {
  const pool = group.phrases.filter((p) => phraseIds.includes(p.id));
  if (pool.length === 0) return [];
  const kinds: PhraseExerciseKind[] = ["match", "translate", "listen", "order"];
  const raw = pool.map((phrase, idx) =>
    makeExercise(group, phrase, kinds[idx % kinds.length]!, "review", { listenFallback: idx % 2 === 0 ? "match" : "translate" })
  );
  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(raw, `phrases:review:${group.id}`);
}

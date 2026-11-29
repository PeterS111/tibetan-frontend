// app/lib/phraseExercises.ts
// Generates all 6 phrase exercise types and orders multiple-choice boxes strictly
// via our shared deterministic engine (`app/lib/choiceOrder.ts`).
// Automatically falls back "listen" questions when native audio is not yet present.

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
  /** Phrase ID when native audio is available for listening questions */
  audioPhraseId?: string;
  /** Relative file path under /sounds/ when native audio exists */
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
  missing: "Fill in the missing word",
  reply: "Choose the best reply",
  translate: "Translate into Tibetan",
};

export function exerciseKindLabel(kind: PhraseExerciseKind): string {
  return KIND_LABELS[kind];
}

function getDistractors(
  pool: readonly TibetanPhrase[],
  phrase: TibetanPhrase,
  count = 3
): TibetanPhrase[] {
  const idx = pool.findIndex((p) => p.id === phrase.id);
  const start = idx >= 0 ? (idx + 1) % pool.length : 0;
  const out: TibetanPhrase[] = [];
  for (let i = 0; i < pool.length && out.length < count; i++) {
    const candidate = pool[(start + i) % pool.length];
    if (candidate && candidate.id !== phrase.id) {
      out.push(candidate);
    }
  }
  return out;
}

function englishChoices(
  pool: readonly TibetanPhrase[],
  phrase: TibetanPhrase
): ExerciseChoice[] {
  const correct: ExerciseChoice = {
    id: phrase.id,
    value: phrase.english,
    text: phrase.english,
  };
  const wrong: ExerciseChoice[] = getDistractors(pool, phrase, 3).map(
    (item) => ({
      id: item.id,
      value: item.english,
      text: item.english,
    })
  );
  return [correct, ...wrong];
}

function tibetanChoices(
  pool: readonly TibetanPhrase[],
  phrase: TibetanPhrase
): ExerciseChoice[] {
  const correct: ExerciseChoice = {
    id: phrase.id,
    value: phrase.tibetan,
    text: phrase.tibetan,
    tibetan: true,
    tib: phrase.tibetan,
  };
  const wrong: ExerciseChoice[] = getDistractors(pool, phrase, 3).map(
    (item) => ({
      id: item.id,
      value: item.tibetan,
      text: item.tibetan,
      tibetan: true,
      tib: item.tibetan,
    })
  );
  return [correct, ...wrong];
}

function cleanWord(word: string): string {
  return word.replace(/^["'“(]+|["'”),.!?;:]+$/g, "");
}

function missingWord(phrase: TibetanPhrase, index: number) {
  const words = phrase.english.split(/\s+/).filter(Boolean);
  const candidates = words
    .map((word, wordIndex) => ({ word: cleanWord(word), wordIndex }))
    .filter(
      ({ word }) =>
        word.length >= 4 &&
        !/^(please|thank|very|with|from|this|that|your)$/i.test(word)
    );
  return (
    candidates[index % Math.max(candidates.length, 1)] ?? {
      word: cleanWord(words[0] ?? phrase.english),
      wordIndex: 0,
    }
  );
}

function wordChoices(
  pool: readonly TibetanPhrase[],
  phrase: TibetanPhrase,
  target: string
): ExerciseChoice[] {
  const alternatives: string[] = [];
  const seen = new Set<string>([target.toLowerCase()]);

  const others = getDistractors(pool, phrase, pool.length - 1);
  for (let i = 0; i < others.length && alternatives.length < 3; i++) {
    const candidate = cleanWord(missingWord(others[i], i).word);
    if (candidate && !seen.has(candidate.toLowerCase())) {
      seen.add(candidate.toLowerCase());
      alternatives.push(candidate);
    }
  }

  return [target, ...alternatives].map((word, idx) => ({
    id: `${idx}-${word}`,
    value: word,
    text: word,
  }));
}

function orderTokens(english: string, shift: number): string[] {
  const words = english.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words;
  if (words.length === 2) return [words[1], words[0]];
  const offset = (shift % (words.length - 1)) + 1;
  return [...words.slice(offset), ...words.slice(0, offset)];
}

const REPLY_SCENARIOS: Record<
  string,
  { answerIndex: number; contextIndex?: number; contextEnglish?: string }
> = {
  "greetings-politeness": { answerIndex: 4, contextIndex: 3 },
  "introducing-yourself": { answerIndex: 1, contextIndex: 0 },
  "eating-tea-houses": {
    answerIndex: 0,
    contextEnglish: "A server asks, “What would you like to drink?”",
  },
  "shopping-numbers": {
    answerIndex: 6,
    contextEnglish:
      "The shopkeeper wraps up the item you chose. What do you say?",
  },
  "getting-around": {
    answerIndex: 7,
    contextEnglish:
      "Your taxi reaches the right spot. What do you ask the driver?",
  },
  "at-a-monastery": {
    answerIndex: 1,
    contextEnglish:
      "You meet a monk at the monastery entrance. What do you ask?",
  },
  "making-plans": { answerIndex: 5, contextIndex: 2 },
  "weather-small-talk": {
    answerIndex: 3,
    contextEnglish:
      "Your host looks out at the rain and asks about the weather. What do you say?",
  },
  "health-emergencies": {
    answerIndex: 0,
    contextEnglish:
      "You need urgent help from someone nearby. What do you say?",
  },
  "at-a-tibetan-home": {
    answerIndex: 8,
    contextEnglish:
      "You are leaving after a lovely meal at a Tibetan home. What do you say to your hosts?",
  },
  "buddhism-dharma-teachings": {
    answerIndex: 4,
    contextEnglish:
      "The teacher invites questions after the teaching. What do you say?",
  },
  "meditation-practice": {
    answerIndex: 1,
    contextIndex: 0,
  },
  "retreats-offerings": {
    answerIndex: 6,
    contextEnglish:
      "You are learning a mantra and need guidance on reciting it. What do you ask?",
  },
  "mind-karma-reflection": {
    answerIndex: 3,
    contextEnglish:
      "A friend is becoming angry during a disagreement. What do you say?",
  },
  "phone-internet": {
    answerIndex: 5,
    contextEnglish:
      "Your host confirms that Wi-Fi is available. What do you ask next?",
  },
  "daily-routine": {
    answerIndex: 8,
    contextEnglish: "Your host is going to bed. What do you say?",
  },
  "hotels-accommodation": {
    answerIndex: 0,
    contextEnglish:
      "You arrive at a hotel without a reservation. What do you ask first?",
  },
};

/**
 * Resolves the effective exercise kind.
 * If "listen" is requested for a phrase without a native audio recording in
 * PHRASE_AUDIO_MAP, it falls back seamlessly to "match" or "translate".
 */
function resolveExerciseKind(
  requestedKind: PhraseExerciseKind,
  phrase: TibetanPhrase,
  phraseIndex: number,
  listenFallback?: "match" | "translate"
): PhraseExerciseKind {
  if (requestedKind === "listen" && !hasPhraseAudio(phrase.id)) {
    if (listenFallback) return listenFallback;
    return phraseIndex % 2 === 0 ? "match" : "translate";
  }
  if (requestedKind === "order") {
    const wordCount = phrase.english.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < 2) return "match";
  }
  return requestedKind;
}

export function makeExercise(
  group: PhraseGroup,
  phrase: TibetanPhrase,
  requestedKind: PhraseExerciseKind,
  idPrefix: string,
  options?: {
    distractorPool?: readonly TibetanPhrase[];
    listenFallback?: "match" | "translate";
    allowedIds?: readonly string[];
  }
): PhraseExercise {
  const index = Math.max(
    0,
    group.phrases.findIndex((p) => p.id === phrase.id)
  );
  const kind = resolveExerciseKind(
    requestedKind,
    phrase,
    index,
    options?.listenFallback
  );
  const pool =
    options?.distractorPool && options.distractorPool.length >= 4
      ? options.distractorPool
      : group.phrases;

  const audioFile = getPhraseAudioFile(phrase.id) ?? undefined;

  const base = {
    id: `${idPrefix}-${kind}-${phrase.id}`,
    kind,
    phraseId: phrase.id,
    pronunciation: phrase.pronunciation,
    audioFile,
  };

  if (kind === "match") {
    return {
      ...base,
      prompt: "What does this phrase mean?",
      tibetanPrompt: phrase.tibetan,
      choices: englishChoices(pool, phrase),
      answer: phrase.english,
    };
  }

  if (kind === "listen") {
    return {
      ...base,
      prompt: "Listen, then choose the meaning you hear.",
      audioPhraseId: phrase.id,
      audioFile,
      choices: englishChoices(pool, phrase),
      answer: phrase.english,
    };
  }

  if (kind === "translate") {
    return {
      ...base,
      prompt: `How do you say “${phrase.english}” in Tibetan?`,
      choices: tibetanChoices(pool, phrase),
      answer: phrase.tibetan,
    };
  }

  if (kind === "order") {
    return {
      ...base,
      prompt: "Put the English words in the order of the Tibetan phrase.",
      tibetanPrompt: phrase.tibetan,
      choices: [],
      tokens: orderTokens(phrase.english, index),
      answer: phrase.english,
    };
  }

  if (kind === "missing") {
    const missing = missingWord(phrase, index);
    const words = phrase.english.split(/\s+/).filter(Boolean);
    const before = words.slice(0, missing.wordIndex).join(" ");
    const after = words.slice(missing.wordIndex + 1).join(" ");
    return {
      ...base,
      prompt: "Complete the English translation.",
      tibetanPrompt: phrase.tibetan,
      contextPhrase: {
        ...phrase,
        english: `${before}${before ? " " : ""}_____${after ? ` ${after}` : ""}`,
      },
      choices: wordChoices(pool, phrase, missing.word),
      answer: missing.word,
    };
  }

  // kind === "reply"
  const scenario = REPLY_SCENARIOS[group.id];
  const candidateAnswer = scenario
    ? group.phrases[scenario.answerIndex]
    : undefined;
  const candidateAllowed =
    candidateAnswer &&
    (!options?.allowedIds?.length ||
      options.allowedIds.includes(candidateAnswer.id));

  const answerPhrase = candidateAllowed ? candidateAnswer : phrase;
  const scenarioContextPhrase =
    candidateAllowed && scenario?.contextIndex !== undefined
      ? group.phrases[scenario.contextIndex]
      : undefined;

  const contextPhrase: TibetanPhrase =
    scenarioContextPhrase ?? {
      ...answerPhrase,
      id: `${answerPhrase.id}-scenario`,
      tibetan: "",
      english:
        (candidateAllowed ? scenario?.contextEnglish : undefined) ??
        "Choose the phrase that best fits this situation.",
    };

  return {
    ...base,
    id: `${idPrefix}-reply-${answerPhrase.id}`,
    phraseId: answerPhrase.id,
    pronunciation: answerPhrase.pronunciation,
    audioFile: getPhraseAudioFile(answerPhrase.id) ?? undefined,
    prompt: "Choose the most natural reply in this exchange.",
    contextPhrase,
    choices: englishChoices(pool, answerPhrase),
    answer: answerPhrase.english,
  };
}

const PRACTICE_KINDS: PhraseExerciseKind[] = [
  "match",
  "listen",
  "order",
  "missing",
  "reply",
  "translate",
];

const MASTERY_KINDS: PhraseExerciseKind[] = ["match", "translate", "listen"];

export function buildPracticeExercises(
  group: PhraseGroup,
  focusIds?: string[]
): PhraseExercise[] {
  const pool = focusIds?.length
    ? group.phrases.filter((p) => focusIds.includes(p.id))
    : group.phrases;

  if (pool.length === 0) return [];

  const raw = PRACTICE_KINDS.map((kind, idx) =>
    makeExercise(
      group,
      pool[idx % pool.length]!,
      kind,
      focusIds?.length ? "practice-focused" : "practice",
      {
        distractorPool: pool.length >= 4 ? pool : group.phrases,
        listenFallback: "translate",
        allowedIds: focusIds,
      }
    )
  );

  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(
    raw,
    `phrases:practice:${group.id}`
  );
}

export function buildMasteryExercises(
  group: PhraseGroup,
  allowedIds?: string[]
): PhraseExercise[] {
  const pool = allowedIds?.length
    ? group.phrases.filter((p) => allowedIds.includes(p.id))
    : group.phrases;

  if (pool.length === 0) return [];

  const raw = pool.map((phrase, idx) =>
    makeExercise(
      group,
      phrase,
      MASTERY_KINDS[idx % MASTERY_KINDS.length]!,
      "mastery",
      {
        distractorPool: pool.length >= 4 ? pool : group.phrases,
        listenFallback: idx % 2 === 0 ? "match" : "translate",
        allowedIds,
      }
    )
  );

  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(
    raw,
    `phrases:mastery:${group.id}`
  );
}

export function buildReviewExercises(
  group: PhraseGroup,
  phraseIds: string[]
): PhraseExercise[] {
  const pool = group.phrases.filter((p) => phraseIds.includes(p.id));
  if (pool.length === 0) return [];

  const kinds: PhraseExerciseKind[] = ["match", "translate", "listen", "order"];
  const raw = pool.map((phrase, idx) =>
    makeExercise(group, phrase, kinds[idx % kinds.length]!, "review", {
      listenFallback: idx % 2 === 0 ? "match" : "translate",
    })
  );

  return applyDeterministicChoiceOrder<ExerciseChoice, PhraseExercise>(
    raw,
    `phrases:review:${group.id}`
  );
}

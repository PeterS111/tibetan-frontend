// app/lib/storyLearning.ts
// Browser-saved story lesson progress (6 sections) and Leitner Box 1–5 vocabulary review.
// Kept apart from lesson and phrase records. Comprehension results stay in storyQuiz.ts.

import { STORIES } from "@/app/data/stories";
import { getLesson, vocabKey, type VocabItem } from "@/app/data/storyLessons";

export const STORY_SECTIONS = [
  "read",
  "words",
  "grammar",
  "comprehension",
  "exercises",
  "mastery",
] as const;

export type StorySection = (typeof STORY_SECTIONS)[number];

export type StoryLearning = {
  started: boolean;
  done: StorySection[];
  last?: StorySection;
  mastery?: { best: number; passed: boolean; attempts: number };
};

export type WordRecord = {
  learned: boolean;
  difficult: boolean;
  box: number;
  due: number;
  misses: number;
};

export type StoryLearningStore = {
  stories: Record<string, StoryLearning>;
  words: Record<string, WordRecord>;
};

export const STORY_LEARNING_STORAGE_KEY = "loplao:story-learning";
export const STORY_LEARNING_EVENT = "loplao:story-learning";

const DAY_MS = 86_400_000;

/** Days until the next review for each Leitner box (1–5). */
export const REVIEW_INTERVALS = [0, 1, 3, 7, 14, 30];

function read(): StoryLearningStore {
  if (typeof window === "undefined") return { stories: {}, words: {} };
  try {
    const raw = window.localStorage.getItem(STORY_LEARNING_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<StoryLearningStore>) : {};
    return {
      stories: parsed.stories ?? {},
      words: parsed.words ?? {},
    };
  } catch {
    return { stories: {}, words: {} };
  }
}

function write(store: StoryLearningStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORY_LEARNING_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(STORY_LEARNING_EVENT));
  } catch {
    // storage unavailable
  }
}

export function readLearning(): StoryLearningStore {
  return read();
}

export function markSection(
  slug: string,
  section: StorySection,
  done = false
): StoryLearning {
  const s = read();
  const rec: StoryLearning = s.stories[slug] ?? { started: false, done: [] };
  rec.started = true;
  rec.last = section;
  if (done && !rec.done.includes(section)) {
    rec.done = [...rec.done, section];
  }
  s.stories[slug] = rec;
  write(s);
  return rec;
}

export function saveMastery(
  slug: string,
  percent: number,
  passMark: number
): StoryLearning {
  const s = read();
  const rec: StoryLearning = s.stories[slug] ?? { started: true, done: [] };
  const prev = rec.mastery;
  rec.mastery = {
    best: Math.max(prev?.best ?? 0, percent),
    passed: (prev?.passed ?? false) || percent >= passMark,
    attempts: (prev?.attempts ?? 0) + 1,
  };
  if (!rec.done.includes("mastery") && rec.mastery.passed) {
    rec.done = [...rec.done, "mastery"];
  }
  rec.started = true;
  s.stories[slug] = rec;
  write(s);
  return rec;
}

const blankWord = (): WordRecord => ({
  learned: false,
  difficult: false,
  box: 0,
  due: 0,
  misses: 0,
});

export function setWordFlag(
  key: string,
  flag: "learned" | "difficult",
  value: boolean,
  now = Date.now()
): WordRecord {
  const s = read();
  const w = s.words[key] ?? blankWord();
  w[flag] = value;
  if (flag === "learned" && value && w.box === 0) {
    w.box = 1;
    w.due = now + (REVIEW_INTERVALS[1] ?? 1) * DAY_MS;
  }
  s.words[key] = w;
  write(s);
  return w;
}

/** Leitner step: right moves a word up a box, wrong sends it back to box 1, due now. */
export function nextWordState(
  w: WordRecord,
  correct: boolean,
  now: number
): WordRecord {
  if (correct) {
    const box = Math.min(5, Math.max(1, w.box + 1));
    return {
      ...w,
      box,
      learned: true,
      due: now + (REVIEW_INTERVALS[box] ?? 30) * DAY_MS,
    };
  }
  return { ...w, box: 1, misses: w.misses + 1, due: now };
}

export function recordWordAnswer(
  key: string,
  correct: boolean,
  now = Date.now()
): void {
  const s = read();
  s.words[key] = nextWordState(s.words[key] ?? blankWord(), correct, now);
  write(s);
}

export type LibraryWord = VocabItem & {
  key: string;
  slug: string;
  storyTitle: string;
};

/**
 * Returns key words across all stories (or filtered to `accessibleSlugs` when provided).
 */
export function allStoryWords(accessibleSlugs?: readonly string[]): LibraryWord[] {
  const allowed = accessibleSlugs ? new Set(accessibleSlugs) : null;
  return STORIES.filter((st) => !allowed || allowed.has(st.slug)).flatMap((st) =>
    getLesson(st.slug).vocab.map((v) => ({
      ...v,
      key: vocabKey(st.slug, v.bo),
      slug: st.slug,
      storyTitle: st.englishTitle,
    }))
  );
}

/**
 * Words due today: anything studied whose due time has passed, plus difficult words.
 * Optionally scoped to a pre-filtered word list (e.g. entitled stories).
 */
export function dueWords(
  words: Record<string, WordRecord>,
  now = Date.now(),
  sourceWords?: LibraryWord[]
): LibraryWord[] {
  const list = sourceWords ?? allStoryWords();
  return list.filter((w) => {
    const r = words[w.key];
    if (!r) return false;
    return (r.box > 0 && r.due <= now) || r.difficult;
  });
}

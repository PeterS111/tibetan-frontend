// app/lib/culturalThemeData.ts
// Server- & client-safe Theme Mastery Check definitions and exercise builders.

import type { StoryExercise } from "@/app/lib/storyExercises";
import {
  CULTURAL_CATEGORIES,
  CULTURAL_LISTS,
  type CulturalCategory,
  type CulturalList,
} from "@/app/data/culturalLists";
import { choiceExercise, orderCulturalExercises } from "@/app/lib/culturalExercises";

export const THEME_CHECK_LENGTH = 40;
export const GRAND_CHECK_ID = "grand";

export interface ThemeCheck {
  id: string;
  title: string;
  tibetan: string;
  category: CulturalCategory | null;
  lists: CulturalList[];
  questionCount: number;
}

const TIBETAN: Record<CulturalCategory, string> = {
  "Core Philosophy": "ལྟ་གྲུབ་ཀྱི་འཇུག་ངོགས།",
  "Symbols & Art": "རྟགས་དང་སྒྱུ་རྩལ།",
  "Time & Cosmos": "དུས་དང་འཇིག་རྟེན།",
  "Lineage & Figures": "བརྒྱུད་པ་དང་མི་སྣ།",
  "Everyday Culture": "ཉིན་རེའི་རིག་གཞུང་།",
};

export const themeSlug = (category: CulturalCategory) =>
  category
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export const THEME_CHECKS: ThemeCheck[] = CULTURAL_CATEGORIES.map((category) => {
  const lists = CULTURAL_LISTS.filter((list) => list.category === category);
  const items = lists.reduce((total, list) => total + list.items.length, 0);
  return {
    id: themeSlug(category),
    title: category,
    tibetan: TIBETAN[category],
    category,
    lists,
    questionCount: Math.min(THEME_CHECK_LENGTH, items),
  };
});

export const GRAND_CHECK: ThemeCheck = {
  id: GRAND_CHECK_ID,
  title: "Grand Treasury Check",
  tibetan: "གྲངས་འདྲེན་གྱི་མཛོད་ཆེན།",
  category: null,
  lists: CULTURAL_LISTS,
  questionCount: CULTURAL_LISTS.length,
};

export const ALL_THEME_CHECKS: ThemeCheck[] = [...THEME_CHECKS, GRAND_CHECK];

export function getThemeCheck(id: string): ThemeCheck | undefined {
  return id === GRAND_CHECK_ID
    ? GRAND_CHECK
    : THEME_CHECKS.find((check) => check.id === id);
}

export function themeCheckForList(list: CulturalList): ThemeCheck {
  return (
    THEME_CHECKS.find((check) => check.category === list.category) ??
    THEME_CHECKS[0]
  );
}

/** Round-robin across lists so every list (short ones included) appears before any repeats. */
export function selectThemeItems(check: ThemeCheck) {
  const picks: { list: CulturalList; index: number }[] = [];
  const offset = check.id.length;
  let round = 0;
  while (picks.length < check.questionCount) {
    let added = false;
    for (const list of check.lists) {
      if (picks.length >= check.questionCount) break;
      if (round >= list.items.length) continue;
      picks.push({ list, index: (round + offset) % list.items.length });
      added = true;
    }
    if (!added) break;
    round += 1;
  }
  return picks;
}

export function buildThemeCheck(check: ThemeCheck): StoryExercise[] {
  return orderCulturalExercises(
    selectThemeItems(check).map(({ list, index }, position) =>
      choiceExercise(
        list,
        list.items[index],
        index,
        position % 2 === 0 ? "translate" : "meaning",
        `theme-${check.id}`
      )
    ),
    `cultural-theme-check:${check.id}`
  );
}

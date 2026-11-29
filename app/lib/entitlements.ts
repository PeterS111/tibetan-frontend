// app/lib/entitlements.ts
// Pure entitlement helpers for Loplao Phrases & Stories (ready for Phase 4 Premium).
// Phrases free tier: First 5 phrases in Topic 1 (Greetings & Politeness).
// Stories free tier: Story 1 ("stone-lion" — The Stone Lion Opens His Mouth) across all 6 tabs.
// Full access: Approved Developers (now) + Loplao Premium subscribers (Phase 4).

import type { PhraseGroup, TibetanPhrase } from "@/app/data/phrases";

// ---------------- Phrases ----------------

export const FREE_PHRASE_TOPIC_ID = "greetings-politeness";
export const FREE_PHRASE_COUNT = 5;

export const FREE_PHRASE_IDS = new Set<string>([
  "greetings-01",
  "greetings-02",
  "greetings-03",
  "greetings-04",
  "greetings-05",
]);

export function isPhraseFree(phraseId: string): boolean {
  return FREE_PHRASE_IDS.has(phraseId);
}

export function isTopicFreePreview(groupId: string): boolean {
  return groupId === FREE_PHRASE_TOPIC_ID;
}

export function canAccessPhrase(
  phraseId: string,
  hasFullAccess: boolean
): boolean {
  return hasFullAccess || isPhraseFree(phraseId);
}

export function canAccessTopic(
  groupId: string,
  hasFullAccess: boolean
): boolean {
  return hasFullAccess || isTopicFreePreview(groupId);
}

export function canAccessLibraryModes(hasFullAccess: boolean): boolean {
  return hasFullAccess;
}

export function getAccessiblePhrases(
  group: PhraseGroup,
  hasFullAccess: boolean
): TibetanPhrase[] {
  if (hasFullAccess) return group.phrases;
  return group.phrases.filter((p) => isPhraseFree(p.id));
}

export function countLockedPhrasesInGroup(
  group: PhraseGroup,
  hasFullAccess: boolean
): number {
  if (hasFullAccess) return 0;
  return group.phrases.filter((p) => !isPhraseFree(p.id)).length;
}

// ---------------- Stories ----------------

export const FREE_PREVIEW_STORY_SLUGS = ["stone-lion"] as const;

const FREE_STORY_SLUG_SET = new Set<string>(FREE_PREVIEW_STORY_SLUGS);

export function isStoryFree(slug: string): boolean {
  return FREE_STORY_SLUG_SET.has(slug);
}

export function canAccessStory(
  slug: string,
  hasFullAccess: boolean
): boolean {
  return hasFullAccess || isStoryFree(slug);
}

export function getAccessibleStorySlugs(
  slugs: readonly string[],
  hasFullAccess: boolean
): string[] {
  if (hasFullAccess) return [...slugs];
  return slugs.filter((s) => isStoryFree(s));
}

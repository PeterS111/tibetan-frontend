// hooks/useEntitlements.ts
"use client";

import { useMemo } from "react";
import { useDevBypass } from "@/hooks/useDevBypass";
import type { PhraseGroup, TibetanPhrase } from "@/app/data/phrases";
import {
  canAccessLibraryModes,
  canAccessPhrase,
  canAccessTopic,
  countLockedPhrasesInGroup,
  getAccessiblePhrases,
} from "@/app/lib/entitlements";

export function useEntitlements() {
  const { isDevUnlocked, isChecking } = useDevBypass();

  // Phase 4 hook point: wire unified Loplao Premium Stripe subscription status here.
  const isPremium = false;
  const hasFullPhraseAccess = isDevUnlocked || isPremium;

  return useMemo(
    () => ({
      isDevUnlocked,
      isPremium,
      isChecking,
      hasFullPhraseAccess,
      canUseAllTopicModes: canAccessLibraryModes(hasFullPhraseAccess),
      isPhraseUnlocked: (phraseId: string) =>
        canAccessPhrase(phraseId, hasFullPhraseAccess),
      isTopicUnlocked: (groupId: string) =>
        canAccessTopic(groupId, hasFullPhraseAccess),
      getVisiblePhrases: (group: PhraseGroup): TibetanPhrase[] =>
        getAccessiblePhrases(group, hasFullPhraseAccess),
      getLockedPhraseCount: (group: PhraseGroup): number =>
        countLockedPhrasesInGroup(group, hasFullPhraseAccess),
    }),
    [isDevUnlocked, isPremium, isChecking, hasFullPhraseAccess]
  );
}

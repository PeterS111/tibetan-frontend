// hooks/useLessonProgress.ts
import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useDevBypass } from "@/hooks/useDevBypass";
import {
  WEB_VOCAB_STEP_INDEX,
  recordLessonVocabulary,
} from "@/app/data/vocabCatalog";

export interface MarkCompleteOptions {
  autoExpandNext?: boolean;
  markAllUpTo?: boolean;
}

export function useLessonProgress(totalSteps: number, bypassAmount: number = 0) {
  const { isDevUnlocked } = useDevBypass();
  const [unlockedStep, setUnlockedStep] = useState<number>(0);
  const [actualProgress, setActualProgress] = useState<number>(0);
  const [expandedStep, setExpandedStep] = useState<number>(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [lessonId, setLessonId] = useState<number>(1);

  const { getToken, isLoaded, isSignedIn } = useAuth();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

  const safeGetToken = useCallback(async () => {
    if (typeof window !== "undefined" && window.location.hostname === "10.0.2.2") {
      return null;
    }
    try {
      return await Promise.race([
        getToken(),
        new Promise<null>((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1500)),
      ]);
    } catch {
      return null;
    }
  }, [getToken]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const match = window.location.pathname.match(/lessons\/(\d+)/);
    const id = match ? parseInt(match[1], 10) : 1;
    setLessonId(id);

    const localProgress = parseInt(localStorage.getItem(`tibetan_lesson_${id}_progress`) || "0", 10);

    const applyProgress = (stepValue: number) => {
      const clampedStep = Math.min(Math.max(stepValue, 0), totalSteps);
      setActualProgress(clampedStep);
      const finalStep = isDevUnlocked ? (bypassAmount || totalSteps) : clampedStep;
      setUnlockedStep(finalStep);

      const completedSet = new Set<number>();
      for (let i = 0; i < clampedStep; i++) {
        completedSet.add(i);
      }

      setCompleted(completedSet);
      setExpandedStep(Math.min(clampedStep, totalSteps - 1));
    };

    applyProgress(localProgress);

    if (!isLoaded || !isSignedIn) return;

    const fetchServerProgress = async () => {
      try {
        const token = await safeGetToken();
        if (!token) return;

        const res = await fetch(`${apiUrl}/api/lesson-progress?module_id=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        const serverProgress =
          typeof data.unlocked_step === "number"
            ? data.unlocked_step
            : parseInt(String(data.unlocked_step).replace(/\D/g, ""), 10) || 0;

        const bestProgress = Math.max(localProgress, serverProgress);
        if (bestProgress > localProgress) {
          applyProgress(bestProgress);
          localStorage.setItem(`tibetan_lesson_${id}_progress`, bestProgress.toString());
        }
      } catch (err) {
        console.error("Failed to load progress from server", err);
      }
    };

    fetchServerProgress();
  }, [totalSteps, bypassAmount, isLoaded, isSignedIn, safeGetToken, apiUrl, isDevUnlocked]);

  useEffect(() => {
    setUnlockedStep(isDevUnlocked ? (bypassAmount || totalSteps) : actualProgress);
  }, [isDevUnlocked, bypassAmount, totalSteps, actualProgress]);

  const progressPercent = Math.round((Math.min(completed.size, totalSteps) / totalSteps) * 100);

  const toggleStep = useCallback(
    (index: number) => {
      if (isDevUnlocked || index <= unlockedStep || completed.has(index)) {
        setExpandedStep((prev) => (prev === index ? -1 : index));
      }
    },
    [isDevUnlocked, unlockedStep, completed]
  );

  const markComplete = useCallback(
    async (index: number, recordVocabOverride?: boolean, options?: MarkCompleteOptions) => {
      const autoExpandNext = options?.autoExpandNext ?? true;
      const markAllUpTo = options?.markAllUpTo ?? false;

      const nextSet = new Set(completed);
      if (markAllUpTo) {
        for (let i = 0; i <= index; i++) {
          nextSet.add(i);
        }
      } else {
        nextSet.add(index);
      }
      setCompleted(nextSet);

      const nextIndex = index + 1;
      const progressToSave = Math.min(totalSteps, Math.max(nextIndex, nextSet.size));

      if (autoExpandNext && nextIndex < totalSteps) {
        setExpandedStep(nextIndex);
      }
      if (progressToSave > unlockedStep) setUnlockedStep(progressToSave);
      if (progressToSave > actualProgress) setActualProgress(progressToSave);

      if (typeof window !== "undefined") {
        const currentLocal = parseInt(
          localStorage.getItem(`tibetan_lesson_${lessonId}_progress`) || "0",
          10
        );
        if (progressToSave > currentLocal) {
          localStorage.setItem(`tibetan_lesson_${lessonId}_progress`, progressToSave.toString());
        }
      }

      const shouldRecordVocab =
        recordVocabOverride !== undefined
          ? recordVocabOverride
          : WEB_VOCAB_STEP_INDEX[lessonId] === index;

      try {
        const token = await safeGetToken();
        if (token) {
          const formData = new FormData();
          formData.append("module_id", lessonId.toString());
          formData.append("unlocked_step", progressToSave.toString());

          await fetch(`${apiUrl}/api/update-lesson-progress`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          });

          if (shouldRecordVocab) {
            recordLessonVocabulary(lessonId, token).catch(() => {});
          }
        }
      } catch (e) {
        console.warn("Failed to save progress to server, but local progress is saved.", e);
      } finally {
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("loplao:progress-updated", {
              detail: { moduleId: lessonId, unlockedStep: progressToSave },
            })
          );
        }
      }
    },
    [completed, unlockedStep, actualProgress, lessonId, safeGetToken, apiUrl, totalSteps]
  );

  const statusOf = useCallback(
    (i: number): "done" | "current" | "upcoming" => {
      if (completed.has(i)) return "done";
      if (i === expandedStep) return "current";
      return "upcoming";
    },
    [completed, expandedStep]
  );

  return {
    unlockedStep,
    expandedStep,
    setExpandedStep,
    completed,
    progressPercent,
    toggleStep,
    markComplete,
    statusOf,
  };
}

// app/dashboard/progress/page.tsx
"use client";

import { useUser, useAuth } from "@clerk/clerk-react";
import { useEffect, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { usePlatform } from "@/hooks/usePlatform";

import { WebProgress } from "@/app/components/dashboard/WebProgress";
import { MobileProgress } from "@/app/components/dashboard/MobileProgress";
import { FALLBACK_MODULES, mergeWithFallbackModules } from "@/app/data/syllabus";
import { syncLearnedWordsIfNeeded } from "@/app/data/vocabCatalog";
import {
  CertificateRecord,
  LearnedWordRecord,
} from "@/app/lib/progressSummary";

export default function ProgressHubRouter() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { isNative } = usePlatform();

  const [profile, setProfile] = useState<any>({});
  const [modules, setModules] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [learnedWords, setLearnedWords] = useState<LearnedWordRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(
    async (isInitial: boolean) => {
      if (!isLoaded) return;
      if (!user) {
        setModules(FALLBACK_MODULES);
        setLoading(false);
        return;
      }

      try {
        const token = await Promise.race([
          getToken(),
          new Promise<null>((_, reject) =>
            setTimeout(() => reject(new Error("Token timeout")), 4500)
          ),
        ]);
        if (!token) {
          if (isInitial) {
            setModules(FALLBACK_MODULES);
            setLoading(false);
          }
          return;
        }

        const headers = { Authorization: `Bearer ${token}` };
        const [progRes, certRes, wordsRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/progress?user_id=${user.id}`, {
            headers,
          }).catch(() => null),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/certificates`, {
            headers,
          }).catch(() => null),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/learned-words`, {
            headers,
          }).catch(() => null),
        ]);

        let loadedModules = FALLBACK_MODULES;
        let loadedProfile: any = {};
        let learnedWordModules: number[] | undefined;

        if (progRes && progRes.ok) {
          const data = await progRes.json();
          loadedModules =
            data.modules && data.modules.length > 0
              ? mergeWithFallbackModules(data.modules)
              : FALLBACK_MODULES;
          loadedProfile = data.profile || {};
          learnedWordModules = data?.learned_word_modules;
        }

        setProfile(loadedProfile);
        setModules(loadedModules);

        if (certRes && certRes.ok) {
          const cData = await certRes.json();
          if (Array.isArray(cData?.certificates)) {
            setCertificates(cData.certificates);
          }
        }

        if (wordsRes && wordsRes.ok) {
          const wData = await wordsRes.json();
          if (Array.isArray(wData?.words)) {
            setLearnedWords(wData.words);
          }
        }

        const initialWords = Number(loadedProfile.words_known) || 0;
        syncLearnedWordsIfNeeded({
          userId: user.id,
          modules: loadedModules,
          learnedWordModules,
          currentWordsKnown: initialWords,
          token,
        }).then((syncedCount) => {
          if (syncedCount !== initialWords) {
            setProfile((prev: any) => ({ ...prev, words_known: syncedCount }));
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/learned-words`, {
              headers,
            })
              .then((r) => (r.ok ? r.json() : null))
              .then((wData) => {
                if (wData && Array.isArray(wData.words)) {
                  setLearnedWords(wData.words);
                }
              })
              .catch(() => {});
          }
        });
      } catch {
        if (isInitial) setModules(FALLBACK_MODULES);
      } finally {
        setLoading(false);
      }
    },
    [user, isLoaded, getToken]
  );

  useEffect(() => {
    const safetyTimer = setTimeout(() => {
      setLoading((curr) => {
        if (curr) {
          setModules((prev) => (prev.length > 0 ? prev : FALLBACK_MODULES));
        }
        return false;
      });
    }, 5500);

    loadAll(true).finally(() => clearTimeout(safetyTimer));

    const onUpdated = () => {
      loadAll(false);
    };
    if (typeof window !== "undefined") {
      window.addEventListener("loplao:progress-updated", onUpdated);
    }
    return () => {
      clearTimeout(safetyTimer);
      if (typeof window !== "undefined") {
        window.removeEventListener("loplao:progress-updated", onUpdated);
      }
    };
  }, [loadAll]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 size={40} className="animate-spin text-brand" />
      </div>
    );
  }

  const visibleModules = [...modules].sort(
    (a, b) => Number(a.module_id) - Number(b.module_id)
  );

  const mergedModules = visibleModules.map((m) => {
    const modId = Number(m.module_id);
    let serverScores: Record<string, any> = {};

    if (typeof m.mastery_scores === "string") {
      try {
        serverScores = JSON.parse(m.mastery_scores);
      } catch {}
    } else if (m.mastery_scores && typeof m.mastery_scores === "object") {
      serverScores = m.mastery_scores;
    }

    let localScores: Record<string, any> = {};
    if (typeof window !== "undefined") {
      try {
        localScores = JSON.parse(
          localStorage.getItem(`tibetan_mastery_scores_mod_${modId}`) || "{}"
        );
      } catch {}
    }

    const combinedScores: Record<string, any> = { ...localScores };
    for (const [title, sData] of Object.entries(serverScores)) {
      const sScore =
        typeof sData === "object" && sData !== null
          ? sData.score ?? 0
          : Number(sData) || 0;
      const lData = combinedScores[title];
      const lScore =
        typeof lData === "object" && lData !== null
          ? lData.score ?? -1
          : Number(lData) || -1;

      if (sScore >= lScore) {
        combinedScores[title] = sData;
      }
    }

    return {
      ...m,
      mastery_scores: combinedScores,
    };
  });

  if (isNative) {
    return (
      <MobileProgress
        profile={profile}
        modules={mergedModules}
        certificates={certificates}
        learnedWords={learnedWords}
      />
    );
  }

  return (
    <WebProgress
      profile={profile}
      modules={mergedModules}
      certificates={certificates}
      learnedWords={learnedWords}
    />
  );
}

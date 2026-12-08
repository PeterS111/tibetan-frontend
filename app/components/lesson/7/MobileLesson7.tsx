// app/components/lesson/7/MobileLesson7.tsx
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/clerk-react";
import { Award, ArrowRight } from "lucide-react";
import { MobileStepPlayer } from "../MobileStepPlayer";
import QuizModule from "@/app/components/QuizModule";
import { useAudio } from "@/hooks/useAudio";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useDevBypass } from "@/hooks/useDevBypass";
import { generateCapstoneQuiz, SKILLS } from "@/app/data/lesson7";

export function MobileLesson7() {
  const router = useRouter();
  const { getToken } = useAuth();
  const { playAudio, stopAudio, playErrorBeep, playingItem } = useAudio();
  const { isDevUnlocked, refreshProgress } = useDevBypass();
  const { markComplete } = useLessonProgress(3);

  const totalSteps = 3;
  const MODULE_ID = 7;

  const [currentStep, setCurrentStep] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`tibetan_mobile_lesson_${MODULE_ID}_step`);
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < totalSteps) return parsed;
      }
    }
    return 0;
  });

  // Final mobile step (index 2) maps to web step index 2 -> unlocked_step = 3 (completed!)
  const webStepMap = [0, 0, 2];

  const quizQuestions = useMemo(() => generateCapstoneQuiz(), []);

  const [bestScore, setBestScore] = useState<number | null>(null);
  const [hasPassed, setHasPassed] = useState(false);
  const [certId, setCertId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (typeof window !== "undefined") {
      try {
        const scoreKeys = [
          "tibetan_quiz_best_7",
          "tibetan_capstone_best_score",
          "tibetan_lesson_7_best_score",
          "quiz_best_7",
        ];
        for (const key of scoreKeys) {
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const parsed = Number(raw);
          if (!isNaN(parsed) && parsed >= 0 && parsed <= 100) {
            setBestScore((prev) => (prev !== null ? Math.max(prev, Math.round(parsed)) : Math.round(parsed)));
            if (parsed >= 80) setHasPassed(true);
          }
        }

        const masteryRaw = localStorage.getItem("tibetan_mastery_scores_mod_7");
        if (masteryRaw) {
          const masteryParsed = JSON.parse(masteryRaw);
          const candidateScores: number[] = [];
          if (typeof masteryParsed === "number") {
            candidateScores.push(masteryParsed);
          } else if (masteryParsed && typeof masteryParsed === "object") {
            for (const val of Object.values(masteryParsed as Record<string, unknown>)) {
              if (typeof val === "number") {
                candidateScores.push(val);
              } else if (val && typeof val === "object") {
                const obj = val as Record<string, unknown>;
                const pct =
                  typeof obj.percentage === "number"
                    ? obj.percentage
                    : typeof obj.score === "number" && typeof obj.total === "number" && obj.total > 0
                      ? (obj.score / obj.total) * 100
                      : typeof obj.best === "number"
                        ? obj.best
                        : null;
                if (pct !== null) candidateScores.push(pct);
              }
            }
          }
          for (const s of candidateScores) {
            if (!isNaN(s) && s >= 0 && s <= 100) {
              const rounded = Math.round(s);
              setBestScore((prev) => (prev !== null ? Math.max(prev, rounded) : rounded));
              if (rounded >= 80) setHasPassed(true);
            }
          }
        }
      } catch {
        // Ignore localStorage read errors
      }
    }

    const fetchCertificate = async () => {
      try {
        const token = await getToken();
        if (!token || cancelled) return;
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
        const res = await fetch(`${apiUrl}/api/certificates`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.certificates)
            ? data.certificates
            : data && typeof data === "object" && (data.certificate_id || data.certificateId || data.id)
              ? [data]
              : [];
        const cert = list[0] as Record<string, unknown> | undefined;
        if (!cert || cancelled) return;

        const idVal = cert.certificate_id ?? cert.certificateId ?? cert.code ?? cert.id;
        if (idVal) {
          setCertId(String(idVal));
          setHasPassed(true);
        }
        const scoreVal = cert.score ?? cert.best_score ?? cert.percentage;
        if (typeof scoreVal === "number" && !isNaN(scoreVal)) {
          const rounded = Math.round(scoreVal);
          setBestScore((prev) => (prev !== null ? Math.max(prev, rounded) : rounded));
          if (rounded >= 80) setHasPassed(true);
        }
      } catch {
        // Silently ignore if certificates endpoint is unavailable
      }
    };

    fetchCertificate();
    return () => {
      cancelled = true;
    };
  }, [getToken]);

  const handleCapstoneComplete = useCallback(
    async (score: number, total: number) => {
      const pct = total > 0 ? Math.round((score / total) * 100) : 0;
      setBestScore((prev) => (prev !== null ? Math.max(prev, pct) : pct));
      if (typeof window !== "undefined" && total > 0) {
        try {
          const existing = Number(localStorage.getItem("tibetan_quiz_best_7") || "0");
          if (isNaN(existing) || pct > existing) {
            localStorage.setItem("tibetan_quiz_best_7", String(pct));
          }
        } catch {
          // Ignore localStorage write errors
        }
      }
      const passed = (total > 0 && score / total >= 0.8) || isDevUnlocked;
      if (passed) {
        setHasPassed(true);
        await markComplete(2, false, { markAllUpTo: true, autoExpandNext: false });
        if (typeof window !== "undefined") {
          localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, "0");
        }
        setTimeout(() => {
          refreshProgress();
        }, 500);
      }
    },
    [isDevUnlocked, markComplete, refreshProgress]
  );

  const handleNext = () => {
    stopAudio();
    const currentWebStep = webStepMap[currentStep];
    if (currentStep < totalSteps - 1) {
      markComplete(currentWebStep, false, { autoExpandNext: false });
      const next = currentStep + 1;
      setCurrentStep(next);
      if (typeof window !== "undefined") {
        localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, next.toString());
        localStorage.setItem("tibetan_last_active_lesson", MODULE_ID.toString());
      }
    } else {
      markComplete(2, false, { markAllUpTo: true, autoExpandNext: false });
      if (typeof window !== "undefined") {
        localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, "0");
      }
      router.push("/dashboard/certificate");
    }
  };

  const handlePrevious = () => {
    stopAudio();
    if (currentStep > 0) {
      const prev = currentStep - 1;
      setCurrentStep(prev);
      if (typeof window !== "undefined") {
        localStorage.setItem(`tibetan_mobile_lesson_${MODULE_ID}_step`, prev.toString());
        localStorage.setItem("tibetan_last_active_lesson", MODULE_ID.toString());
      }
    }
  };

  const handleClose = () => {
    stopAudio();
    router.push("/dashboard/lessons?hub=beginner-1");
  };

  const stepTitles = [
    "Welcome to the Capstone",
    "What you'll be tested on",
    "The assessment",
  ];

  const stepTibetanTitles: (string | undefined)[] = [
    undefined,
    "སྤྱི་བཤད།",
    "རྒྱུགས་སྤྲོད།",
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="pb-4">
            <div className="bg-surface rounded-[1.5rem] border border-border-subtle shadow-sm overflow-hidden">
              <div className="w-full h-40 sm:h-48 bg-surface-muted overflow-hidden relative">
                <img
                  src="/07_final_assessment.jpg"
                  alt="Capstone Assessment Hero Scene"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="p-5 pt-5">
                <h2 className="font-serif text-[26px] leading-tight font-bold text-ink mb-1">
                  Capstone Assessment
                </h2>
                <div className="font-tibetan text-xl text-ink-light mb-4">
                  མཐའ་མའི་རྒྱུགས་སྤྲོད།
                </div>
                <p className="text-[13.5px] leading-relaxed text-ink/80 mb-3.5">
                  Bring together everything from Beginner 1 — consonants, vowels, stacks, prefixes, and suffixes. Pass with 80% or higher to earn your course certificate.
                </p>

                <hr className="border-border-subtle mb-3.5" />

                <div className="grid grid-cols-3 divide-x divide-border-subtle text-center py-0.5">
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">10</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Sections</div>
                  </div>
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">60</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">Questions</div>
                  </div>
                  <div className="px-2">
                    <div className="font-serif text-2xl text-ink">80%</div>
                    <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-0.5">To Pass</div>
                  </div>
                </div>
              </div>
            </div>

            {(hasPassed || certId || bestScore !== null) && (
              <div className="mt-4 bg-surface rounded-[1.5rem] border border-border-subtle shadow-sm p-5">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-brand/10 text-brand-dark flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-brand-dark">
                        {hasPassed || certId ? "Capstone Passed" : "Previous Attempt"}
                      </div>
                      <div className="font-serif text-[17px] font-bold text-ink leading-snug">
                        {hasPassed || certId ? "Certificate Earned" : "Keep Going"}
                      </div>
                    </div>
                  </div>
                  {bestScore !== null && (
                    <div className="text-right shrink-0">
                      <div className="font-serif text-2xl font-bold text-ink leading-none">{bestScore}%</div>
                      <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold mt-1">Best Score</div>
                    </div>
                  )}
                </div>

                {certId && (
                  <div className="mb-3.5 px-3 py-2 rounded-xl bg-surface-muted border border-border-subtle flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">Certificate ID</span>
                    <span className="font-mono text-[12px] font-semibold text-ink truncate">{certId}</span>
                  </div>
                )}

                {hasPassed || certId ? (
                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => router.push("/dashboard/certificate")}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
                    >
                      <Award className="w-4 h-4" />
                      View &amp; Print Certificate
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push("/dashboard/lessons/8")}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-muted border border-border-subtle text-ink text-[13.5px] font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition"
                    >
                      Continue to Beginner 2
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <p className="text-[13px] text-ink-light leading-relaxed">
                    Score 80% or higher to earn your Beginner 1 certificate. You can retake the assessment as many times as you need.
                  </p>
                )}
              </div>
            )}
          </div>
        );

      case 1:
        return (
          <div className="space-y-4 pb-6">
            <div className="bg-surface rounded-[1.5rem] p-6 sm:p-7 shadow-sm border border-border-subtle">
              <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand-dark mb-6">
                10 Assessment Sections
              </div>

              <div className="space-y-4">
                {SKILLS.map((s, idx) => (
                  <div
                    key={s.num}
                    className={`flex flex-col gap-1 ${idx !== 0 ? "pt-3.5 border-t border-border-subtle/70" : ""}`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                      SECTION {s.num}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-brand shrink-0"></span>
                      <span className="font-serif text-[16px] font-bold text-ink leading-snug">
                        {s.title}
                      </span>
                    </div>
                    <p className="text-[13px] text-ink-light leading-relaxed pl-5">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-muted rounded-[1.5rem] p-5 border border-border-subtle shadow-sm">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-2">Assessment Rules</div>
              <p className="text-[14px] text-ink/85 leading-relaxed">
                Immediate feedback is given after each question. Unlimited retakes are available — your best score is kept, and passing unlocks your certificate permanently.
              </p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="pb-6">
            <QuizModule
              moduleId={7}
              title="Capstone Assessment"
              intro="60 questions drawn across all six units. Take your time — accuracy matters more than speed."
              questions={quizQuestions}
              playAudio={playAudio}
              stopAudio={stopAudio}
              playingItem={playingItem}
              playErrorBeep={playErrorBeep}
              isUnlockTest={true}
              hideHeader={false}
              nextLessonPath="/dashboard/certificate"
              completeButtonLabel="View Certificate"
              onComplete={handleCapstoneComplete}
              questionCount={60}
            />
          </div>
        );
    }
  };

  return (
    <MobileStepPlayer
      currentStep={currentStep}
      totalSteps={totalSteps}
      onClose={handleClose}
      onContinue={handleNext}
      onPrevious={currentStep > 0 ? handlePrevious : undefined}
      unitContext={`Unit 7 · Step ${currentStep + 1} of ${totalSteps}`}
      title={stepTitles[currentStep]}
      tibetanTitle={stepTibetanTitles[currentStep]}
      continueText={currentStep === totalSteps - 1 ? "Finish Assessment" : "Continue"}
      hideContinue={currentStep === totalSteps - 1}
    >
      {renderStepContent()}
    </MobileStepPlayer>
  );
}

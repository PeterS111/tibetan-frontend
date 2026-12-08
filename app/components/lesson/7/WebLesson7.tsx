// app/components/lesson/7/WebLesson7.tsx
"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/clerk-react";
import { ChevronRight, ArrowRight, CheckCircle2, Award, RotateCcw, Sparkles } from "lucide-react";
import { useAudio } from "@/hooks/useAudio";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useDevBypass } from "@/hooks/useDevBypass";
import { generateCapstoneQuiz, SKILLS } from "@/app/data/lesson7";
import { Card } from "@/app/components/ui/Card";
import { Button } from "@/app/components/ui/Button";
import { StepContainer } from "@/app/components/lesson/StepContainer";
import QuizModule from "@/app/components/QuizModule";

interface CapstoneScoreSnapshot {
  score: number;
  total: number;
  percentage: number;
  updated_at?: string | null;
}

interface CertificateSnapshot {
  certificate_code: string;
  recipient_name: string;
  score: number;
  total: number;
  percentage: number;
  issued_at: string;
}

const WEB_STEPS = [
  {
    id: "overview",
    eyebrow: "Section 01",
    title: "What this capstone covers",
    tibetanTitle: "སྤྱི་བཤད།",
    description: "Review the ten skill areas and format before starting the assessment.",
  },
  {
    id: "assessment",
    eyebrow: "Section 02",
    title: "Capstone Assessment",
    tibetanTitle: "རྒྱུགས་སྤྲོད།",
    description: "60 questions across all six units. Score 80% or higher to earn your Beginner 1 certificate.",
  },
  {
    id: "result",
    eyebrow: "Section 03",
    title: "Your result & certificate",
    tibetanTitle: "གྲུབ་འབྲས།",
    description: "View and print your official Beginner 1 certificate upon passing.",
  },
];

export function WebLesson7() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { isDevUnlocked, refreshProgress } = useDevBypass();
  const { playAudio, stopAudio, playErrorBeep, playingItem } = useAudio();
  const {
    completed,
    expandedStep,
    setExpandedStep,
    progressPercent,
    toggleStep,
    markComplete,
    statusOf,
  } = useLessonProgress(WEB_STEPS.length);

  const quizQuestions = useMemo(() => generateCapstoneQuiz(), []);

  const [savedScore, setSavedScore] = useState<CapstoneScoreSnapshot | null>(null);
  const [certificate, setCertificate] = useState<CertificateSnapshot | null>(null);

  const fetchCertificateState = useCallback(async () => {
    // 1. Instant localStorage fallback
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("tibetan_mastery_scores_mod_7");
        if (raw) {
          const parsed = JSON.parse(raw);
          const cap = parsed?.["Capstone Assessment"];
          if (cap && typeof cap === "object" && typeof cap.score === "number") {
            setSavedScore({
              score: cap.score,
              total: cap.total || 60,
              percentage:
                typeof cap.percentage === "number"
                  ? cap.percentage
                  : Math.round((cap.score / (cap.total || 60)) * 100),
              updated_at: cap.updated_at || null,
            });
          }
        }
      } catch {}
    }

    if (!isLoaded || !isSignedIn) return;
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/certificates`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      const b1Cert = Array.isArray(data?.certificates)
        ? data.certificates.find((c: any) => c.course_slug === "beginner_1")
        : null;
      if (b1Cert) {
        setCertificate(b1Cert);
      }
      if (data?.b1_score && typeof data.b1_score.score === "number") {
        setSavedScore((prev) => {
          if (!prev || data.b1_score.score >= prev.score) {
            return data.b1_score;
          }
          return prev;
        });
      }
    } catch {}
  }, [getToken, isLoaded, isSignedIn]);

  useEffect(() => {
    fetchCertificateState();
  }, [fetchCertificateState]);

  const handleQuizComplete = useCallback(
    async (score: number, total: number) => {
      const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
      setSavedScore((prev) => {
        if (!prev || score >= prev.score) {
          return { score, total, percentage, updated_at: new Date().toISOString() };
        }
        return prev;
      });

      const passed = (total > 0 && score / total >= 0.8) || isDevUnlocked;
      if (passed) {
        // Mark ALL 3 sections complete (unlocked_step = 3 -> Module 7 status = 'completed', unlocks Beginner 2)
        // Keep Section 02 expanded so the student immediately reads their score right where they are!
        await markComplete(2, false, { markAllUpTo: true, autoExpandNext: false });
        // Give /api/save-quiz-score a brief moment to issue the DB certificate, then refresh state
        setTimeout(() => {
          fetchCertificateState();
          refreshProgress();
        }, 700);
      }
    },
    [isDevUnlocked, markComplete, fetchCertificateState, refreshProgress]
  );

  const hasPassed =
    Boolean(certificate) ||
    statusOf(2) === "done" ||
    statusOf(1) === "done" ||
    (savedScore !== null && savedScore.percentage >= 80);

  const displayScore = certificate && certificate.total > 0
    ? { score: certificate.score, total: certificate.total, percentage: certificate.percentage }
    : savedScore;

  return (
    <div className="bg-paper min-h-screen text-ink pb-40 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12">

        <div className="mb-6 flex flex-wrap items-center gap-2 text-eyebrow">
          <Link href="/dashboard/lessons" className="hover:text-ink transition-colors">All Courses</Link>
          <ChevronRight className="size-3" />
          <Link href="/dashboard/lessons?hub=beginner-1" className="hover:text-ink transition-colors">Beginner 1</Link>
          <ChevronRight className="size-3" />
          <span>Unit 07</span>
          <ChevronRight className="size-3" />
          <span className="text-ink font-bold">Capstone</span>
        </div>

        {/* Hero Section */}
        <Card className="mb-8 p-0 overflow-hidden shadow-sm border border-border-subtle">
          <div className="w-full h-72 sm:h-96 md:h-[400px] bg-surface-muted overflow-hidden relative">
            <img
              src="/07_final_assessment.jpg"
              alt="Capstone Assessment Hero Scene"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="p-6 md:p-10 grid gap-6 md:grid-cols-[1fr,auto] md:items-end">
            <div>
              <div className="mb-2 text-eyebrow text-brand-dark">Beginner 1 · Capstone</div>
              <h1 className="font-serif text-3xl md:text-5xl text-ink leading-tight tracking-tight">
                Show what you&apos;ve learned.
              </h1>
              <p className="mt-2 font-tibetan text-3xl text-ink-light">མཐའ་མའི་རྒྱུགས་སྤྲོད།</p>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-light">
                A comprehensive assessment drawing on all six foundational units — consonants, vowels, superscripts, subscripts, prefixes, and suffixes. Score <strong>80%</strong> or higher to officially complete Beginner 1 and unlock your certificate.
              </p>
            </div>
            <div className="w-full md:w-72">
              <div className="mb-2 flex items-center justify-between text-eyebrow">
                <span>Step progress</span>
                <span className="text-brand-dark">
                  {Math.min(completed.size, WEB_STEPS.length)} of {WEB_STEPS.length} sections
                </span>
              </div>
              <div className="h-1.5 w-full bg-border-subtle overflow-hidden rounded-full">
                <div
                  className="h-full bg-brand transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-3 divide-x divide-border-subtle border border-border-subtle p-3 bg-surface-muted rounded-xl text-center">
                <div>
                  <div className="font-serif text-2xl text-ink">35m</div>
                  <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold">Time</div>
                </div>
                <div>
                  <div className="font-serif text-2xl text-ink">10</div>
                  <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold">Skills</div>
                </div>
                <div>
                  <div className="font-serif text-2xl text-ink">60</div>
                  <div className="text-[9px] uppercase tracking-widest text-ink-muted font-bold">Questions</div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <StepContainer
            index={0}
            step={WEB_STEPS[0]}
            status={statusOf(0)}
            isExpanded={expandedStep === 0}
            onToggle={() => toggleStep(0)}
            onContinue={() => markComplete(0)}
          >
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 lg:gap-16">
              <div>
                <h3 className="font-serif text-[24px] text-ink mb-2">Sections &amp; skills</h3>
                <p className="text-[15px] text-ink-light mb-8">
                  Ten skill areas drawn across Beginner 1, ordered from recognition to reading, spelling, and listening.
                </p>
                <div className="space-y-6">
                  {SKILLS.map((s) => (
                    <div key={s.num} className="flex gap-4">
                      <span className="font-bold text-brand-dark text-sm pt-0.5">{s.num}</span>
                      <div>
                        <div className="font-bold text-[15px] text-ink">{s.title}</div>
                        <div className="text-[14px] text-ink-light mt-0.5">{s.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <div className="bg-surface-muted rounded-[1.5rem] p-6 md:p-8 border border-border-strong shadow-sm sticky top-8">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-4">Format</div>
                  <h3 className="font-serif text-[24px] text-ink mb-6">60 questions · 80% to pass · ~35 min</h3>
                  <ul className="space-y-4 text-[14px] text-ink-light leading-relaxed list-disc pl-4 marker:text-ink-muted">
                    <li>Mixed prompts covering recognition, tones, vowels, root letters, reading, meaning, spelling sequences, and listening.</li>
                    <li>Each question is worth 1 point — score 48 out of 60 (80%) or higher to pass.</li>
                    <li>Immediate feedback after every answer so you can review as you go.</li>
                  </ul>
                  <hr className="my-6 border-border-subtle" />
                  <p className="text-[14px] text-ink-light leading-relaxed">
                    Unlimited retakes — your best score is kept, and passing unlocks your official Beginner 1 certificate and Beginner 2 course permanently.
                  </p>
                </div>
              </div>
            </div>
          </StepContainer>

          <StepContainer
            index={1}
            step={WEB_STEPS[1]}
            status={hasPassed ? "done" : statusOf(1)}
            isExpanded={expandedStep === 1}
            onToggle={() => toggleStep(1)}
            onContinue={() => setExpandedStep(2)}
          >
            <div className="p-0">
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
                nextLessonPath="/dashboard/certificate"
                completeButtonLabel="View Certificate"
                onComplete={handleQuizComplete}
              />
            </div>
          </StepContainer>

          <StepContainer
            index={2}
            step={WEB_STEPS[2]}
            status={hasPassed ? "done" : statusOf(2)}
            isExpanded={expandedStep === 2}
            onToggle={() => toggleStep(2)}
            onContinue={() => markComplete(2, false, { markAllUpTo: true })}
            isLast
          >
            {hasPassed ? (
              <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 border border-emerald-200 rounded-[1.25rem] bg-emerald-50/70">
                <div className="w-20 h-20 bg-emerald-100 border border-emerald-200 rounded-full text-emerald-700 flex items-center justify-center mb-5 shadow-sm">
                  <Award size={40} />
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 text-[10px] font-bold uppercase tracking-widest text-emerald-700 mb-3">
                  <CheckCircle2 size={13} /> Beginner 1 Complete
                </div>
                <h3 className="text-3xl font-serif font-normal text-ink mb-2">
                  Congratulations! You Passed
                </h3>
                {displayScore && (
                  <p className="text-ink font-bold text-lg mb-2">
                    Best Score:{" "}
                    <span className="text-emerald-700">
                      {displayScore.score} / {displayScore.total} ({displayScore.percentage}%)
                    </span>
                  </p>
                )}
                {certificate?.certificate_code && (
                  <p className="text-xs font-mono text-ink-muted mb-6">
                    Certificate ID: {certificate.certificate_code}
                  </p>
                )}
                <p className="text-sm text-ink-light max-w-lg mb-8 leading-relaxed">
                  Your official Beginner 1: Foundations certificate has been recorded on your account and Beginner 2: Everyday Tibetan is now unlocked.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Link href="/dashboard/certificate">
                    <Button className="bg-emerald-700 text-white hover:bg-emerald-800">
                      View &amp; Print Certificate <ArrowRight size={16} />
                    </Button>
                  </Link>
                  <Link href="/dashboard/lessons?hub=beginner-2">
                    <Button variant="secondary">
                      Continue to Beginner 2 <ArrowRight size={16} />
                    </Button>
                  </Link>
                </div>
              </div>
            ) : savedScore ? (
              <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 border border-amber-200 rounded-[1.25rem] bg-amber-50/60">
                <div className="w-16 h-16 bg-amber-100 border border-amber-200 rounded-full text-amber-700 flex items-center justify-center mb-4">
                  <Sparkles size={30} />
                </div>
                <h3 className="text-2xl font-serif text-ink mb-2">Keep Practising — You&apos;re Almost There</h3>
                <p className="text-ink-light text-base mb-2">
                  Your best score so far is{" "}
                  <strong className="text-ink">
                    {savedScore.score} / {savedScore.total} ({savedScore.percentage}%)
                  </strong>
                  .
                </p>
                <p className="text-sm text-ink-light max-w-md mb-6">
                  Score <strong>80% (48 / 60)</strong> or higher in Section 02 to unlock your Beginner 1 certificate and Beginner 2 course.
                </p>
                <Button onClick={() => setExpandedStep(1)} variant="primary">
                  <RotateCcw size={15} /> Retake Assessment in Section 02
                </Button>
              </div>
            ) : (
              <div className="p-12 text-center border border-border-subtle rounded-[1.25rem] bg-surface">
                <p className="text-[15px] italic text-ink-muted">
                  Complete the assessment in Section 02 and your score &amp; certificate will appear here.
                </p>
              </div>
            )}
          </StepContainer>
        </div>
      </div>
    </div>
  );
}

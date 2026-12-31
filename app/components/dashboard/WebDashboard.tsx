// app/components/dashboard/WebDashboard.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  MessagesSquare,
  BookOpenText,
  ListOrdered,
  Sparkles,
  Play,
  Award,
  Radio,
} from "lucide-react";
import { useDevBypass } from "@/hooks/useDevBypass";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { AnnouncementBanner } from "@/app/components/announcements/AnnouncementBanner";
import { SegmentedProgress } from "@/app/components/lists/SegmentedProgress";
import { getDisplayUnitNumber, isBeginner1Module } from "@/app/data/syllabus";
import {
  CULTURAL_ITEM_TOTAL_COUNT,
  CULTURAL_LIST_TOTAL_COUNT,
  PHRASE_TOTAL_CATEGORIES,
  PHRASE_TOTAL_COUNT,
  STORY_TOTAL_COUNT,
  computeActiveCourseSummary,
  readLocalHubProgress,
} from "@/app/lib/hubProgress";
import { CULTURAL_LIST_PROGRESS_EVENT } from "@/app/lib/culturalProgress";

const AI_TUTOR_CHIPS = ["Voice & Text Chat", "Tap-to-Gloss", "Pronunciation Feedback"];

interface WebDashboardProps {
  modules: any[];
  nextModule: any;
  wordsKnown: number;
  isBrandNew: boolean;
  activeStep?: number;
}

export function WebDashboard({
  modules,
  nextModule,
  wordsKnown,
  isBrandNew,
  activeStep = 0,
}: WebDashboardProps) {
  const { isDevUnlocked, isChecking } = useDevBypass();
  const [phrasesMastered, setPhrasesMastered] = useState(0);
  const [storiesUnderstood, setStoriesUnderstood] = useState(0);
  const [listsMastered, setListsMastered] = useState(0);

  useEffect(() => {
    const syncLocal = () => {
      const counts = readLocalHubProgress();
      setPhrasesMastered(counts.phrasesMastered);
      setStoriesUnderstood(counts.storiesUnderstood);
      setListsMastered(counts.listsMastered);
    };
    syncLocal();
    window.addEventListener("storage", syncLocal);
    window.addEventListener(CULTURAL_LIST_PROGRESS_EVENT, syncLocal);
    return () => {
      window.removeEventListener("storage", syncLocal);
      window.removeEventListener(CULTURAL_LIST_PROGRESS_EVENT, syncLocal);
    };
  }, []);

  const b1Mods = (modules || []).filter((m) => isBeginner1Module(m.module_id));
  const hasB1Certificate =
    b1Mods.length >= 7 && b1Mods.every((m) => m.status === "completed");

  const courseSummary = computeActiveCourseSummary(modules, nextModule);
  const resumeModule = nextModule || modules[0] || {
    module_id: 1,
    title: "The 30 Consonants",
    description:
      "The foundation of the Tibetan alphabet, script, tones, and essential root vocabulary.",
    lesson_count: 8,
    progress: 0,
  };
  const resumeIsB2 = Number(resumeModule.module_id) >= 8;
  const resumeLessonCount = Math.max(1, Number(resumeModule.lesson_count) || 1);
  const resumeStepNumber = Math.min(
    Math.max(activeStep, Number(resumeModule.progress) || 0) + 1,
    resumeLessonCount
  );

  const showAiTutor = !isChecking && isDevUnlocked;

  return (
    <div className="min-h-full flex flex-col justify-between animate-in fade-in duration-500">
      <div className="w-full max-w-6xl mx-auto pb-8">
        {/* 1. Welcome Greeting & Compact Words Known */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-border-subtle">
          <div>
            <div className="font-tibetan text-3xl sm:text-4xl text-brand-dark leading-normal pb-1 opacity-95">
              བཀྲ་ཤིས་བདེ་ལེགས།
            </div>
            <h1 className="font-serif font-normal text-3xl sm:text-4xl text-ink leading-tight">
              Tashi Delek, welcome {isBrandNew ? "to Loplao" : "back"}
            </h1>
            <p className="text-sm text-ink-light mt-2 max-w-xl">
              Choose a pillar below to continue your script lessons, practise
              spoken phrases, or read illustrated Tibetan stories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto shrink-0">
            {hasB1Certificate && (
              <Link
                href="/dashboard/certificates"
                className="group inline-flex items-center gap-3.5 bg-brand-light/70 hover:bg-brand-light border border-brand/50 hover:border-brand rounded-2xl px-4 py-3.5 shadow-2xs transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-brand text-ink flex items-center justify-center shrink-0">
                  <Award size={18} />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
                    Certificate Earned
                  </div>
                  <div className="text-xs font-bold text-ink mt-0.5 inline-flex items-center gap-1">
                    Beginner 1 <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            )}

            <div className="inline-flex items-center gap-4 bg-surface border border-border-subtle rounded-2xl px-5 py-3.5 shadow-2xs shrink-0">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
                  Words Known
                </div>
                <div className="text-xs text-ink-light mt-0.5">
                  Tibetan vocabulary
                </div>
              </div>
              <div className="h-8 w-[1px] bg-border-subtle" />
              <div className="font-serif text-3xl font-normal text-ink tabular-nums">
                {wordsKnown}
              </div>
            </div>
          </div>
        </div>

        {/* Live Site Announcements (dismissible per id:updated_at) */}
        <AnnouncementBanner variant="dashboard-desktop" />

        {/* 1b. Full-Width Desktop AI Translator Banner — Strictly Developer Access Only */}
        {showAiTutor && (
          <div className="mb-8 bg-ink text-white border border-ink hover:border-brand/70 rounded-2xl px-6 py-5 shadow-sm transition-all relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-brand text-ink flex items-center justify-center shrink-0 shadow-xs">
                  <Radio size={20} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span
                      lang="bo"
                      className="font-tibetan text-2xl text-brand leading-[1.6] font-normal"
                    >
                      སྐད་སྒྱུར།
                    </span>
                    <h2 className="font-serif font-normal text-2xl text-white leading-tight">
                      AI Translator
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[9px] font-bold uppercase tracking-widest text-brand">
                      Dev Only
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-white/75 mt-1 max-w-xl leading-relaxed">
                    Continuous live bilingual captions or interactive Voice + AI across 8 Tibetan pairs &amp; 3 ultra-fast direct pairs.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 shrink-0 sm:min-w-[300px]">
                <Link
                  href="/dashboard/ai-tutor?mode=translate&sub=live"
                  className="group/tile bg-brand hover:bg-brand-dark text-ink rounded-xl px-4 py-2.5 flex flex-col items-center justify-center text-center transition-colors shadow-2xs"
                >
                  <span
                    lang="bo"
                    className="font-tibetan text-[17px] leading-[1.55] font-normal text-ink"
                  >
                    ཐད་ཀའི་ཡི་གེ
                  </span>
                  <span className="text-xs font-bold text-ink leading-tight mt-0.5 inline-flex items-center gap-1">
                    Live Text <ArrowRight size={12} className="transition-transform group-hover/tile:translate-x-0.5" />
                  </span>
                </Link>
                <Link
                  href="/dashboard/ai-tutor?mode=translate&sub=voice"
                  className="group/tile bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl px-4 py-2.5 flex flex-col items-center justify-center text-center transition-colors"
                >
                  <span
                    lang="bo"
                    className="font-tibetan text-[17px] leading-[1.55] font-normal text-brand"
                  >
                    སྐད་ཐོག་རིག་ནུས།
                  </span>
                  <span className="text-xs font-bold text-white leading-tight mt-0.5 inline-flex items-center gap-1">
                    Voice + AI <ArrowRight size={12} className="text-brand transition-transform group-hover/tile:translate-x-0.5" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 2. Four-Card Welcome Hub Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {/* CARD I — LESSONS */}
          <Link
            href="/dashboard/lessons"
            className="group bg-surface border border-border-subtle hover:border-brand rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
                  Course work
                </span>
                <span className="font-serif text-xs text-ink-muted">I</span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-brand-light border border-brand/30 text-brand-dark flex items-center justify-center shrink-0">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h2 className="font-serif font-normal text-xl text-ink leading-tight">
                    Lessons
                  </h2>
                  <div className="font-tibetan text-lg text-ink-light leading-normal pb-0.5">
                    སློབ་ཚན།
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-ink-light leading-relaxed mb-5">
                Step-by-step courses from the 30 consonants to everyday Tibetan
                conversation.
              </p>
            </div>

            <div>
              <div className="mb-4">
                <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
                  <span className="text-ink">{courseSummary.courseLabel}</span>
                  <span className="text-brand-dark tabular-nums">
                    {courseSummary.percent}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(courseSummary.percent, courseSummary.percent > 0 ? 4 : 0)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border-subtle/80 flex items-center justify-between">
                <span className="text-xs font-bold text-ink group-hover:text-brand-dark transition-colors">
                  Continue lessons
                </span>
                <span className="w-7 h-7 rounded-full bg-paper border border-border-subtle group-hover:bg-brand group-hover:border-brand text-ink flex items-center justify-center transition-all group-hover:translate-x-0.5">
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </Link>

          {/* CARD II — PHRASES */}
          <Link
            href="/dashboard/phrases"
            className="group bg-surface border border-border-subtle hover:border-brand rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
                  Everyday speech
                </span>
                <span className="font-serif text-xs text-ink-muted">II</span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-brand-light border border-brand/30 text-brand-dark flex items-center justify-center shrink-0">
                  <MessagesSquare size={18} />
                </div>
                <div>
                  <h2 className="font-serif font-normal text-xl text-ink leading-tight">
                    Phrases
                  </h2>
                  <div className="font-tibetan text-lg text-ink-light leading-normal pb-0.5">
                    རྒྱུན་སྤྱོད་བརྗོད་པ།
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-ink-light leading-relaxed mb-5">
                Practical spoken expressions across 17 everyday situations with
                native audio.
              </p>
            </div>

            <div>
              <div className="mb-4">
                <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
                  <span className="text-ink">{PHRASE_TOTAL_COUNT} phrases</span>
                  <span className="text-ink-muted tabular-nums">
                    {phrasesMastered} / {PHRASE_TOTAL_CATEGORIES}
                  </span>
                </div>
                <div
                  className="flex items-center gap-[2px]"
                  aria-label={`${phrasesMastered} of ${PHRASE_TOTAL_CATEGORIES} phrase sets mastered`}
                >
                  {Array.from({ length: PHRASE_TOTAL_CATEGORIES }).map(
                    (_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          idx < phrasesMastered
                            ? "bg-brand"
                            : "bg-surface-muted"
                        }`}
                      />
                    )
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-border-subtle/80 flex items-center justify-between">
                <span className="text-xs font-bold text-ink group-hover:text-brand-dark transition-colors">
                  Open phrases
                </span>
                <span className="w-7 h-7 rounded-full bg-paper border border-border-subtle group-hover:bg-brand group-hover:border-brand text-ink flex items-center justify-center transition-all group-hover:translate-x-0.5">
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </Link>

          {/* CARD III — STORIES */}
          <Link
            href="/dashboard/stories"
            className="group bg-surface border border-border-subtle hover:border-brand rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
                  Reading &amp; culture
                </span>
                <span className="font-serif text-xs text-ink-muted">III</span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-brand-light border border-brand/30 text-brand-dark flex items-center justify-center shrink-0">
                  <BookOpenText size={18} />
                </div>
                <div>
                  <h2 className="font-serif font-normal text-xl text-ink leading-tight">
                    Stories
                  </h2>
                  <div className="font-tibetan text-lg text-ink-light leading-normal pb-0.5">
                    སྒྲུང་ཐུང་།
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-ink-light leading-relaxed mb-5">
                Traditional Tibetan fables with parallel translation, audio, and
                word glosses.
              </p>
            </div>

            <div>
              <div className="mb-4">
                <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
                  <span className="text-ink">
                    {STORY_TOTAL_COUNT} illustrated stories
                  </span>
                  <span className="text-ink-muted tabular-nums">
                    {storiesUnderstood} / {STORY_TOTAL_COUNT}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1"
                  aria-label={`${storiesUnderstood} of ${STORY_TOTAL_COUNT} stories understood`}
                >
                  {Array.from({ length: STORY_TOTAL_COUNT }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        idx < storiesUnderstood
                          ? "bg-brand"
                          : "bg-surface-muted"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border-subtle/80 flex items-center justify-between">
                <span className="text-xs font-bold text-ink group-hover:text-brand-dark transition-colors">
                  Read stories
                </span>
                <span className="w-7 h-7 rounded-full bg-paper border border-border-subtle group-hover:bg-brand group-hover:border-brand text-ink flex items-center justify-center transition-all group-hover:translate-x-0.5">
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </Link>

          {/* CARD IV — TREASURY OF LISTS */}
          <Link
            href="/dashboard/lists"
            className="group bg-surface border border-border-subtle hover:border-brand rounded-2xl p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
                  Tradition &amp; culture
                </span>
                <span className="font-serif text-xs text-ink-muted">IV</span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-brand-light border border-brand/30 text-brand-dark flex items-center justify-center shrink-0">
                  <ListOrdered size={18} />
                </div>
                <div>
                  <h2 className="font-serif font-normal text-xl text-ink leading-tight">
                    Treasury of Lists
                  </h2>
                  <div
                    lang="bo"
                    className="font-tibetan text-lg text-ink-light leading-[1.85] pb-0.5"
                  >
                    གྲངས་འདྲེན་གྱི་མཛོད།
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-ink-light leading-relaxed mb-5">
                Explore traditional numbered collections with study cards,
                recall quizzes, practice, and mastery checks.
              </p>
            </div>

            <div>
              <div className="mb-4">
                <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
                  <span className="text-ink">
                    {CULTURAL_ITEM_TOTAL_COUNT} study items
                  </span>
                  <span className="text-ink-muted tabular-nums">
                    {listsMastered} / {CULTURAL_LIST_TOTAL_COUNT}
                  </span>
                </div>
                <SegmentedProgress
                  value={listsMastered}
                  total={CULTURAL_LIST_TOTAL_COUNT}
                  label={`${listsMastered} of ${CULTURAL_LIST_TOTAL_COUNT} collections mastered`}
                />
              </div>

              <div className="pt-4 border-t border-border-subtle/80 flex items-center justify-between">
                <span className="text-xs font-bold text-ink group-hover:text-brand-dark transition-colors">
                  Explore lists
                </span>
                <span className="w-7 h-7 rounded-full bg-paper border border-border-subtle group-hover:bg-brand group-hover:border-brand text-ink flex items-center justify-center transition-all group-hover:translate-x-0.5">
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* 2b. Full-Width Horizontal AI Tutor Card (V) — Strictly Developer Access Only */}
        {showAiTutor && (
          <div className="group mb-8 bg-ink text-white border border-ink hover:border-brand rounded-2xl p-6 sm:p-7 shadow-md hover:shadow-lg transition-all relative overflow-hidden">
            <img
              src="/motif_mandala_gold.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-12 -top-12 w-56 h-56 object-contain opacity-[0.07] transition-transform duration-500 group-hover:scale-105"
            />
            <div className="relative z-10 grid gap-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] md:items-center">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-brand flex items-center justify-center shrink-0">
                    <Sparkles size={18} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                    Practice partner
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[9px] font-bold uppercase tracking-widest text-brand">
                    Dev Only
                  </span>
                  <span className="ml-auto font-serif text-sm italic text-white/50">
                    V
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-serif font-normal text-2xl sm:text-3xl text-white leading-tight">
                    AI Tutor
                  </h2>
                  <span
                    lang="bo"
                    className="font-tibetan text-xl text-brand/95 leading-[1.85]"
                  >
                    རིག་ནུས་དགེ་རྒན།
                  </span>
                </div>

                <p className="mt-2.5 max-w-2xl text-xs sm:text-sm text-white/80 leading-relaxed">
                  Practice spoken and written Tibetan with{" "}
                  <span className="text-white font-semibold">Gen-la</span> — bilingual
                  voice &amp; text conversation, tap-to-gloss vocabulary, and pronunciation
                  feedback.
                </p>
              </div>

              <div className="border-t border-white/15 pt-5 md:border-l md:border-t-0 md:pl-7 md:pt-0 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
                      Features
                    </span>
                    <span className="font-serif italic text-sm text-brand">
                      Gen-la
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {AI_TUTOR_CHIPS.map((chip) => (
                      <span
                        key={chip}
                        className="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.12em] text-white/90"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/dashboard/ai-tutor?mode=tutor"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand hover:bg-brand-dark text-ink px-5 py-2.5 text-xs font-bold transition-colors"
                  >
                    <span>Open AI Tutor</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Compact Resume Where You Left Off Banner */}
        <div className="bg-surface border border-border-subtle rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-brand text-ink flex items-center justify-center shrink-0 shadow-xs">
              <Play size={20} fill="currentColor" className="ml-0.5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark mb-1">
                <span>
                  {isBrandNew ? "Start your journey" : "Resume where you left off"}
                </span>
                <span className="text-border-strong">·</span>
                <span className="text-ink-muted">
                  {resumeIsB2 ? "Beginner 2" : "Beginner 1"} · Unit{" "}
                  {getDisplayUnitNumber(resumeModule.module_id)}
                </span>
              </div>
              <h3 className="font-serif font-normal text-lg sm:text-xl text-ink truncate">
                {resumeModule.title}
              </h3>
              <p className="text-xs sm:text-sm text-ink-light mt-0.5 line-clamp-1">
                Step {resumeStepNumber} of {resumeLessonCount} —{" "}
                {resumeModule.description}
              </p>
            </div>
          </div>

          <Link
            href={`/dashboard/lessons/${resumeModule.module_id || 1}`}
            className="shrink-0 w-full md:w-auto"
          >
            <button
              type="button"
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-ink hover:bg-ink-light text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
            >
              {isBrandNew ? "Start Lesson 1" : "Resume Lesson"}{" "}
              <ArrowRight size={15} />
            </button>
          </Link>
        </div>
      </div>

      {/* 4. Full-Bleed Loplao SiteFooter */}
      <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
        <SiteFooter />
      </div>
    </div>
  );
}

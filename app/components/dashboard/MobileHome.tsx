// app/components/dashboard/MobileHome.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  BookOpen,
  MessagesSquare,
  BookOpenText,
  ListOrdered,
  Sparkles,
  ChevronRight,
  Award,
  ShoppingBag,
  Heart,
  ArrowLeftRight,
  Mic,
  Radio,
} from "lucide-react";
import { useDevBypass } from "@/hooks/useDevBypass";
import { usePlatform } from "@/hooks/usePlatform";
import { AnnouncementBanner } from "@/app/components/announcements/AnnouncementBanner";
import { isBeginner1Module } from "@/app/data/syllabus";
import { computeUnitQuizPercent } from "@/app/lib/progressSummary";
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

interface MobileHomeProps {
  nextModule: any;
  modules?: any[];
  profile?: any;
  wordsKnown: number;
  courseProgressPercent: number;
  activeStep: number;
  isBrandNew: boolean;
}

export function MobileHome({
  nextModule,
  modules = [],
  wordsKnown,
  courseProgressPercent,
  activeStep,
  isBrandNew,
}: MobileHomeProps) {
  const { isDevUnlocked, isChecking } = useDevBypass();
  const { isCapacitor } = usePlatform();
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

  const isB2 = Number(nextModule?.module_id) >= 8;
  const courseName = isB2 ? "Beginner 2" : "Beginner 1";
  const currentStepNumber = Math.min(
    activeStep + 1,
    nextModule.lesson_count || 1
  );
  const progressPercent = computeUnitQuizPercent(nextModule);
  const b1Mods = (modules || []).filter((m) => isBeginner1Module(m.module_id));
  const hasB1Certificate =
    b1Mods.length >= 7 && b1Mods.every((m) => m.status === "completed");

  const courseSummary =
    modules.length > 0
      ? computeActiveCourseSummary(modules, nextModule)
      : { courseLabel: courseName, percent: courseProgressPercent };

  return (
    <div className="px-5 pt-[max(3rem,calc(env(safe-area-inset-top)+1rem))] pb-6 animate-in fade-in">
      {/* Greeting */}
      <div className="mb-7">
        <div
          lang="bo"
          className="font-tibetan text-2xl text-brand-dark leading-[1.8] pb-0.5 tracking-wider opacity-95"
        >
          བཀྲ་ཤིས་བདེ་ལེགས།
        </div>
        <h1 className="font-serif text-[30px] text-ink leading-tight">
          Tashi Delek,
          <br />
          welcome {isBrandNew ? "to Loplao" : "back"}
        </h1>
      </div>

      {/* Live Site Announcements (dismissible per id:updated_at) */}
      <AnnouncementBanner variant="dashboard-mobile" />

      {/* 1-Tap AI Translator Launcher (Strictly Developer Access Only) */}
      {!isChecking && isDevUnlocked && (
        <Link
          href="/dashboard/ai-tutor?mode=translate"
          className="mb-4 bg-ink text-white rounded-[1.5rem] px-4 py-3.5 border border-ink shadow-sm active:scale-[0.98] transition-transform block relative overflow-hidden"
        >
          {/* Layer 1: Header Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-brand text-ink flex items-center justify-center shrink-0 shadow-xs">
                <Radio size={19} />
              </div>
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span
                  lang="bo"
                  className="font-tibetan text-[21px] text-white leading-[1.5] font-normal"
                >
                  སྐད་སྒྱུར།
                </span>
                <span className="font-serif text-base text-white leading-tight">
                  AI Translator
                </span>
                <span className="text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-white/10 text-brand">
                  Dev
                </span>
              </div>
            </div>
            <ChevronRight size={18} className="text-brand shrink-0" />
          </div>

          {/* Layer 2: Two Rounded-Square Bilingual Mode Tiles */}
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <div className="rounded-2xl bg-brand text-ink px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <span
                lang="bo"
                className="font-tibetan text-[17px] leading-[1.6] font-normal text-ink"
              >
                ཐད་ཀའི་ཡི་གེ
              </span>
              <span className="text-xs font-bold text-ink leading-tight mt-0.5">
                Live Text
              </span>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/20 text-white px-3 py-2.5 flex flex-col items-center justify-center text-center">
              <span
                lang="bo"
                className="font-tibetan text-[17px] leading-[1.6] font-normal text-brand"
              >
                སྐད་ཐོག་རིག་ནུས།
              </span>
              <span className="text-xs font-bold text-white leading-tight mt-0.5">
                Voice + AI
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Primary Resume Card */}
      <div className="bg-brand rounded-[1.5rem] p-6 shadow-md mb-5 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-brand-dark/10 rounded-full blur-2xl" />
        <div className="relative z-10">
          <div className="text-[10px] font-bold uppercase tracking-widest text-ink/70 mb-2.5">
            {isBrandNew ? "Start Learning" : "Continue Learning"} · {courseName}
          </div>
          <h2 className="font-serif text-2xl text-ink mb-1">
            {nextModule.title}
          </h2>
          <p className="text-sm text-ink/80 mb-4">
            Step {currentStepNumber} of {nextModule.lesson_count} —{" "}
            {isBrandNew ? "Begin your journey" : "Jump back in"}
          </p>
          <div className="w-full h-1.5 bg-ink/10 rounded-full mb-5 overflow-hidden">
            <div
              className="h-full bg-ink rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <Link
            href={`/dashboard/lessons/${nextModule.module_id || 1}`}
            className="w-full bg-ink text-white hover:bg-ink-light font-bold py-3.5 rounded-full flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95"
          >
            <Play size={18} fill="currentColor" />{" "}
            {isBrandNew ? "Start lesson" : "Resume lesson"}
          </Link>
        </div>
      </div>

      {/* Compact Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-7">
        <div className="bg-white rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm border border-border-subtle">
          <div className="font-serif text-3xl text-ink mb-0.5 tabular-nums">
            {wordsKnown}
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">
            Words Known
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm border border-border-subtle">
          <div className="font-serif text-3xl text-ink mb-0.5 tabular-nums">
            {courseSummary.percent}%
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">
            {courseSummary.courseLabel}
          </div>
        </div>
      </div>

      {/* Earned Certificate Shortcut (shown once earned) */}
      {hasB1Certificate && (
        <Link
          href="/dashboard/certificates"
          className="mb-6 bg-brand-light/80 border border-brand/50 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-2xs active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand text-ink flex items-center justify-center shrink-0">
              <Award size={20} />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark">
                Certificate Earned
              </div>
              <div className="font-serif text-base text-ink truncate">
                Beginner 1 · View &amp; Save
              </div>
            </div>
          </div>
          <ChevronRight size={18} className="text-brand-dark shrink-0" />
        </Link>
      )}

      {/* 4-Card Quick Access Hub */}
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
          Explore Loplao
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Card I — Lessons */}
        <Link
          href="/dashboard/lessons"
          className="bg-surface rounded-2xl p-4 border border-border-subtle shadow-2xs active:scale-[0.98] transition-transform flex flex-col justify-between min-h-[146px]"
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center">
                <BookOpen size={16} />
              </div>
              <ChevronRight size={15} className="text-ink-muted" />
            </div>
            <div className="font-serif text-base text-ink leading-tight">
              Lessons
            </div>
            <div
              lang="bo"
              className="font-tibetan text-[15px] text-ink-light leading-[1.9] pb-0.5"
            >
              སློབ་ཚན།
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] font-semibold text-ink-muted mb-1">
              <span>{courseSummary.courseLabel}</span>
              <span className="text-brand-dark">{courseSummary.percent}%</span>
            </div>
            <div className="h-1 bg-surface-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full"
                style={{ width: `${courseSummary.percent}%` }}
              />
            </div>
          </div>
        </Link>

        {/* Card II — Phrases */}
        <Link
          href="/dashboard/phrases"
          className="bg-surface rounded-2xl p-4 border border-border-subtle shadow-2xs active:scale-[0.98] transition-transform flex flex-col justify-between min-h-[146px]"
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center">
                <MessagesSquare size={16} />
              </div>
              <ChevronRight size={15} className="text-ink-muted" />
            </div>
            <div className="font-serif text-base text-ink leading-tight">
              Phrases
            </div>
            <div
              lang="bo"
              className="font-tibetan text-[15px] text-ink-light leading-[1.9] pb-0.5"
            >
              རྒྱུན་སྤྱོད་བརྗོད་པ།
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] font-semibold text-ink-muted mb-1">
              <span>{PHRASE_TOTAL_COUNT} phrases</span>
              <span>
                {phrasesMastered}/{PHRASE_TOTAL_CATEGORIES}
              </span>
            </div>
            <div className="h-1 bg-surface-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full"
                style={{
                  width: `${Math.round((phrasesMastered / PHRASE_TOTAL_CATEGORIES) * 100)}%`,
                }}
              />
            </div>
          </div>
        </Link>

        {/* Card III — Stories */}
        <Link
          href="/dashboard/stories"
          className="bg-surface rounded-2xl p-4 border border-border-subtle shadow-2xs active:scale-[0.98] transition-transform flex flex-col justify-between min-h-[146px]"
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center">
                <BookOpenText size={16} />
              </div>
              <ChevronRight size={15} className="text-ink-muted" />
            </div>
            <div className="font-serif text-base text-ink leading-tight">
              Stories
            </div>
            <div
              lang="bo"
              className="font-tibetan text-[15px] text-ink-light leading-[1.9] pb-0.5"
            >
              སྒྲུང་ཐུང་།
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] font-semibold text-ink-muted mb-1">
              <span>{STORY_TOTAL_COUNT} stories</span>
              <span>
                {storiesUnderstood}/{STORY_TOTAL_COUNT}
              </span>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: STORY_TOTAL_COUNT }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1 flex-1 rounded-full ${
                    idx < storiesUnderstood ? "bg-brand" : "bg-surface-muted"
                  }`}
                />
              ))}
            </div>
          </div>
        </Link>

        {/* Card IV — Treasury of Lists */}
        <Link
          href="/dashboard/lists"
          className="bg-surface rounded-2xl p-4 border border-border-subtle shadow-2xs active:scale-[0.98] transition-transform flex flex-col justify-between min-h-[146px]"
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center">
                <ListOrdered size={16} />
              </div>
              <ChevronRight size={15} className="text-ink-muted" />
            </div>
            <div className="font-serif text-base text-ink leading-tight">
              Treasury of Lists
            </div>
            <div
              lang="bo"
              className="font-tibetan text-[15px] text-ink-light leading-[1.9] pb-0.5"
            >
              གྲངས་འདྲེན་གྱི་མཛོད།
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] font-semibold text-ink-muted mb-1">
              <span>{CULTURAL_ITEM_TOTAL_COUNT} items</span>
              <span>
                {listsMastered}/{CULTURAL_LIST_TOTAL_COUNT}
              </span>
            </div>
            <div className="h-1 bg-surface-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full"
                style={{
                  width: `${Math.round(
                    (listsMastered / Math.max(CULTURAL_LIST_TOTAL_COUNT, 1)) *
                      100
                  )}%`,
                }}
              />
            </div>
          </div>
        </Link>
      </div>

      {/* Card V — AI Tutor (Strictly Developer Access Only) */}
      {!isChecking && isDevUnlocked && (
        <Link
          href="/dashboard/ai-tutor?mode=tutor"
          className="mb-4 bg-ink text-white rounded-2xl p-4 border border-ink shadow-sm active:scale-[0.98] transition-transform flex items-center justify-between gap-3 relative overflow-hidden"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-brand flex items-center justify-center shrink-0">
              <Sparkles size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-serif text-base text-white leading-tight">
                  AI Tutor
                </span>
                <span className="text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-white/10 text-brand">
                  Dev
                </span>
              </div>
              <div
                lang="bo"
                className="font-tibetan text-[15px] text-brand/95 leading-[1.85]"
              >
                སློབ་སྟོན་པ།
              </div>
              <div className="text-[11px] text-white/75 truncate">
                Chat, Scenes, Read &amp; Ask with Gen-la
              </div>
            </div>
          </div>
          <ChevronRight size={18} className="text-brand shrink-0" />
        </Link>
      )}

      {/* Mobile-Web-Only Shop & Donate Row (hidden in native Capacitor builds for store compliance) */}
      {!isCapacitor && (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
              Shop &amp; Support
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/shop"
              className="bg-surface rounded-2xl p-3.5 border border-border-subtle shadow-2xs active:scale-[0.98] transition-transform flex items-center gap-2.5 min-h-[64px]"
            >
              <div className="w-9 h-9 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center shrink-0">
                <ShoppingBag size={17} />
              </div>
              <div className="min-w-0">
                <div className="font-serif text-[15px] text-ink leading-tight truncate">
                  Shop
                </div>
                <div className="text-[11px] text-ink-muted truncate mt-0.5">
                  Books &amp; gifts
                </div>
              </div>
            </Link>

            <Link
              href="/donate"
              className="bg-surface rounded-2xl p-3.5 border border-border-subtle shadow-2xs active:scale-[0.98] transition-transform flex items-center gap-2.5 min-h-[64px]"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                <Heart size={17} />
              </div>
              <div className="min-w-0">
                <div className="font-serif text-[15px] text-ink leading-tight truncate">
                  Donate
                </div>
                <div className="text-[11px] text-ink-muted truncate mt-0.5">
                  Support Loplao
                </div>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

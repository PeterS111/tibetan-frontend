// app/components/stories/StoryLessonTabs.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Award,
  BookMarked,
  Check,
  Eye,
  EyeOff,
  Headphones,
  Square,
  Star,
  Volume2,
  X,
} from "lucide-react";
import { getStoryAudio, type Story } from "@/app/data/stories";
import {
  getLesson,
  getStoryVocabAudio,
  vocabKey,
  type GrammarPoint,
  type VocabItem,
} from "@/app/data/storyLessons";
import {
  STORY_LEARNING_EVENT,
  STORY_SECTIONS,
  markSection,
  readLearning,
  recordWordAnswer,
  saveMastery,
  setWordFlag,
  type StoryLearning,
  type StorySection,
  type WordRecord,
} from "@/app/lib/storyLearning";
import {
  STORY_MASTERY_PASS,
  buildComprehension,
  buildGrammarQuickChecks,
  buildMastery,
  buildPractice,
  type ChoiceExercise,
  type StoryExercise,
} from "@/app/lib/storyExercises";
import { STORY_PASS_PERCENT, saveStoryResult } from "@/app/lib/storyQuiz";
import { useAudio } from "@/hooks/useAudio";
import { useEntitlements } from "@/hooks/useEntitlements";
import { StoryExerciseRunner } from "./StoryExerciseRunner";
import {
  InlineAudioButton,
  StoryAudioPlayer,
  type StorySeekRequest,
} from "./StoryAudioPlayer";

export type StoryLang = "bo" | "en" | "both";

export const SECTION_LABELS: Record<StorySection, string> = {
  read: "Read",
  words: "Words",
  grammar: "Grammar",
  comprehension: "Comprehension",
  exercises: "Exercises",
  mastery: "Mastery check",
};

function useStoryLearningState() {
  const [data, setData] = useState<ReturnType<typeof readLearning>>({
    stories: {},
    words: {},
  });
  useEffect(() => {
    const sync = () => setData(readLearning());
    sync();
    window.addEventListener(STORY_LEARNING_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORY_LEARNING_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return data;
}

interface StoryLessonTabsProps {
  story: Story;
  tab: StorySection;
  lang: StoryLang;
  onLang: (l: StoryLang) => void;
  onTab: (t: StorySection) => void;
}

export function StoryLessonTabs({
  story,
  tab,
  lang,
  onLang,
  onTab,
}: StoryLessonTabsProps) {
  const lesson = getLesson(story.slug);
  const learning = useStoryLearningState();
  const { isDevUnlocked } = useEntitlements();
  const rec: StoryLearning | undefined = learning.stories[story.slug];

  const comprehensionExercises = useMemo(
    () => buildComprehension(story.slug),
    [story.slug]
  );
  const practiceExercises = useMemo(
    () => buildPractice(story.slug),
    [story.slug]
  );
  const masteryExercises = useMemo(
    () => buildMastery(story.slug),
    [story.slug]
  );
  const grammarQuickChecks = useMemo(
    () => buildGrammarQuickChecks(story.slug),
    [story.slug]
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleTabChange = useCallback(
    (nextTab: StorySection) => {
      onTab(nextTab);
      if (containerRef.current) {
        const top =
          containerRef.current.getBoundingClientRect().top + window.scrollY;
        if (window.scrollY > top) {
          window.scrollTo({ top, behavior: "smooth" });
        }
      }
    },
    [onTab]
  );

  return (
    <div ref={containerRef} className="mt-8">
      <nav
        aria-label="Lesson sections"
        className="sticky top-0 z-20 overflow-x-auto border-b border-border-subtle bg-paper/95 backdrop-blur-sm"
      >
        <div role="tablist" className="flex min-w-max gap-1">
          {STORY_SECTIONS.map((s, i) => {
            const active = s === tab;
            const done = rec?.done.includes(s);
            return (
              <button
                key={s}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleTabChange(s)}
                className={`flex items-center gap-2 border-b-[3px] px-4 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "border-brand text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    done
                      ? "bg-brand text-ink"
                      : active
                      ? "bg-ink text-white"
                      : "bg-surface-muted text-ink-light"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                {SECTION_LABELS[s]}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Dev-only draft notice — never displayed to regular students */}
      {isDevUnlocked && lesson.reviewStatus === "draft" && tab !== "read" && (
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand-light px-3.5 py-1.5 text-xs font-semibold text-brand-dark">
          <span className="rounded-full bg-brand px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink">
            DEV
          </span>
          Draft lesson material — awaiting teacher review.
        </p>
      )}

      <div className="mt-8 pb-24 md:pb-0">
        {tab === "read" && (
          <ReadPanel
            story={story}
            lang={lang}
            onLang={onLang}
            words={learning.words}
            onDone={() => {
              markSection(story.slug, "read", true);
              handleTabChange("words");
            }}
          />
        )}

        {tab === "words" && (
          <WordsPanel
            slug={story.slug}
            words={learning.words}
            onDone={() => {
              markSection(story.slug, "words", true);
              handleTabChange("grammar");
            }}
          />
        )}

        {tab === "grammar" && (
          <GrammarPanel
            slug={story.slug}
            points={lesson.grammar}
            quickChecks={grammarQuickChecks}
            onDone={() => {
              markSection(story.slug, "grammar", true);
              handleTabChange("comprehension");
            }}
          />
        )}

        {tab === "comprehension" && (
          <Section
            title="Did you understand the story?"
            note={`Answer each question and read why. Pass mark ${STORY_PASS_PERCENT}%.`}
          >
            <StoryExerciseRunner
              key={`c-${story.slug}`}
              title="Comprehension"
              mode="learn"
              passMark={STORY_PASS_PERCENT}
              exercises={comprehensionExercises}
              onFinish={(p) => {
                saveStoryResult(story.slug, p);
                markSection(story.slug, "comprehension", true);
              }}
            />
          </Section>
        )}

        {tab === "exercises" && (
          <Section
            title="Vocabulary and sentence practice"
            note="Translate words, fill gaps and rebuild sentences from the story. Your answers feed your vocabulary review."
          >
            <StoryExerciseRunner
              key={`e-${story.slug}`}
              title="Practice"
              mode="learn"
              exercises={practiceExercises}
              onAnswer={(ex, ok) => wordAnswer(ex, ok)}
              onFinish={() => markSection(story.slug, "exercises", true)}
            />
          </Section>
        )}

        {tab === "mastery" && (
          <Section
            title="Mastery check"
            note={`A mix of every exercise type with no hints. Score ${STORY_MASTERY_PASS}% to master this story.`}
            aside={
              rec?.mastery && (
                <div className="rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-right text-xs sm:text-sm text-ink">
                  {rec.mastery.passed && (
                    <p className="inline-flex items-center gap-1 font-bold text-brand-dark">
                      <Award className="h-4 w-4 text-brand" /> Mastered
                    </p>
                  )}
                  <p className="text-ink-light tabular-nums">
                    Best {rec.mastery.best}% · {rec.mastery.attempts} attempt
                    {rec.mastery.attempts === 1 ? "" : "s"}
                  </p>
                </div>
              )
            }
          >
            <StoryExerciseRunner
              key={`m-${story.slug}`}
              title="Mastery check"
              mode="test"
              passMark={STORY_MASTERY_PASS}
              exercises={masteryExercises}
              onAnswer={(ex, ok) => wordAnswer(ex, ok)}
              onFinish={(p) => saveMastery(story.slug, p, STORY_MASTERY_PASS)}
            />
          </Section>
        )}
      </div>
    </div>
  );
}

function wordAnswer(ex: StoryExercise, ok: boolean) {
  if (ex.kind !== "order" && ex.wordKey) {
    recordWordAnswer(ex.wordKey, ok);
  }
}

function Section({
  title,
  note,
  aside,
  children,
}: {
  title: string;
  note: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink">
            {title}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-ink-light">{note}</p>
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

function NextButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="mt-10 flex justify-end">
      <button
        type="button"
        onClick={onClick}
        className="rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-ink-light transition-all active:scale-[0.98] cursor-pointer"
      >
        {label}
      </button>
    </div>
  );
}

function StoryNarrationPill({
  label,
  soundFile,
  itemKey,
}: {
  label: string;
  soundFile?: string;
  itemKey: string;
}) {
  const { playSoundFile, stopAudio, playingItem } = useAudio();
  const isPlaying = playingItem === itemKey;

  if (!soundFile) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-border-strong bg-surface/60 px-3.5 py-1.5 text-xs font-medium text-ink-muted">
        <Headphones className="h-3.5 w-3.5 text-brand-dark" />
        {label} — coming soon
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        isPlaying ? stopAudio() : playSoundFile(soundFile, itemKey)
      }
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
        isPlaying
          ? "border-brand bg-brand text-ink shadow-xs"
          : "border-border-strong bg-surface text-ink hover:border-ink"
      }`}
    >
      {isPlaying ? (
        <Square className="h-3.5 w-3.5 fill-current" />
      ) : (
        <Volume2 className="h-3.5 w-3.5 text-brand-dark" />
      )}
      {isPlaying ? `Stop ${label.toLowerCase()}` : label}
    </button>
  );
}

/* ---------------- Tab 1: Read ---------------- */

function ReadPanel({
  story,
  lang,
  onLang,
  words,
  onDone,
}: {
  story: Story;
  lang: StoryLang;
  onLang: (l: StoryLang) => void;
  words: Record<string, WordRecord>;
  onDone: () => void;
}) {
  const vocab = getLesson(story.slug).vocab;
  const audio = getStoryAudio(story.slug);
  const [activeGloss, setActiveGloss] = useState<VocabItem | null>(null);
  const [seekRequest, setSeekRequest] = useState<StorySeekRequest | null>(null);
  const [activeParagraph, setActiveParagraph] = useState<number | null>(null);
  const [storyPlaying, setStoryPlaying] = useState(false);
  const glossCardRef = useRef<HTMLDivElement | null>(null);
  const seekSeqRef = useRef(0);

  useEffect(() => {
    setActiveGloss(null);
    setSeekRequest(null);
    setActiveParagraph(null);
    setStoryPlaying(false);
  }, [story.slug, lang]);

  useEffect(() => {
    if (!activeGloss) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveGloss(null);
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (glossCardRef.current?.contains(target)) return;
      if (target.closest("[data-gloss-trigger='true']")) return;
      setActiveGloss(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [activeGloss]);

  const handlePlayParagraph = useCallback(
    (paraIdx: number) => {
      const starts = audio.paragraphStarts;
      if (!starts || paraIdx < 0 || paraIdx >= starts.length) return;
      seekSeqRef.current += 1;
      setSeekRequest({ time: starts[paraIdx], seq: seekSeqRef.current });
    },
    [audio.paragraphStarts]
  );

  const activeWordKey = activeGloss
    ? vocabKey(story.slug, activeGloss.bo)
    : null;
  const activeWordRec = activeWordKey ? words[activeWordKey] : undefined;
  const activeWordSound = activeGloss
    ? getStoryVocabAudio(story.slug, activeGloss.bo)
    : null;

  return (
    <section>
      <div className="rounded-r-2xl border-l-4 border-brand bg-brand-light/75 p-5 sm:p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-dark">
          Moral of the Story
        </p>
        <p className="mt-2 font-serif text-xl sm:text-2xl leading-snug text-ink">
          &ldquo;{story.moral}&rdquo;
        </p>
      </div>

      {/* Full Tibetan Story Audio Player (Supabase CDN + Paragraph Seeking) */}
      <div className="mt-5 space-y-2.5">
        {audio.tibetan ? (
          <StoryAudioPlayer
            src={audio.tibetan}
            title={story.englishTitle}
            initialDuration={audio.tibetanDuration}
            paragraphStarts={audio.paragraphStarts}
            seekRequest={seekRequest}
            onActiveParagraphChange={setActiveParagraph}
            onPlayingChange={setStoryPlaying}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <StoryNarrationPill
              label="Tibetan narration"
              soundFile={audio.tibetan}
              itemKey={`story-bo-${story.slug}`}
            />
          </div>
        )}

        {audio.english && (
          <div className="flex flex-wrap items-center gap-2.5">
            <StoryNarrationPill
              label="English narration"
              soundFile={audio.english}
              itemKey={`story-en-${story.slug}`}
            />
          </div>
        )}
      </div>

      <div
        role="group"
        aria-label="Reading language"
        className="mt-7 grid grid-cols-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-2 sm:gap-2.5"
      >
        {(
          [
            ["bo", "བོད་སྐད།"],
            ["en", "English"],
            ["both", "Side by side"],
          ] as const
        ).map(([value, label]) => {
          const selected = lang === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => onLang(value)}
              className={`sm:min-w-[116px] rounded-full px-2 sm:px-5 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                selected
                  ? "bg-brand text-ink shadow-sm"
                  : "border border-border-strong bg-surface text-ink hover:border-ink"
              }`}
            >
              <span
                lang={value === "bo" ? "bo" : undefined}
                className={
                  value === "bo" ? "font-tibetan text-lg leading-normal" : ""
                }
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {lang !== "en" && vocab.length > 0 && (
        <p className="mt-4 text-center text-xs sm:text-sm text-ink-muted">
          Underlined words are this story&apos;s key vocabulary — tap one to see
          its meaning and hear it spoken.
        </p>
      )}

      <div className="mt-6">
        {lang === "both" ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <TextPanel
              story={story}
              lang="bo"
              vocab={vocab}
              activeBo={activeGloss?.bo ?? null}
              onSelectGloss={(v) =>
                setActiveGloss((prev) => (prev?.bo === v.bo ? null : v))
              }
              paragraphStarts={audio.paragraphStarts}
              activeParagraph={activeParagraph}
              storyPlaying={storyPlaying}
              onPlayParagraph={audio.tibetan ? handlePlayParagraph : undefined}
            />
            <TextPanel story={story} lang="en" vocab={vocab} />
          </div>
        ) : (
          <TextPanel
            story={story}
            lang={lang}
            vocab={vocab}
            activeBo={activeGloss?.bo ?? null}
            onSelectGloss={(v) =>
              setActiveGloss((prev) => (prev?.bo === v.bo ? null : v))
            }
            paragraphStarts={lang === "bo" ? audio.paragraphStarts : undefined}
            activeParagraph={lang === "bo" ? activeParagraph : null}
            storyPlaying={lang === "bo" ? storyPlaying : false}
            onPlayParagraph={
              lang === "bo" && audio.tibetan ? handlePlayParagraph : undefined
            }
          />
        )}
      </div>

      {/* Pure-React Floating Tap-to-Gloss Popover (Zero Radix dependency, mobile & desktop safe) */}
      {activeGloss && activeWordKey && (
        <div
          ref={glossCardRef}
          role="dialog"
          aria-label={`Meaning of ${activeGloss.bo}`}
          className="fixed bottom-28 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,26rem)] rounded-2xl border-2 border-brand bg-surface p-5 shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <p
                  lang="bo"
                  className="font-tibetan text-3xl leading-[1.6] text-ink"
                >
                  {activeGloss.bo}
                </p>
                <InlineAudioButton
                  soundFile={activeWordSound}
                  itemKey={`gloss-${activeWordKey}`}
                  label={`Listen to ${activeGloss.bo}`}
                />
              </div>
              <p className="mt-1 text-base font-bold text-ink">
                {activeGloss.en}
              </p>
              <span className="mt-1 inline-block rounded-full bg-paper border border-border-subtle px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                {activeGloss.type}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveGloss(null)}
              aria-label="Close word gloss"
              className="rounded-full p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {activeGloss.exampleBo && (
            <div className="mt-3 rounded-xl bg-paper border border-border-subtle/80 p-3">
              <p
                lang="bo"
                className="font-tibetan text-lg leading-[1.9] text-ink"
              >
                {activeGloss.exampleBo}
              </p>
              <p className="mt-0.5 text-xs text-ink-light">
                {activeGloss.exampleEn}
              </p>
            </div>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={activeWordRec?.learned ?? false}
              onClick={() =>
                setWordFlag(
                  activeWordKey,
                  "learned",
                  !(activeWordRec?.learned ?? false)
                )
              }
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                activeWordRec?.learned
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                  : "border border-border-strong text-ink hover:border-ink"
              }`}
            >
              <Check className="h-3.5 w-3.5" /> Learned
            </button>
            <button
              type="button"
              aria-pressed={activeWordRec?.difficult ?? false}
              onClick={() =>
                setWordFlag(
                  activeWordKey,
                  "difficult",
                  !(activeWordRec?.difficult ?? false)
                )
              }
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                activeWordRec?.difficult
                  ? "bg-brand text-ink"
                  : "border border-border-strong text-ink hover:border-ink"
              }`}
            >
              <Star className="h-3.5 w-3.5" /> Difficult
            </button>
          </div>
        </div>
      )}

      <NextButton label="I've read it — study the words" onClick={onDone} />
    </section>
  );
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedText({
  text,
  vocab,
  activeBo,
  onSelectGloss,
}: {
  text: string;
  vocab: VocabItem[];
  activeBo: string | null;
  onSelectGloss?: (v: VocabItem) => void;
}) {
  if (vocab.length === 0) return <>{text}</>;
  const sorted = [...vocab].sort((a, b) => b.bo.length - a.bo.length);
  const re = new RegExp(`(${sorted.map((v) => escapeRe(v.bo)).join("|")})`, "g");
  const parts = text.split(re);

  return (
    <>
      {parts.map((part, i) => {
        const v = i % 2 === 1 ? sorted.find((x) => x.bo === part) : undefined;
        if (!v) return <span key={i}>{part}</span>;
        const isActive = activeBo === v.bo;
        return (
          <button
            key={i}
            type="button"
            data-gloss-trigger="true"
            aria-expanded={isActive}
            onClick={() => onSelectGloss?.(v)}
            className={`inline rounded px-0.5 text-ink underline decoration-brand decoration-2 underline-offset-[9px] transition-colors cursor-pointer ${
              isActive ? "bg-brand/35" : "hover:bg-brand/20"
            }`}
          >
            {part}
          </button>
        );
      })}
    </>
  );
}

function TextPanel({
  story,
  lang,
  vocab,
  activeBo = null,
  onSelectGloss,
  paragraphStarts,
  activeParagraph = null,
  storyPlaying = false,
  onPlayParagraph,
}: {
  story: Story;
  lang: "bo" | "en";
  vocab: VocabItem[];
  activeBo?: string | null;
  onSelectGloss?: (v: VocabItem) => void;
  paragraphStarts?: number[];
  activeParagraph?: number | null;
  storyPlaying?: boolean;
  onPlayParagraph?: (idx: number) => void;
}) {
  const paragraphs = lang === "bo" ? story.tibetanText : story.englishText;
  const canJumpParagraphs =
    lang === "bo" &&
    Boolean(onPlayParagraph) &&
    Boolean(paragraphStarts && paragraphStarts.length === paragraphs.length);

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm lg:p-10">
      <div className="flex items-center gap-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-brand" />
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-ink-muted">
          {lang === "bo" ? "Tibetan Text" : "English Translation"}
        </p>
      </div>
      <div className="mt-7 space-y-6">
        {paragraphs.map((para, i) => {
          const isActivePara = lang === "bo" && activeParagraph === i;
          return (
            <div
              key={i}
              className={`flex items-start gap-3 transition-colors rounded-r-xl ${
                isActivePara
                  ? "border-l-[3px] border-brand bg-brand-light/35 pl-3 -ml-3 py-1.5 pr-2"
                  : ""
              }`}
            >
              {canJumpParagraphs && (
                <button
                  type="button"
                  onClick={() => onPlayParagraph?.(i)}
                  aria-label={`Listen to paragraph ${i + 1}`}
                  title={`Play from paragraph ${i + 1}`}
                  className={`mt-1 sm:mt-2 inline-flex h-11 w-11 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 cursor-pointer ${
                    isActivePara && storyPlaying
                      ? "border-brand bg-brand text-ink shadow-2xs"
                      : "border-border-subtle bg-paper text-ink-muted hover:border-brand hover:text-ink hover:bg-brand-light"
                  }`}
                >
                  <Volume2
                    className={`h-4 w-4 sm:h-3.5 sm:w-3.5 ${
                      isActivePara && storyPlaying ? "animate-pulse" : ""
                    }`}
                  />
                </button>
              )}

              <p
                lang={lang}
                className={
                  lang === "bo"
                    ? "flex-1 whitespace-pre-line font-tibetan text-xl sm:text-2xl leading-[2.3] text-ink"
                    : "flex-1 whitespace-pre-line text-base sm:text-[17px] leading-[1.85] text-ink-light"
                }
              >
                {lang === "bo" ? (
                  <HighlightedText
                    text={para}
                    vocab={vocab}
                    activeBo={activeBo}
                    onSelectGloss={onSelectGloss}
                  />
                ) : (
                  para
                )}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Tab 2: Words ---------------- */

function WordsPanel({
  slug,
  words,
  onDone,
}: {
  slug: string;
  words: Record<string, WordRecord>;
  onDone: () => void;
}) {
  const vocab = getLesson(slug).vocab;
  const [view, setView] = useState<"card" | "list">("card");
  const [cover, setCover] = useState(false);

  const learned = vocab.filter(
    (v) => words[vocabKey(slug, v.bo)]?.learned
  ).length;

  if (vocab.length === 0) {
    return (
      <p className="text-ink-light">
        No vocabulary has been added for this story yet.
      </p>
    );
  }

  return (
    <Section
      title="Key words from the story"
      note={`${vocab.length} words · ${learned} marked as learned`}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Word view"
            className="inline-flex rounded-full border border-border-strong bg-surface p-0.5"
          >
            {(["card", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  view === v ? "bg-ink text-white" : "text-ink-light hover:text-ink"
                }`}
              >
                {v === "card" ? "Cards" : "List"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCover(!cover)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-bold text-ink hover:border-ink transition-colors cursor-pointer"
          >
            {cover ? (
              <>
                <Eye className="h-3.5 w-3.5" /> Show translation
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" /> Cover translation
              </>
            )}
          </button>
        </div>
      }
    >
      <div
        className={
          view === "card"
            ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            : "divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface overflow-hidden"
        }
      >
        {vocab.map((v) => (
          <WordCard
            key={v.bo}
            slug={slug}
            item={v}
            wordKey={vocabKey(slug, v.bo)}
            rec={words[vocabKey(slug, v.bo)]}
            cover={cover}
            compact={view === "list"}
          />
        ))}
      </div>
      <NextButton label="Next: grammar from the story" onClick={onDone} />
    </Section>
  );
}

function WordCard({
  slug,
  item,
  wordKey,
  rec,
  cover,
  compact,
}: {
  slug: string;
  item: VocabItem;
  wordKey: string;
  rec: WordRecord | undefined;
  cover: boolean;
  compact: boolean;
}) {
  const [reveal, setReveal] = useState(false);
  useEffect(() => setReveal(false), [cover]);
  const hidden = cover && !reveal;
  const soundFile = getStoryVocabAudio(slug, item.bo);

  const flags = (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        aria-pressed={rec?.learned ?? false}
        onClick={() => setWordFlag(wordKey, "learned", !(rec?.learned ?? false))}
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
          rec?.learned
            ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
            : "border border-border-strong text-ink hover:border-ink"
        }`}
      >
        <Check className="h-3.5 w-3.5" /> Learned
      </button>
      <button
        type="button"
        aria-pressed={rec?.difficult ?? false}
        onClick={() =>
          setWordFlag(wordKey, "difficult", !(rec?.difficult ?? false))
        }
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
          rec?.difficult
            ? "bg-brand text-ink"
            : "border border-border-strong text-ink hover:border-ink"
        }`}
      >
        <Star className="h-3.5 w-3.5" /> Difficult
      </button>
    </div>
  );

  const meaning = hidden ? (
    <button
      type="button"
      onClick={() => setReveal(true)}
      className="text-sm font-bold text-brand-dark underline hover:text-ink cursor-pointer"
    >
      Reveal translation
    </button>
  ) : (
    <p className="font-semibold text-ink text-sm sm:text-[15px]">
      {item.en}{" "}
      <span className="ml-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
        {item.type}
      </span>
    </p>
  );

  if (compact) {
    return (
      <div className="grid gap-3 p-4 sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-center">
        <div className="flex items-center gap-2.5">
          <InlineAudioButton
            soundFile={soundFile}
            itemKey={`word-${wordKey}`}
            label={`Listen to ${item.bo}`}
          />
          <p lang="bo" className="font-tibetan text-2xl leading-[1.7] text-ink">
            {item.bo}
          </p>
        </div>
        <div className="min-w-0">{meaning}</div>
        {flags}
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border-subtle bg-surface p-5 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <p lang="bo" className="font-tibetan text-3xl leading-[1.7] text-ink">
          {item.bo}
        </p>
        <InlineAudioButton
          soundFile={soundFile}
          itemKey={`word-${wordKey}`}
          label={`Listen to ${item.bo}`}
        />
      </div>
      <div className="mt-2 min-h-11">{meaning}</div>
      <div className="mt-3 rounded-xl bg-paper border border-border-subtle/80 p-3">
        <p lang="bo" className="font-tibetan text-lg leading-[1.9] text-ink">
          {item.exampleBo}
        </p>
        {!hidden && (
          <p className="mt-1 text-xs sm:text-sm text-ink-light">
            {item.exampleEn}
          </p>
        )}
      </div>
      <div className="mt-auto pt-4">{flags}</div>
    </div>
  );
}

/* ---------------- Tab 3: Grammar ---------------- */

function GrammarPanel({
  slug,
  points,
  quickChecks,
  onDone,
}: {
  slug: string;
  points: GrammarPoint[];
  quickChecks: ChoiceExercise[];
  onDone: () => void;
}) {
  if (points.length === 0) {
    return (
      <p className="text-ink-light">
        No grammar notes have been added for this story yet.
      </p>
    );
  }

  return (
    <Section
      title="Grammar from the story"
      note={`${points.length} structures taken from sentences in this story.`}
    >
      <div className="space-y-6">
        {points.map((g, i) => (
          <GrammarCard
            key={`${slug}-${g.title}`}
            g={g}
            i={i}
            quickCheck={quickChecks[i]}
          />
        ))}
      </div>
      <NextButton label="Next: comprehension" onClick={onDone} />
    </Section>
  );
}

function GrammarCard({
  g,
  i,
  quickCheck,
}: {
  g: GrammarPoint;
  i: number;
  quickCheck?: ChoiceExercise;
}) {
  const [testing, setTesting] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const hideNotes = testing && picked === null;

  return (
    <article className="rounded-2xl border border-border-subtle bg-surface p-6 lg:p-8 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-dark">
        Grammar point {i + 1}
      </p>
      <h3 className="mt-2 font-serif font-normal text-2xl text-ink leading-snug">
        {hideNotes ? "Quick Check (note hidden)" : g.title}
      </h3>

      <div className={hideNotes ? "select-none blur-md opacity-25 pointer-events-none transition-all" : "transition-all"}>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-ink-light">
          {g.explanation}
        </p>

        <div className="mt-5 rounded-r-xl border-l-4 border-brand bg-brand-light/70 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
            <BookMarked className="h-3.5 w-3.5" /> From the story
          </p>
          <p lang="bo" className="mt-2 font-tibetan text-2xl leading-[1.9] text-ink">
            {g.storyExample}
          </p>
          <p className="mt-1 text-sm text-ink-light">{g.storyExampleEn}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {g.breakdown.map((b) => (
              <span key={`${b.part}-${b.meaning}`} className="rounded-xl border border-border-subtle bg-surface px-3 py-2 text-center shadow-2xs">
                <span lang="bo" className="block font-tibetan text-lg leading-[1.7] text-ink">{b.part}</span>
                <span className="block text-[11px] text-ink-muted">{b.meaning}</span>
              </span>
            ))}
          </div>
        </div>

        <ul className="mt-5 space-y-2.5">
          {g.examples.map((e) => (
            <li key={e.bo} className="text-sm sm:text-base">
              <span lang="bo" className="font-tibetan text-xl leading-[1.8] text-ink">{e.bo}</span>{" "}
              <span className="text-ink-light">— {e.en}</span>
            </li>
          ))}
        </ul>
      </div>

      {quickCheck && (
        <div className="mt-6 border-t border-border-subtle pt-5">
          {!testing && picked === null ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-ink-light">
                Ready to test yourself without peeking?
              </p>
              <button
                type="button"
                onClick={() => setTesting(true)}
                className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-xs font-bold text-white hover:bg-ink-light transition-colors cursor-pointer"
              >
                Start Quick Check
              </button>
            </div>
          ) : (
            <>
              <p className="font-bold text-sm sm:text-base text-ink">
                Quick check: {quickCheck.prompt}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {quickCheck.choices.map((c, ci) => {
                  const state =
                    picked === null
                      ? "border-border-subtle bg-surface hover:border-ink/50"
                      : ci === quickCheck.correctIndex
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : picked === ci
                      ? "border-destructive bg-red-50 text-destructive"
                      : "border-border-subtle bg-surface opacity-70";
                  return (
                    <button
                      key={`${c}-${ci}`}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => setPicked(ci)}
                      lang={quickCheck.choicesBo ? "bo" : undefined}
                      className={`min-h-11 rounded-xl border-2 px-3.5 py-2.5 text-ink transition-colors cursor-pointer disabled:cursor-default ${state} ${
                        quickCheck.choicesBo ? "font-tibetan text-xl leading-[1.8]" : "text-sm font-medium"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              {picked !== null && (
                <p
                  role="status"
                  className={`mt-2.5 text-sm font-bold ${
                    picked === quickCheck.correctIndex ? "text-emerald-700" : "text-destructive"
                  }`}
                >
                  {picked === quickCheck.correctIndex
                    ? "Correct!"
                    : `Not quite — the answer is ${quickCheck.choices[quickCheck.correctIndex]}.`}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}

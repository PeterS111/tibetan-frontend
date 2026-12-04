// app/dashboard/stories/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  ChevronDown,
  Clock,
  Lock,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { STORIES, type Story } from "@/app/data/stories";
import { getLesson, LEVEL_LABELS } from "@/app/data/storyLessons";
import {
  STORY_LEARNING_EVENT,
  STORY_SECTIONS,
  readLearning,
  type StoryLearning,
} from "@/app/lib/storyLearning";
import {
  STORY_PROGRESS_EVENT,
  readStoryProgress,
  type StoryRecord,
} from "@/app/lib/storyQuiz";
import { useEntitlements } from "@/hooks/useEntitlements";
import { usePlatform } from "@/hooks/usePlatform";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { StoryCoverImage } from "@/app/components/stories/StoryCoverImage";

type Filters = {
  level?: string;
  genre?: string;
  length?: string;
  progress?: string;
};

function storyState(l: StoryLearning | undefined) {
  if (l?.mastery?.passed) return "completed";
  return l?.started ? "in-progress" : "new";
}

export default function StoriesIndexPage() {
  const { isNative } = usePlatform();
  const { hasFullStoryAccess, isStoryUnlocked, isStoryFreePreview } =
    useEntitlements();

  const [filters, setFilters] = useState<Filters>({});
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [progress, setProgress] = useState<Record<string, StoryRecord>>({});
  const [learning, setLearning] = useState<Record<string, StoryLearning>>({});

  // Read initial filter params safely without useSearchParams (static-export safe)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const next: Filters = {};
    for (const k of ["level", "genre", "length", "progress"] as const) {
      const v = params.get(k);
      if (v) next[k] = v;
    }
    setFilters(next);
  }, []);

  useEffect(() => {
    const sync = () => {
      setProgress(readStoryProgress());
      setLearning(readLearning().stories);
    };
    sync();
    window.addEventListener(STORY_PROGRESS_EVENT, sync);
    window.addEventListener(STORY_LEARNING_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORY_PROGRESS_EVENT, sync);
      window.removeEventListener(STORY_LEARNING_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setFilter = (k: keyof Filters, v: string | undefined) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (v) next[k] = v;
      else delete next[k];

      if (typeof window !== "undefined") {
        const params = new URLSearchParams();
        for (const key of ["level", "genre", "length", "progress"] as const) {
          if (next[key]) params.set(key, next[key]!);
        }
        const qs = params.toString();
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${qs ? `?${qs}` : ""}`
        );
      }
      return next;
    });
  };

  const visible = STORIES.filter((s) => {
    const lesson = getLesson(s.slug);
    if (filters.level && lesson.level !== filters.level) return false;
    if (filters.genre && s.tag !== filters.genre) return false;
    if (filters.length === "short" && s.minutes > 8) return false;
    if (filters.length === "long" && s.minutes <= 8) return false;
    if (filters.progress && storyState(learning[s.slug]) !== filters.progress) {
      return false;
    }
    return true;
  });

  const [featured, ...rest] = visible;
  const levels = Array.from(
    new Set(STORIES.map((s) => getLesson(s.slug).level))
  ).sort();
  const genres = Array.from(new Set(STORIES.map((s) => s.tag)));

  const groups: {
    key: keyof Filters;
    label: string;
    options: [string, string][];
  }[] = [
    {
      key: "level",
      label: "Level",
      options: levels.map((l) => [l, LEVEL_LABELS[l]]),
    },
    {
      key: "genre",
      label: "Genre",
      options: genres.map((g) => [g, g]),
    },
    {
      key: "length",
      label: "Reading time",
      options: [
        ["short", "Up to 8 min"],
        ["long", "Over 8 min"],
      ],
    },
    {
      key: "progress",
      label: "Progress",
      options: [
        ["new", "Not started"],
        ["in-progress", "In progress"],
        ["completed", "Mastered"],
      ],
    },
  ];

  const understoodCount = Object.values(progress).filter((r) => r.passed).length;
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-4 pt-8 pb-6" : ""
      }`}
    >
      <div className="w-full max-w-6xl mx-auto">
        <div className="mb-5">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] -my-2 py-2 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-ink shadow-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 select-none items-center justify-center font-tibetan text-[13rem] leading-normal text-white/[0.045] md:flex"
          >
            སྒྲུང་།
          </div>
          <div className="relative z-10 px-6 py-10 sm:px-12 lg:py-16">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.26em] text-brand">
                Tibetan Literature
              </p>
              <span className="text-white/30">·</span>
              <span className="text-xs font-semibold text-white/75">
                {understoodCount} of {STORIES.length} understood
              </span>
            </div>

            <h1 className="mt-4 font-serif font-normal text-3xl sm:text-5xl leading-[1.08] text-white">
              Short Stories{" "}
              <span
                lang="bo"
                className="font-tibetan text-2xl sm:text-4xl leading-normal text-brand ml-1"
              >
                སྒྲུང་ཐུང་།
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-white/75">
              Explore the rich tradition of Tibetan storytelling. Read each
              story in Tibetan with tap-to-gloss vocabulary, study its grammar,
              check yourself against the English translation, and test your
              understanding.
            </p>

            {!hasFullStoryAccess && (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 border border-brand/35 px-4 py-1.5 text-xs font-semibold text-white/90">
                <Sparkles className="h-3.5 w-3.5 text-brand" />
                <span>
                  Free preview: <strong className="text-brand">The Stone Lion Opens His Mouth</strong> is completely open · Premium stories coming soon
                </span>
              </div>
            )}
          </div>
          <div className="flex h-1 w-full">
            <div className="flex-1 bg-ink" />
            <div className="flex-1 bg-paper" />
            <div className="flex-1 bg-brand" />
          </div>
        </section>

        {/* Filter Bar */}
        <section
          aria-label="Filter stories"
          className="mt-7 rounded-2xl border border-border-subtle bg-surface p-4 md:p-5 shadow-2xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <p className="text-sm font-bold text-ink">
              {visible.length} of {STORIES.length} stories
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
                className={`md:hidden inline-flex items-center gap-1.5 min-h-[38px] rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  filtersOpen || activeFilterCount > 0
                    ? "border-ink bg-paper text-ink"
                    : "border-border-subtle bg-paper/60 text-ink-light hover:border-ink hover:text-ink"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-ink">
                    {activeFilterCount}
                  </span>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    filtersOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              <Link
                href="/dashboard/stories/vocabulary"
                className="inline-flex items-center gap-2 min-h-[38px] rounded-full bg-ink px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-ink-light transition-colors shadow-2xs"
              >
                <BookMarked className="h-4 w-4 text-brand" /> My Vocabulary
              </Link>
            </div>
          </div>

          <div
            className={`mt-4 gap-4 md:grid md:grid-cols-2 ${
              filtersOpen ? "grid" : "hidden"
            }`}
          >
            {groups.map((g) => (
              <div
                key={g.key}
                role="group"
                aria-label={g.label}
                className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-2"
              >
                <span className="w-24 shrink-0 sm:pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  {g.label}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {([["", "All"] as [string, string], ...g.options]).map(
                    ([v, label]) => {
                      const active = (filters[g.key] ?? "") === v;
                      return (
                        <button
                          key={v || "all"}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setFilter(g.key, v || undefined)}
                          className={`rounded-full px-3.5 py-2 sm:px-3 sm:py-1 min-h-[36px] sm:min-h-0 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? "bg-brand text-ink shadow-2xs"
                              : "border border-border-subtle bg-paper/60 text-ink-light hover:border-ink hover:text-ink"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {!featured && (
          <div className="py-16 text-center">
            <p className="text-ink-light">No stories match these filters.</p>
            <button
              type="button"
              onClick={() => setFilters({})}
              className="mt-3 text-sm font-bold text-brand-dark underline hover:text-ink cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Featured Story */}
        {featured && (
          <section className="pt-10">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.26em] text-brand-dark">
              Featured Story
            </p>
            <StoryCard
              story={featured}
              featured
              record={progress[featured.slug]}
              learning={learning[featured.slug]}
              unlocked={isStoryUnlocked(featured.slug)}
              isFreePreview={!hasFullStoryAccess && isStoryFreePreview(featured.slug)}
            />
          </section>
        )}

        {/* All Remaining Stories */}
        {rest.length > 0 && (
          <section className="pb-12 pt-14">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-brand-dark">
              All Stories
            </p>
            <div className="mb-10 mt-2.5 h-[3px] w-24 rounded-full bg-gradient-to-r from-brand to-transparent" />
            <div className="space-y-14">
              {rest.map((s, i) => (
                <StoryCard
                  key={s.slug}
                  story={s}
                  reverse={i % 2 === 1}
                  record={progress[s.slug]}
                  learning={learning[s.slug]}
                  unlocked={isStoryUnlocked(s.slug)}
                  isFreePreview={!hasFullStoryAccess && isStoryFreePreview(s.slug)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Editorial About Card */}
        <section className="rounded-3xl bg-ink px-6 py-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand/15">
            <BookOpen className="h-6 w-6 text-brand" />
          </div>
          <h2 className="mt-5 font-serif font-normal text-2xl sm:text-3xl text-white">
            About Our Stories
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-white/75">
            Tibetan fables and folk tales carry centuries of wisdom, cultural
            values and philosophical insight. Each story pairs the original
            Tibetan text with a full English translation, key vocabulary,
            grammar notes, and interactive mastery checks.
          </p>
        </section>
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

function StoryCard({
  story,
  featured = false,
  reverse = false,
  record,
  learning,
  unlocked,
  isFreePreview,
}: {
  story: Story;
  featured?: boolean;
  reverse?: boolean;
  record: StoryRecord | undefined;
  learning: StoryLearning | undefined;
  unlocked: boolean;
  isFreePreview: boolean;
}) {
  const lesson = getLesson(story.slug);
  const doneCount = learning?.done.length ?? 0;
  const continueHref = learning?.last
    ? `/dashboard/stories/${story.slug}?tab=${learning.last}`
    : `/dashboard/stories/${story.slug}`;

  return (
    <article className="grid items-center gap-7 lg:grid-cols-2 lg:gap-10">
      <div className={reverse ? "lg:order-2" : ""}>
        <Link
          href={`/dashboard/stories/${story.slug}`}
          className="group relative block overflow-hidden rounded-3xl bg-[#091e36] shadow-md border border-border-subtle"
        >
          <StoryCoverImage
            src={story.image}
            alt={story.englishTitle}
            tibetanTitle={story.tibetanTitle}
            tag={story.tag}
            variant="card"
            loading="eager"
            className="h-64 sm:h-72 lg:h-[360px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {!unlocked && (
            <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-ink/90 backdrop-blur-xs border border-brand/45 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-brand shadow-md">
              <Lock className="h-3 w-3" /> Premium
            </div>
          )}
          {isFreePreview && (
            <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-ink shadow-sm">
              Free Preview
            </div>
          )}
        </Link>
      </div>

      <div
        className={`${reverse ? "lg:order-1" : ""} ${
          featured
            ? "rounded-3xl bg-ink p-7 sm:p-9 text-white shadow-md"
            : "rounded-3xl border border-border-subtle bg-surface p-7 sm:p-8 shadow-2xs"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-brand px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
            {story.tag}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs sm:text-sm ${
              featured ? "text-white/75" : "text-ink-muted"
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> {story.minutes} min read
          </span>
          <span
            className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${
              featured
                ? "border-white/30 text-white"
                : "border-border-strong text-ink"
            }`}
          >
            {LEVEL_LABELS[lesson.level]}
          </span>
          {record?.passed && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
              <Award className="h-4 w-4" /> Understood
            </span>
          )}
          {learning?.mastery?.passed && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
              <Award className="h-4 w-4" /> Mastered
            </span>
          )}
        </div>

        <p
          lang="bo"
          className={`mt-4 font-tibetan text-2xl leading-[1.7] ${
            featured ? "text-brand" : "text-brand-dark"
          }`}
        >
          {story.tibetanTitle}
        </p>

        <h3
          className={`mt-1.5 font-serif font-normal text-2xl sm:text-3xl leading-tight ${
            featured ? "text-white" : "text-ink"
          }`}
        >
          {story.englishTitle}
        </h3>

        <p
          className={`mt-3 text-sm sm:text-[15px] leading-relaxed ${
            featured ? "text-white/75" : "text-ink-light"
          }`}
        >
          {story.description}
        </p>

        <p
          className={`mt-4 text-xs sm:text-sm ${
            featured ? "text-white/70" : "text-ink-muted"
          }`}
        >
          {lesson.vocab.length} words · {lesson.grammar.length} grammar points ·{" "}
          {doneCount} of {STORY_SECTIONS.length} sections done
        </p>

        <div
          className={`mt-2 h-1.5 overflow-hidden rounded-full ${
            featured ? "bg-white/15" : "bg-surface-muted"
          }`}
        >
          <div
            className="h-full bg-brand rounded-full transition-all duration-300"
            style={{ width: `${(doneCount / STORY_SECTIONS.length) * 100}%` }}
          />
        </div>

        {unlocked ? (
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <Link
              href={continueHref}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 rounded-full bg-brand hover:bg-brand-dark px-5 py-3 text-sm font-bold text-ink transition-colors shadow-xs"
            >
              {learning?.started ? "Continue learning" : "Start lesson"}{" "}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/dashboard/stories/${story.slug}?lang=bo`}
              className={`inline-flex items-center justify-center rounded-full border px-4 py-2.5 font-semibold transition-colors ${
                featured
                  ? "border-white/25 text-white hover:bg-white/10"
                  : "border-border-strong text-ink hover:border-ink"
              }`}
            >
              <span lang="bo" className="font-tibetan text-base leading-normal">
                བོད་སྐད།
              </span>
            </Link>
            <Link
              href={`/dashboard/stories/${story.slug}?lang=en`}
              className={`inline-flex items-center justify-center rounded-full border px-4 py-2.5 text-sm font-bold transition-colors ${
                featured
                  ? "border-white/25 text-white hover:bg-white/10"
                  : "border-border-strong text-ink hover:border-ink"
              }`}
            >
              English
            </Link>
          </div>
        ) : (
          <div className="mt-6">
            <Link
              href={`/dashboard/stories/${story.slug}`}
              className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-bold transition-colors ${
                featured
                  ? "border-brand/50 bg-white/10 text-brand hover:bg-white/15"
                  : "border-border-strong bg-paper text-ink hover:border-ink"
              }`}
            >
              <Lock className="h-4 w-4 text-brand-dark" />
              Loplao Premium — Coming Soon
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

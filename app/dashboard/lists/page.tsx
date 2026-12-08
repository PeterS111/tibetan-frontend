// app/dashboard/lists/page.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronDown,
  ListChecks,
  ListOrdered,
  Search,
  X,
} from "lucide-react";
import { SegmentedProgress } from "@/app/components/lists/SegmentedProgress";
import { ListAudioButton } from "@/app/components/lists/ListAudioButton";
import { getCulturalListTitleAudio } from "@/app/data/culturalListAudio";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { usePlatform } from "@/hooks/usePlatform";
import {
  CULTURAL_CATEGORIES,
  CULTURAL_ITEM_COUNT,
  CULTURAL_LISTS,
  type CulturalCategory,
} from "@/app/data/culturalLists";
import { useAllCulturalProgress } from "@/app/lib/culturalProgress";
import {
  GRAND_CHECK,
  THEME_CHECKS,
  useThemeProgress,
} from "@/app/lib/culturalThemeChecks";

type CategoryFilter = "All" | CulturalCategory;
type NumberFilter = "All" | number | "16+";

const NUMBER_FILTERS: NumberFilter[] = [
  "All",
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  12,
  "16+",
];

export default function TreasuryOfListsPage() {
  const { isNative } = usePlatform();
  const progress = useAllCulturalProgress();
  const { progress: themeProgress } = useThemeProgress();

  const [category, setCategory] = useState<CategoryFilter>("All");
  const [number, setNumber] = useState<NumberFilter>("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(CULTURAL_LISTS[0]?.id ?? "");
  const [collapsedSubjects, setCollapsedSubjects] = useState<
    CulturalCategory[]
  >([]);

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return CULTURAL_LISTS.filter((list) => {
      if (category !== "All" && list.category !== category) return false;
      if (number === "16+" && list.count < 16) return false;
      if (typeof number === "number" && list.count !== number) return false;
      if (!search) return true;
      const metadata = [
        list.title,
        list.tibetan,
        list.phonetic,
        list.category,
        list.desc,
      ]
        .join(" ")
        .toLocaleLowerCase();
      if (metadata.includes(search)) return true;
      return list.items.some((item) =>
        [item.english, item.tibetan, item.phonetic, item.meaning]
          .join(" ")
          .toLocaleLowerCase()
          .includes(search)
      );
    });
  }, [category, number, query]);

  const selected =
    filtered.find((list) => list.id === selectedId) ?? filtered[0];
  const selectedProgress = selected ? progress[selected.id] : undefined;
  const selectedTheme = selected
    ? THEME_CHECKS.find((check) => check.category === selected.category)
    : undefined;
  const selectedThemeProgress = selectedTheme
    ? themeProgress[selectedTheme.id]
    : undefined;

  const toggleSubject = (subject: CulturalCategory) => {
    setCollapsedSubjects((current) =>
      current.includes(subject)
        ? current.filter((entry) => entry !== subject)
        : [...current, subject]
    );
  };

  const explored = CULTURAL_LISTS.filter((list) => {
    const record = progress[list.id];
    return Boolean(
      record && (record.learnedItemIds.length > 0 || record.attempts > 0)
    );
  }).length;
  const mastered = CULTURAL_LISTS.filter(
    (list) => progress[list.id]?.mastered
  ).length;
  const itemsLearned = Object.values(progress).reduce(
    (total, record) => total + record.learnedItemIds.length,
    0
  );
  const filteredSearchActive =
    category !== "All" || number !== "All" || query.trim().length > 0;
  const reset = () => {
    setCategory("All");
    setNumber("All");
    setQuery("");
  };

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-4 pt-8 pb-8" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-5">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 -my-2.5 items-center gap-2 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>

        {/* Hero Section */}
        <section className="border-b border-border-subtle pb-7">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-brand-dark">
                <ListOrdered className="size-4" /> Numbered wisdom
              </p>
              <p
                lang="bo"
                className="mt-3 font-tibetan text-3xl leading-[1.9] text-brand-dark"
              >
                ཆོས་ཀྱི་རྣམ་གྲངས།
              </p>
              <h1 className="mt-1 font-serif font-normal text-4xl leading-tight text-ink sm:text-5xl">
                Treasury of Lists
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-light sm:text-base">
                Master {CULTURAL_LISTS.length} traditional Tibetan
                groupings—from auspicious symbols and lunar months to
                foundational Buddhist philosophy and cosmology.
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-3 divide-x divide-border-subtle rounded-2xl border border-border-subtle bg-surface px-2 py-4 shadow-2xs">
              <Stat
                value={`${explored}/${CULTURAL_LISTS.length}`}
                label="Explored"
              />
              <Stat value={String(itemsLearned)} label="Items learned" />
              <Stat
                value={`${mastered}/${CULTURAL_LISTS.length}`}
                label="Mastered"
              />
            </div>
          </div>
        </section>

        {/* Category & Number Filters */}
        <section aria-label="Collection filters" className="py-5 sm:py-6">
          <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(["All", ...CULTURAL_CATEGORIES] as CategoryFilter[]).map(
              (entry) => {
                const active = category === entry;
                const count =
                  entry === "All"
                    ? CULTURAL_LISTS.length
                    : CULTURAL_LISTS.filter((list) => list.category === entry)
                        .length;
                return (
                  <button
                    key={entry}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(entry)}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-bold sm:text-sm transition-colors cursor-pointer ${
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-border-subtle bg-surface text-ink hover:border-brand"
                    }`}
                  >
                    {entry}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                        active
                          ? "bg-white/15 text-brand"
                          : "bg-paper text-ink-muted"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              }
            )}
          </div>

          <div className="mt-3.5 flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                By number
              </span>
              <div className="flex flex-nowrap gap-1 overflow-x-auto pb-0.5 lg:flex-wrap lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {NUMBER_FILTERS.map((entry) => (
                  <button
                    key={String(entry)}
                    type="button"
                    aria-pressed={number === entry}
                    onClick={() => setNumber(entry)}
                    className={`min-h-9 min-w-9 shrink-0 rounded-lg px-2.5 text-xs font-bold transition-colors cursor-pointer ${
                      number === entry
                        ? "bg-brand text-ink"
                        : "text-ink-light hover:bg-paper hover:text-ink"
                    }`}
                  >
                    {entry}
                  </button>
                ))}
              </div>
            </div>

            <label className="relative block w-full lg:max-w-xs">
              <span className="sr-only">Search cultural lists</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search titles, Tibetan, or items…"
                className="min-h-11 w-full rounded-xl border border-border-subtle bg-paper px-10 text-base sm:text-sm text-ink outline-none placeholder:text-ink-muted focus:border-brand"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
          </div>
        </section>

        {/* Two-Column Collection Chooser */}
        <section className="pb-12" aria-label="Collection chooser">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif font-normal text-2xl text-ink">
                Choose a collection
              </h2>
              <p className="mt-1 text-xs text-ink-light">
                Showing {filtered.length} of {CULTURAL_LISTS.length} collections
                · {CULTURAL_ITEM_COUNT} study items
              </p>
            </div>
            {filteredSearchActive && (
              <button
                type="button"
                onClick={reset}
                className="min-h-10 text-xs font-bold text-brand-dark underline hover:text-ink cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {selected ? (
            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              {/* Left: Collapsible Subject Accordions */}
              <nav
                aria-label="Treasury subjects"
                className="space-y-4 md:max-h-[70vh] md:overflow-y-auto md:pr-1 custom-scrollbar"
              >
                {CULTURAL_CATEGORIES.map((subject) => {
                  const lists = filtered.filter(
                    (list) => list.category === subject
                  );
                  if (!lists.length) return null;
                  const theme = THEME_CHECKS.find(
                    (check) => check.category === subject
                  );
                  const open = !collapsedSubjects.includes(subject);
                  const subjectMastered = lists.filter(
                    (list) => progress[list.id]?.mastered
                  ).length;

                  return (
                    <div
                      key={subject}
                      className="border-b border-border-subtle pb-3"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSubject(subject)}
                        aria-expanded={open}
                        className="flex min-h-11 w-full items-center justify-between gap-3 py-1 text-left cursor-pointer"
                      >
                        <span className="min-w-0">
                          <span
                            lang="bo"
                            className="block font-tibetan text-base leading-[1.8] text-ink-light"
                          >
                            {theme?.tibetan}
                          </span>
                          <span className="block text-sm font-bold text-ink">
                            {subject}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-xs text-ink-muted">
                          <span>
                            {lists.length} lists · {subjectMastered} mastered
                          </span>
                          <ChevronDown
                            className={`size-4 transition-transform ${
                              open ? "" : "-rotate-90"
                            }`}
                          />
                        </span>
                      </button>

                      {open && (
                        <ul className="mt-2 divide-y divide-border-subtle/70 border-y border-border-subtle">
                          {lists.map((list) => {
                            const record = progress[list.id];
                            const active = list.id === selected.id;
                            return (
                              <li key={list.id}>
                                <div
                                  className={`flex items-center justify-between gap-2 border-l-2 transition-colors ${
                                    active
                                      ? "border-brand bg-brand-light/60"
                                      : "border-transparent hover:bg-surface"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => setSelectedId(list.id)}
                                    aria-current={active ? "true" : undefined}
                                    className="grid flex-1 min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-3 px-3 py-2.5 text-left cursor-pointer"
                                  >
                                    <span className="min-w-0">
                                      <span
                                        lang="bo"
                                        className="block font-tibetan text-sm leading-[1.85] text-ink-light"
                                      >
                                        {list.tibetan}
                                      </span>
                                      <span className="block text-sm font-semibold text-ink">
                                        {list.title}
                                      </span>
                                    </span>
                                    <span className="flex shrink-0 items-center gap-2 text-xs text-ink-muted tabular-nums">
                                      <span className="min-w-6 text-center">
                                        {list.count}
                                      </span>
                                      {record?.mastered ? (
                                        <Award
                                          aria-label="Mastered"
                                          className="size-4 text-brand-dark"
                                        />
                                      ) : (
                                        <span className="size-4" />
                                      )}
                                    </span>
                                  </button>

                                  {active && (
                                    <Link
                                      href={`/dashboard/lists/${list.id}`}
                                      className="md:hidden mr-2 shrink-0 inline-flex min-h-11 items-center gap-1 rounded-full bg-ink px-3.5 text-xs font-bold text-white"
                                    >
                                      Open <ArrowRight className="size-3.5" />
                                    </Link>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      {!open && selected.category === subject && (
                        <p className="pt-2 text-xs text-ink-muted">
                          Selected: {selected.title}
                        </p>
                      )}
                    </div>
                  );
                })}
              </nav>

              {/* Right: Sticky Selected Collection Preview + Theme & Grand Checks */}
              <div className="md:sticky md:top-6 md:self-start">
                <div
                  className="border-l-2 border-brand pl-5"
                  aria-label="Selected collection"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p
                      lang="bo"
                      className="font-tibetan text-xl leading-[1.9] text-ink/75"
                    >
                      {selected.tibetan}
                    </p>
                    <ListAudioButton
                      audioKey={`preview::${selected.id}`}
                      audioFile={getCulturalListTitleAudio(selected.id)}
                      label={`Play ${selected.title} in Tibetan`}
                      showSlow
                      compact
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif font-normal text-2xl leading-tight text-ink">
                      {selected.title}
                    </h3>
                    {selectedProgress?.mastered && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <Award className="size-4 text-brand-dark" /> Mastered
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs italic text-ink-light">
                    {selected.phonetic}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-light">
                    {selected.desc}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span>{selected.category}</span>
                    <span>Traditional count: {selected.count}</span>
                    <span>{selected.items.length} study items</span>
                    <span>
                      Best score:{" "}
                      {selectedProgress?.attempts
                        ? `${Math.round(selectedProgress.bestScore * 100)}%`
                        : "Not tested"}
                    </span>
                  </div>
                  <div className="mt-4">
                    <p className="mb-2 text-xs text-ink-muted tabular-nums">
                      {selectedProgress?.learnedItemIds.length ?? 0} /{" "}
                      {selected.items.length} items learned
                    </p>
                    <SegmentedProgress
                      value={selectedProgress?.learnedItemIds.length ?? 0}
                      total={selected.items.length}
                      label={`${selected.title} progress`}
                    />
                  </div>

                  <Link
                    href={`/dashboard/lists/${selected.id}`}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand hover:bg-brand-dark px-6 text-sm font-bold text-ink shadow-xs transition-colors"
                  >
                    Open collection <ArrowRight className="size-4" />
                  </Link>

                  <div
                    className="mt-6 border-t-2 border-border-strong pt-5"
                    aria-label="Theme mastery checks"
                  >
                    {selectedTheme && (
                      <div>
                        <p
                          lang="bo"
                          className="font-tibetan text-base leading-[1.85] text-ink/75"
                        >
                          {selectedTheme.tibetan}
                        </p>
                        <h4 className="font-serif font-normal text-lg text-ink">
                          {selectedTheme.title}
                        </h4>
                        <p className="mt-1 text-xs text-ink-muted">
                          {selectedTheme.lists.length} collections ·{" "}
                          {selectedTheme.questionCount} questions · 80% to pass
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
                          Best score:{" "}
                          {selectedThemeProgress?.attempts
                            ? `${Math.round(
                                selectedThemeProgress.bestScore * 100
                              )}%`
                            : "Not tested"}
                          {selectedThemeProgress?.mastered && (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                              <Award className="size-4 text-brand-dark" />{" "}
                              Mastered
                            </span>
                          )}
                        </p>
                        <Link
                          href={`/dashboard/lists/check/${selectedTheme.id}`}
                          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink hover:bg-ink-light px-5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors"
                        >
                          <ListChecks className="size-4" /> Theme Mastery Check{" "}
                          <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    )}

                    <div className="mt-5 border-t border-border-subtle pt-4">
                      <p
                        lang="bo"
                        className="font-tibetan text-base leading-[1.85] text-ink/75"
                      >
                        {GRAND_CHECK.tibetan}
                      </p>
                      <h4 className="font-serif font-normal text-lg text-ink">
                        {GRAND_CHECK.title}
                      </h4>
                      <p className="mt-1 text-xs text-ink-muted">
                        All {CULTURAL_LISTS.length} collections ·{" "}
                        {GRAND_CHECK.questionCount} questions · 80% to pass
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
                        Best score:{" "}
                        {themeProgress[GRAND_CHECK.id]?.attempts
                          ? `${Math.round(
                              (themeProgress[GRAND_CHECK.id]?.bestScore ?? 0) *
                                100
                            )}%`
                          : "Not tested"}
                        {themeProgress[GRAND_CHECK.id]?.mastered && (
                          <Award
                            aria-label="Mastered"
                            className="size-4 text-brand-dark"
                          />
                        )}
                      </p>
                      <Link
                        href={`/dashboard/lists/check/${GRAND_CHECK.id}`}
                        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong bg-surface hover:border-ink px-5 text-xs sm:text-sm font-bold text-ink transition-colors"
                      >
                        Grand Treasury Check <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border-y border-border-subtle py-12 text-center">
              <Search className="mx-auto size-8 text-brand-dark" />
              <h3 className="mt-4 font-serif font-normal text-2xl text-ink">
                No lists match your filters
              </h3>
              <p className="mt-2 text-sm text-ink-light">
                Try a different search or reset the filters.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-6 text-sm font-bold text-ink hover:bg-brand-dark transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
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

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-1.5 text-center sm:px-5">
      <p className="font-serif text-2xl text-ink tabular-nums">{value}</p>
      <p className="mt-1 text-[9px] font-bold uppercase tracking-wider sm:tracking-widest whitespace-nowrap text-ink-muted">
        {label}
      </p>
    </div>
  );
}

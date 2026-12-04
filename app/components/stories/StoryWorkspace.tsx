// app/components/stories/StoryWorkspace.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { STORIES, type Story } from "@/app/data/stories";
import { getLesson, LEVEL_LABELS } from "@/app/data/storyLessons";
import {
  STORY_SECTIONS,
  markSection,
  type StorySection,
} from "@/app/lib/storyLearning";
import { useEntitlements } from "@/hooks/useEntitlements";
import { usePlatform } from "@/hooks/usePlatform";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { StoryCoverImage } from "./StoryCoverImage";
import { StoryLessonTabs, type StoryLang } from "./StoryLessonTabs";
import { StoryPremiumLock } from "./StoryPremiumLock";

interface StoryWorkspaceProps {
  story: Story;
}

export function StoryWorkspace({ story }: StoryWorkspaceProps) {
  const { isNative } = usePlatform();
  const { isStoryUnlocked, isChecking, hasFullStoryAccess } = useEntitlements();

  const [tab, setTab] = useState<StorySection>("read");
  const [lang, setLang] = useState<StoryLang>("bo");

  const unlocked = isStoryUnlocked(story.slug);
  const lesson = getLesson(story.slug);
  const more = STORIES.filter((s) => s.slug !== story.slug).slice(0, 3);

  // Read initial ?tab= and ?lang= without useSearchParams (static-export safe)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const t = params.get("tab");
    const l = params.get("lang");
    if (t && (STORY_SECTIONS as readonly string[]).includes(t)) {
      setTab(t as StorySection);
    } else {
      setTab("read");
    }
    if (l === "bo" || l === "en" || l === "both") {
      setLang(l);
    } else {
      setLang("bo");
    }
  }, [story.slug]);

  useEffect(() => {
    if (!isChecking && unlocked) {
      markSection(story.slug, tab);
    }
  }, [story.slug, tab, unlocked, isChecking]);

  const updateUrlQuery = (nextTab: StorySection, nextLang: StoryLang) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    params.set("tab", nextTab);
    params.set("lang", nextLang);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    window.history.replaceState(null, "", nextUrl);
  };

  const handleTabChange = (nextTab: StorySection) => {
    setTab(nextTab);
    updateUrlQuery(nextTab, lang);
  };

  const handleLangChange = (nextLang: StoryLang) => {
    setLang(nextLang);
    updateUrlQuery(tab, nextLang);
  };

  return (
    <div
      className={`min-h-full flex flex-col justify-between animate-in fade-in duration-300 ${
        isNative ? "px-4 pt-8 pb-6" : ""
      }`}
    >
      <div className="w-full max-w-5xl mx-auto">
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-3xl bg-ink shadow-md">
          <StoryCoverImage
            src={story.image}
            alt={story.englishTitle}
            tibetanTitle={story.tibetanTitle}
            tag={story.tag}
            variant="hero"
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#091e36]/88 via-ink/75 to-[#091e36]/95" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#091e36]/80 via-[#091e36]/40 to-transparent" />

          <div className="relative z-10 px-6 pb-10 pt-8 sm:px-10 lg:px-12 lg:pb-14">
            <Link
              href="/dashboard/stories"
              className="-my-2.5 inline-flex min-h-[44px] items-center gap-2 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white/80 hover:text-brand transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Stories
            </Link>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-brand px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
                {story.tag}
              </span>
              <span className="rounded-full border border-white/35 px-3 py-1 text-[11px] font-bold text-white">
                {LEVEL_LABELS[lesson.level]}
              </span>
              {!unlocked && !isChecking && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-brand/40 px-3 py-1 text-[11px] font-bold text-brand">
                  <Lock className="h-3 w-3" /> Premium
                </span>
              )}
              <span className="text-xs sm:text-sm text-white/80">
                {story.minutes} min read · {lesson.vocab.length} words ·{" "}
                {lesson.grammar.length} grammar points
              </span>
            </div>

            <p
              lang="bo"
              className="mt-5 font-tibetan text-3xl sm:text-4xl leading-[1.6] text-brand"
            >
              {story.tibetanTitle}
            </p>
            <h1 className="mt-2 font-serif font-normal text-3xl sm:text-5xl leading-[1.1] text-white">
              {story.englishTitle}
            </h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-white/80">
              {story.description}
            </p>
          </div>
        </section>

        {/* Lesson Content or Entitlement Gate */}
        {isChecking ? (
          <div className="mt-8 rounded-2xl border border-border-subtle bg-surface p-10 text-center text-sm text-ink-muted">
            Loading story lesson…
          </div>
        ) : !unlocked ? (
          <div className="mt-8">
            <StoryPremiumLock
              storyTitle={story.englishTitle}
              tibetanTitle={story.tibetanTitle}
            />
          </div>
        ) : (
          <StoryLessonTabs
            story={story}
            tab={tab}
            lang={lang}
            onLang={handleLangChange}
            onTab={handleTabChange}
          />
        )}

        {/* More Stories */}
        <section className="mt-16 pb-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink">
              More Stories
            </h2>
            <Link
              href="/dashboard/stories"
              className="text-xs font-bold uppercase tracking-[0.16em] text-brand-dark hover:text-ink transition-colors"
            >
              View all 9
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {more.map((s) => {
              const sUnlocked = isStoryUnlocked(s.slug);
              return (
                <Link
                  key={s.slug}
                  href={`/dashboard/stories/${s.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xs transition-all hover:-translate-y-1 hover:border-brand hover:shadow-md"
                >
                  <div className="relative h-44 overflow-hidden bg-[#091e36]">
                    <StoryCoverImage
                      src={s.image}
                      alt={s.englishTitle}
                      tibetanTitle={s.tibetanTitle}
                      tag={s.tag}
                      variant="card"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {!hasFullStoryAccess && !sUnlocked && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-ink/85 border border-brand/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand">
                        <Lock className="h-3 w-3" /> Premium
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-medium text-ink-muted">
                      {s.tag} · {s.minutes} min read
                    </p>
                    <p
                      lang="bo"
                      className="mt-2 font-tibetan text-lg leading-[1.7] text-brand-dark"
                    >
                      {s.tibetanTitle}
                    </p>
                    <h3 className="mt-0.5 font-serif font-normal text-lg text-ink leading-snug">
                      {s.englishTitle}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-12">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}

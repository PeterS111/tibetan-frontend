// app/components/announcements/AnnouncementBanner.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Megaphone,
  Calendar,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  useAnnouncements,
  type AnnouncementBadgeType,
  type AnnouncementItem,
} from "@/hooks/useAnnouncements";

export type AnnouncementBannerVariant =
  | "landing"
  | "dashboard-desktop"
  | "dashboard-mobile";

interface AnnouncementBannerProps {
  variant: AnnouncementBannerVariant;
  /** Optional preview item used inside the Owner Vault editor */
  previewItem?: AnnouncementItem;
}

const TIBETAN_CHAR_RE = /[\u0F00-\u0FFF]/;

const BADGE_META: Record<
  AnnouncementBadgeType,
  { label: string; pillClass: string; Icon: typeof Megaphone }
> = {
  news: {
    label: "News",
    pillClass: "bg-brand-light text-brand-dark border-brand/45",
    Icon: Megaphone,
  },
  event: {
    label: "Event",
    pillClass: "bg-ink text-brand border-ink",
    Icon: Calendar,
  },
  update: {
    label: "Update",
    pillClass: "bg-paper text-ink border-border-strong",
    Icon: Sparkles,
  },
};

function getBadgeMeta(badgeType?: string) {
  const key = (badgeType || "news").toLowerCase() as AnnouncementBadgeType;
  return BADGE_META[key] || BADGE_META.news;
}

function isInternalPath(url: string): boolean {
  return url.startsWith("/") && !url.startsWith("//");
}

function AnnouncementCta({
  label,
  url,
  className,
}: {
  label: string;
  url: string;
  className: string;
}) {
  const cleanUrl = (url || "").trim();
  if (!cleanUrl) return null;
  const cleanLabel = (label || "").trim() || "Learn more";

  if (isInternalPath(cleanUrl)) {
    return (
      <Link href={cleanUrl} className={className}>
        <span>{cleanLabel}</span>
        <ArrowRight size={14} className="shrink-0" />
      </Link>
    );
  }

  return (
    <a
      href={cleanUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <span>{cleanLabel}</span>
      <ExternalLink size={13} className="shrink-0" />
    </a>
  );
}

export function AnnouncementBanner({
  variant,
  previewItem,
}: AnnouncementBannerProps) {
  const isPreview = Boolean(previewItem);
  const dismissible = !isPreview && variant !== "landing";

  const { announcements: fetchedItems, dismiss } = useAnnouncements({
    dismissible,
    enabled: !isPreview,
  });

  const items = previewItem ? [previewItem] : fetchedItems;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= items.length && items.length > 0) {
      setActiveIndex(items.length - 1);
    }
  }, [activeIndex, items.length]);

  if (items.length === 0) {
    return null;
  }

  const current = items[Math.min(activeIndex, items.length - 1)];
  if (!current) return null;

  const { label: badgeLabel, pillClass, Icon: BadgeIcon } = getBadgeMeta(
    current.badge_type
  );
  const hasMultiple = items.length > 1;
  const bodyHasTibetan = TIBETAN_CHAR_RE.test(current.body || "");

  const handlePrev = () =>
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % items.length);

  // ============================================================================
  // VARIANT 1: DESKTOP PUBLIC LANDING (Non-dismissible parchment editorial strip)
  // ============================================================================
  if (variant === "landing") {
    return (
      <section
        aria-label="Site announcements"
        className="bg-paper border-b border-border-subtle"
      >
        <div className="max-w-6xl mx-auto px-6 py-5 sm:py-6">
          <div className="bg-surface border border-border-subtle border-l-4 border-l-brand rounded-2xl px-5 py-4 sm:px-6 sm:py-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-brand-light border border-brand/35 text-brand-dark flex items-center justify-center shrink-0 mt-0.5">
                <BadgeIcon size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-[0.16em] ${pillClass}`}
                  >
                    {badgeLabel}
                  </span>
                  {hasMultiple && (
                    <span className="text-[11px] font-semibold text-ink-muted tabular-nums">
                      {activeIndex + 1} of {items.length}
                    </span>
                  )}
                </div>

                <h2 className="font-serif font-normal text-lg sm:text-xl text-ink leading-snug break-words">
                  {current.title}
                </h2>

                {current.tibetan_text && (
                  <p
                    lang="bo"
                    className="font-tibetan text-lg sm:text-xl text-ink leading-[2.0] py-0.5 break-words"
                  >
                    {current.tibetan_text}
                  </p>
                )}

                <p
                  className={`text-sm text-ink-light mt-1 whitespace-pre-line break-words ${
                    bodyHasTibetan ? "leading-[1.9]" : "leading-relaxed"
                  }`}
                >
                  {current.body}
                </p>
              </div>
            </div>

            {(current.cta_url || hasMultiple) && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0 lg:pl-4">
                <AnnouncementCta
                  label={current.cta_label}
                  url={current.cta_url}
                  className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-full bg-ink hover:bg-ink-light text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
                />

                {hasMultiple && (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous announcement"
                      className="min-h-11 min-w-11 rounded-full bg-paper border border-border-subtle hover:border-ink text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next announcement"
                      className="min-h-11 min-w-11 rounded-full bg-paper border border-border-subtle hover:border-ink text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // ============================================================================
  // VARIANT 2: DESKTOP DASHBOARD (Dismissible editorial card above 4-card hub)
  // ============================================================================
  if (variant === "dashboard-desktop") {
    return (
      <div
        role="region"
        aria-label="Announcement"
        className="mb-6 bg-surface border border-brand/45 border-l-4 border-l-brand rounded-2xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-brand-light border border-brand/35 text-brand-dark flex items-center justify-center shrink-0 mt-0.5">
            <BadgeIcon size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-[0.16em] ${pillClass}`}
              >
                {badgeLabel}
              </span>
              {hasMultiple && (
                <span className="text-[11px] font-semibold text-ink-muted tabular-nums">
                  {activeIndex + 1} / {items.length}
                </span>
              )}
            </div>

            <h2 className="font-serif font-normal text-lg sm:text-xl text-ink leading-snug break-words">
              {current.title}
            </h2>

            {current.tibetan_text && (
              <p
                lang="bo"
                className="font-tibetan text-lg text-ink leading-[2.0] py-0.5 break-words"
              >
                {current.tibetan_text}
              </p>
            )}

            <p
              className={`text-xs sm:text-sm text-ink-light mt-1 whitespace-pre-line break-words ${
                bodyHasTibetan ? "leading-[1.9]" : "leading-relaxed"
              }`}
            >
              {current.body}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 md:pl-3">
          <AnnouncementCta
            label={current.cta_label}
            url={current.cta_url}
            className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2 rounded-full bg-ink hover:bg-ink-light text-white text-xs font-bold transition-colors shadow-xs"
          />

          {hasMultiple && (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous announcement"
                className="min-h-11 min-w-11 rounded-full bg-paper border border-border-subtle hover:border-ink text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next announcement"
                className="min-h-11 min-w-11 rounded-full bg-paper border border-border-subtle hover:border-ink text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}

          {dismissible && (
            <button
              type="button"
              onClick={() => dismiss(current)}
              aria-label="Dismiss announcement"
              className="min-h-11 min-w-11 rounded-full bg-paper border border-border-subtle hover:border-ink text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // VARIANT 3: MOBILE DASHBOARD (Compact dismissible card below Tashi Delek)
  // ============================================================================
  return (
    <div
      role="region"
      aria-label="Announcement"
      className="mb-5 w-full min-w-0 bg-surface border border-brand/50 border-l-4 border-l-brand rounded-2xl p-4 shadow-2xs overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-[0.14em] shrink-0 ${pillClass}`}
          >
            <BadgeIcon size={11} />
            {badgeLabel}
          </span>
          {hasMultiple && (
            <span className="text-[11px] font-semibold text-ink-muted tabular-nums shrink-0">
              {activeIndex + 1}/{items.length}
            </span>
          )}
        </div>

        <div className="flex items-center -mr-2 -my-2 shrink-0">
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous announcement"
                className="min-h-11 min-w-11 flex items-center justify-center text-ink-muted active:text-ink rounded-full"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next announcement"
                className="min-h-11 min-w-11 flex items-center justify-center text-ink-muted active:text-ink rounded-full"
              >
                <ChevronRight size={17} />
              </button>
            </>
          )}
          {dismissible && (
            <button
              type="button"
              onClick={() => dismiss(current)}
              aria-label="Dismiss announcement"
              className="min-h-11 min-w-11 flex items-center justify-center text-ink-muted active:text-ink rounded-full"
            >
              <X size={17} />
            </button>
          )}
        </div>
      </div>

      <h2 className="font-serif font-normal text-lg text-ink leading-snug break-words">
        {current.title}
      </h2>

      {current.tibetan_text && (
        <p
          lang="bo"
          className="font-tibetan text-base text-ink leading-[2.0] py-0.5 break-words"
        >
          {current.tibetan_text}
        </p>
      )}

      <p
        className={`text-xs text-ink-light mt-1 whitespace-pre-line break-words ${
          bodyHasTibetan ? "leading-[1.9]" : "leading-relaxed"
        }`}
      >
        {current.body}
      </p>

      {current.cta_url && (
        <div className="mt-3">
          <AnnouncementCta
            label={current.cta_label}
            url={current.cta_url}
            className="w-full inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2.5 rounded-full bg-ink active:bg-ink-light text-white text-xs font-bold shadow-xs"
          />
        </div>
      )}
    </div>
  );
}

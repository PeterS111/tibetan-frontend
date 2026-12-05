// hooks/useAnnouncements.ts
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

export type AnnouncementBadgeType = "news" | "event" | "update";
export type AnnouncementStatus = "live" | "scheduled" | "expired" | "unpublished";

export interface AnnouncementItem {
  id: number;
  title: string;
  body: string;
  tibetan_text: string;
  badge_type: AnnouncementBadgeType;
  cta_label: string;
  cta_url: string;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_by?: string;
  created_at: string;
  updated_at: string;
  status?: AnnouncementStatus;
}

const DISMISSED_STORAGE_KEY = "loplao_dismissed_announcements_v1";
const CLIENT_CACHE_TTL_MS = 60_000;

let cachedAnnouncements: AnnouncementItem[] | null = null;
let cacheExpiresAt = 0;
let inflightRequest: Promise<AnnouncementItem[]> | null = null;

export function getAnnouncementDismissKey(item: Pick<AnnouncementItem, "id" | "updated_at" | "created_at">): string {
  return `${item.id}:${item.updated_at || item.created_at || "v1"}`;
}

export function invalidateAnnouncementsClientCache(): void {
  cachedAnnouncements = null;
  cacheExpiresAt = 0;
  inflightRequest = null;
}

function readDismissedKeys(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DISMISSED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeDismissedKeys(keys: string[]): void {
  if (typeof window === "undefined") return;
  try {
    // Keep the most recent 100 dismissed keys so localStorage stays tiny
    const trimmed = keys.slice(-100);
    window.localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

async function fetchPublicAnnouncements(): Promise<AnnouncementItem[]> {
  const now = Date.now();
  if (cachedAnnouncements !== null && now < cacheExpiresAt) {
    return cachedAnnouncements;
  }

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
  if (!apiBase) {
    return [];
  }

  if (inflightRequest) {
    return inflightRequest;
  }

  inflightRequest = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`${apiBase}/api/announcements`, {
        signal: controller.signal,
      });
      if (!res.ok) return [];
      const data = await res.json();
      const list: AnnouncementItem[] = Array.isArray(data?.announcements)
        ? data.announcements
        : [];
      cachedAnnouncements = list;
      cacheExpiresAt = Date.now() + CLIENT_CACHE_TTL_MS;
      return list;
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
      inflightRequest = null;
    }
  })();

  return inflightRequest;
}

export function useAnnouncements(options: { dismissible?: boolean; enabled?: boolean } = {}) {
  const { dismissible = false, enabled = true } = options;

  const [allAnnouncements, setAllAnnouncements] = useState<AnnouncementItem[]>(() =>
    enabled && cachedAnnouncements && Date.now() < cacheExpiresAt ? cachedAnnouncements : []
  );
  const [loading, setLoading] = useState<boolean>(
    enabled && !(cachedAnnouncements && Date.now() < cacheExpiresAt)
  );
  const [dismissedKeys, setDismissedKeys] = useState<string[]>([]);

  useEffect(() => {
    if (!dismissible) return;
    setDismissedKeys(readDismissedKeys());
  }, [dismissible]);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let active = true;
    fetchPublicAnnouncements()
      .then((items) => {
        if (!active) return;
        setAllAnnouncements(items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  const dismiss = useCallback(
    (item: AnnouncementItem) => {
      if (!dismissible) return;
      const key = getAnnouncementDismissKey(item);
      setDismissedKeys((prev) => {
        if (prev.includes(key)) return prev;
        const next = [...prev, key];
        writeDismissedKeys(next);
        return next;
      });
    },
    [dismissible]
  );

  const visibleAnnouncements = useMemo(() => {
    if (!dismissible) return allAnnouncements;
    const dismissedSet = new Set(dismissedKeys);
    return allAnnouncements.filter((item) => !dismissedSet.has(getAnnouncementDismissKey(item)));
  }, [allAnnouncements, dismissible, dismissedKeys]);

  return {
    announcements: visibleAnnouncements,
    loading,
    dismiss,
  };
}

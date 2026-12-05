// app/components/admin/OwnerAnnouncementsTab.tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@clerk/clerk-react";
import {
  Megaphone,
  Calendar,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Clock,
  X,
  Save,
} from "lucide-react";
import {
  invalidateAnnouncementsClientCache,
  type AnnouncementBadgeType,
  type AnnouncementItem,
  type AnnouncementStatus,
} from "@/hooks/useAnnouncements";
import { AnnouncementBanner } from "@/app/components/announcements/AnnouncementBanner";

interface OwnerAnnouncementsTabProps {
  vaultToken: string;
  onUnauthorized: (notice?: string) => void;
}

const BADGE_OPTIONS: {
  id: AnnouncementBadgeType;
  label: string;
  Icon: typeof Megaphone;
}[] = [
  { id: "news", label: "News", Icon: Megaphone },
  { id: "event", label: "Event", Icon: Calendar },
  { id: "update", label: "Update", Icon: Sparkles },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Converts a stored UTC ISO string into local YYYY-MM-DDTHH:mm for <input type="datetime-local"> */
function utcIsoToLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(
    d.getHours()
  )}:${pad2(d.getMinutes())}`;
}

/** Converts a <input type="datetime-local"> value into a UTC ISO string (or null when empty) */
function localInputToUtcIso(localStr: string): string | null {
  const clean = (localStr || "").trim();
  if (!clean) return null;
  const d = new Date(clean);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function formatLocalDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function getStatusBadge(status?: AnnouncementStatus) {
  switch (status) {
    case "live":
      return {
        label: "Live",
        cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
      };
    case "scheduled":
      return {
        label: "Scheduled",
        cls: "bg-sky-50 text-sky-800 border-sky-200",
      };
    case "expired":
      return {
        label: "Expired",
        cls: "bg-amber-50 text-amber-800 border-amber-200",
      };
    default:
      return {
        label: "Unpublished",
        cls: "bg-paper text-ink-muted border-border-strong",
      };
  }
}

export function OwnerAnnouncementsTab({
  vaultToken,
  onUnauthorized,
}: OwnerAnnouncementsTabProps) {
  const { getToken } = useAuth();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form state (shared between Create and Edit)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tibetanText, setTibetanText] = useState("");
  const [badgeType, setBadgeType] = useState<AnnouncementBadgeType>("news");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [startsAtLocal, setStartsAtLocal] = useState("");
  const [endsAtLocal, setEndsAtLocal] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Per-row action states
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setTitle("");
    setBody("");
    setTibetanText("");
    setBadgeType("news");
    setCtaLabel("");
    setCtaUrl("");
    setIsActive(true);
    setStartsAtLocal("");
    setEndsAtLocal("");
  }, []);

  const loadAnnouncements = useCallback(
    async (isManual = false) => {
      if (!vaultToken) return;
      if (isManual) setRefreshing(true);
      else setLoading(true);
      setErrorMsg(null);

      try {
        const clerkToken = await getToken();
        if (!clerkToken) throw new Error("Authentication unavailable.");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/announcements`,
          {
            headers: {
              Authorization: `Bearer ${clerkToken}`,
              "X-Payments-Token": vaultToken,
            },
          }
        );

        if (res.status === 401) {
          onUnauthorized("Your Owner Vault session expired. Please unlock again.");
          return;
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Could not load announcements.");
        }

        setItems(Array.isArray(data?.announcements) ? data.announcements : []);
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load announcements."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [vaultToken, getToken, onUnauthorized]
  );

  useEffect(() => {
    loadAnnouncements(false);
  }, [loadAnnouncements]);

  const handleStartEdit = (item: AnnouncementItem) => {
    setEditingId(item.id);
    setTitle(item.title || "");
    setBody(item.body || "");
    setTibetanText(item.tibetan_text || "");
    setBadgeType(item.badge_type || "news");
    setCtaLabel(item.cta_label || "");
    setCtaUrl(item.cta_url || "");
    setIsActive(Boolean(item.is_active));
    setStartsAtLocal(utcIsoToLocalInput(item.starts_at));
    setEndsAtLocal(utcIsoToLocalInput(item.ends_at));
    setErrorMsg(null);
    setSuccessMsg(null);
    setConfirmDeleteId(null);

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle) {
      setErrorMsg("Please enter a title.");
      return;
    }
    if (!cleanBody) {
      setErrorMsg("Please enter a message body.");
      return;
    }

    const startsIso = localInputToUtcIso(startsAtLocal);
    const endsIso = localInputToUtcIso(endsAtLocal);
    if (startsAtLocal.trim() && !startsIso) {
      setErrorMsg("Start date/time is invalid.");
      return;
    }
    if (endsAtLocal.trim() && !endsIso) {
      setErrorMsg("End date/time is invalid.");
      return;
    }
    if (startsIso && endsIso && new Date(endsIso) <= new Date(startsIso)) {
      setErrorMsg("End date/time must be later than start date/time.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const clerkToken = await getToken();
      if (!clerkToken) throw new Error("Authentication unavailable.");

      const payload = {
        title: cleanTitle,
        body: cleanBody,
        tibetan_text: tibetanText.trim(),
        badge_type: badgeType,
        cta_label: ctaLabel.trim(),
        cta_url: ctaUrl.trim(),
        is_active: isActive,
        starts_at: startsIso,
        ends_at: endsIso,
      };

      const isEditing = editingId !== null;
      const endpoint = isEditing
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/admin/announcements/${editingId}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/admin/announcements`;

      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          Authorization: `Bearer ${clerkToken}`,
          "X-Payments-Token": vaultToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        onUnauthorized("Your Owner Vault session expired. Please unlock again.");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || data?.detail || "Could not save announcement.");
      }

      invalidateAnnouncementsClientCache();
      resetForm();
      setSuccessMsg(
        isEditing
          ? "Announcement updated successfully."
          : "Announcement created successfully."
      );
      await loadAnnouncements(true);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save announcement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: AnnouncementItem) => {
    if (togglingId !== null) return;
    setTogglingId(item.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const clerkToken = await getToken();
      if (!clerkToken) throw new Error("Authentication unavailable.");

      const nextActive = !item.is_active;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/announcements/${item.id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${clerkToken}`,
            "X-Payments-Token": vaultToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ is_active: nextActive }),
        }
      );

      if (res.status === 401) {
        onUnauthorized("Your Owner Vault session expired. Please unlock again.");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not update status.");
      }

      invalidateAnnouncementsClientCache();
      if (editingId === item.id) {
        setIsActive(nextActive);
      }
      setSuccessMsg(
        nextActive
          ? `"${item.title}" is now active.`
          : `"${item.title}" has been unpublished.`
      );
      await loadAnnouncements(true);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (item: AnnouncementItem) => {
    if (deletingId !== null) return;
    setDeletingId(item.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const clerkToken = await getToken();
      if (!clerkToken) throw new Error("Authentication unavailable.");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/announcements/${item.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${clerkToken}`,
            "X-Payments-Token": vaultToken,
          },
        }
      );

      if (res.status === 401) {
        onUnauthorized("Your Owner Vault session expired. Please unlock again.");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not delete announcement.");
      }

      invalidateAnnouncementsClientCache();
      if (editingId === item.id) {
        resetForm();
      }
      setConfirmDeleteId(null);
      setSuccessMsg(`Deleted "${item.title}".`);
      await loadAnnouncements(true);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not delete announcement."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const liveCount = items.filter((i) => i.status === "live").length;
  const scheduledCount = items.filter((i) => i.status === "scheduled").length;
  const inactiveCount = items.filter(
    (i) => i.status === "unpublished" || i.status === "expired"
  ).length;

  const hasPreviewContent = Boolean(title.trim() || body.trim() || tibetanText.trim());
  const previewItem: AnnouncementItem = {
    id: editingId ?? 0,
    title: title.trim() || "Announcement title preview",
    body: body.trim() || "Your announcement message will appear here.",
    tibetan_text: tibetanText.trim(),
    badge_type: badgeType,
    cta_label: ctaLabel.trim() || (ctaUrl.trim() ? "Learn more" : ""),
    cta_url: ctaUrl.trim(),
    is_active: isActive,
    starts_at: localInputToUtcIso(startsAtLocal),
    ends_at: localInputToUtcIso(endsAtLocal),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Compact Status Overview */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface border border-border-subtle rounded-2xl p-4 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 mb-1">
            Live Now
          </div>
          <div className="font-serif text-2xl sm:text-3xl text-ink tabular-nums">
            {liveCount}
          </div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-2xl p-4 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-widest text-sky-700 mb-1">
            Scheduled
          </div>
          <div className="font-serif text-2xl sm:text-3xl text-ink tabular-nums">
            {scheduledCount}
          </div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-2xl p-4 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
            Draft / Expired
          </div>
          <div className="font-serif text-2xl sm:text-3xl text-ink tabular-nums">
            {inactiveCount}
          </div>
        </div>
      </div>

      {/* 2. Create / Edit Announcement Form */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="bg-surface border border-border-subtle rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-dark mb-0.5">
              {editingId !== null ? `Editing Announcement #${editingId}` : "New Site Announcement"}
            </div>
            <h3 className="font-serif text-xl sm:text-2xl text-ink">
              {editingId !== null ? "Edit Announcement" : "Create Announcement"}
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Live announcements appear on the Desktop Landing page, Desktop Dashboard, and Mobile Dashboard.
            </p>
          </div>

          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                resetForm();
                setErrorMsg(null);
              }}
              className="self-start sm:self-center inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-full bg-paper border border-border-strong hover:border-ink text-xs font-bold text-ink cursor-pointer"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>

        {/* Badge Type & Active Toggle */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-7">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1.5">
              Badge Type
            </label>
            <div className="flex flex-wrap gap-2">
              {BADGE_OPTIONS.map(({ id, label, Icon }) => {
                const selected = badgeType === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setBadgeType(id)}
                    className={`inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      selected
                        ? "bg-ink text-brand border-ink shadow-xs"
                        : "bg-paper/70 text-ink-light border-border-subtle hover:border-ink"
                    }`}
                  >
                    <Icon size={14} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-5">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1.5">
              Visibility
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className={`w-full min-h-11 px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-paper border-border-strong text-ink-muted"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {isActive ? <Eye size={15} className="text-emerald-700" /> : <EyeOff size={15} />}
                {isActive ? "Active (Published)" : "Inactive (Unpublished Draft)"}
              </span>
              <span
                className={`w-9 h-5 rounded-full relative transition-colors shrink-0 ${
                  isActive ? "bg-emerald-600" : "bg-border-strong"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                    isActive ? "left-4.5" : "left-0.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
            Title <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Autumn Live Tibetan Course Enrolment Open"
            className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-strong focus:border-ink text-base sm:text-sm text-ink focus:outline-none"
          />
        </div>

        {/* Optional Tibetan Text */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
            Tibetan Text (Optional)
          </label>
          <textarea
            lang="bo"
            rows={2}
            maxLength={1000}
            value={tibetanText}
            onChange={(e) => setTibetanText(e.target.value)}
            placeholder="བཀྲ་ཤིས་བདེ་ལེགས། — Optional Tibetan greeting or heading"
            className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink font-tibetan text-base sm:text-lg leading-[2.0] text-ink focus:outline-none"
          />
        </div>

        {/* Message Body */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
            Message Body <span className="text-rose-600">*</span>
          </label>
          <textarea
            required
            rows={3}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share course dates, new lessons, community events, or site updates..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-strong focus:border-ink text-base sm:text-sm leading-relaxed text-ink focus:outline-none"
          />
        </div>

        {/* Optional Call-To-Action */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
              CTA Button Label (Optional)
            </label>
            <input
              type="text"
              maxLength={80}
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="e.g. View Live Courses"
              className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-base sm:text-sm text-ink focus:outline-none"
            />
          </div>
          <div className="md:col-span-7">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
              CTA Link (Optional — /path or https://...)
            </label>
            <input
              type="text"
              maxLength={500}
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
              placeholder="/courses or https://loplao.com/oxford-visitorship"
              className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-base sm:text-sm text-ink focus:outline-none"
            />
          </div>
        </div>

        {/* Optional Start & End Schedule (Local timezone -> UTC ISO on submit) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                Start Date &amp; Time (Optional, local time)
              </label>
              {startsAtLocal && (
                <button
                  type="button"
                  onClick={() => setStartsAtLocal("")}
                  className="text-[11px] font-bold text-ink-muted hover:text-ink cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <input
              type="datetime-local"
              value={startsAtLocal}
              onChange={(e) => setStartsAtLocal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-base sm:text-sm text-ink focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                End Date &amp; Time (Optional, local time)
              </label>
              {endsAtLocal && (
                <button
                  type="button"
                  onClick={() => setEndsAtLocal("")}
                  className="text-[11px] font-bold text-ink-muted hover:text-ink cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <input
              type="datetime-local"
              value={endsAtLocal}
              onChange={(e) => setEndsAtLocal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-base sm:text-sm text-ink focus:outline-none"
            />
          </div>
        </div>

        {/* Live Card Preview */}
        {hasPreviewContent && (
          <div className="pt-2">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted mb-2">
              Live Preview
            </div>
            <div className="bg-paper rounded-2xl p-4 border border-border-subtle pointer-events-none">
              <AnnouncementBanner variant="dashboard-desktop" previewItem={previewItem} />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting || !title.trim() || !body.trim()}
            className="inline-flex items-center justify-center gap-2 min-h-11 px-6 py-2.5 rounded-full bg-ink hover:bg-ink-light text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 size={15} className="animate-spin" />
            ) : editingId !== null ? (
              <Save size={15} />
            ) : (
              <Plus size={15} />
            )}
            <span>
              {editingId !== null ? "Save Changes" : "Publish Announcement"}
            </span>
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center justify-center min-h-11 px-4 py-2.5 rounded-full bg-paper border border-border-strong text-xs font-bold text-ink-light hover:text-ink cursor-pointer"
            >
              Discard Changes
            </button>
          )}
        </div>
      </form>

      {/* 3. Existing Announcements List */}
      <div className="bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 bg-paper border-b border-border-subtle flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-ink">
            <Megaphone size={15} className="text-brand-dark" />
            <span>All Announcements ({items.length})</span>
          </div>
          <button
            type="button"
            onClick={() => loadAnnouncements(true)}
            disabled={refreshing}
            className="text-xs font-bold text-ink-muted hover:text-ink inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 size={24} className="animate-spin text-brand" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 px-6 text-center text-sm text-ink-muted">
            No announcements yet. Create your first announcement above to display it on the landing page and dashboard.
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {items.map((item) => {
              const statusInfo = getStatusBadge(item.status);
              const isRowBusy = togglingId === item.id || deletingId === item.id;
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <div
                  key={item.id}
                  className={`p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 ${
                    editingId === item.id ? "bg-brand-light/25" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-brand-light text-brand-dark border border-brand/40 text-[10px] font-bold uppercase tracking-wider">
                        {item.badge_type}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${statusInfo.cls}`}
                      >
                        {statusInfo.label}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        #{item.id} · Updated {formatLocalDateTime(item.updated_at || item.created_at)}
                      </span>
                    </div>

                    <h4 className="font-serif text-lg text-ink leading-snug break-words">
                      {item.title}
                    </h4>

                    {item.tibetan_text && (
                      <p
                        lang="bo"
                        className="font-tibetan text-base text-ink leading-[2.0] py-0.5 break-words"
                      >
                        {item.tibetan_text}
                      </p>
                    )}

                    <p className="text-xs sm:text-sm text-ink-light leading-relaxed whitespace-pre-line break-words">
                      {item.body}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-ink-muted">
                      {item.cta_url && (
                        <span className="inline-flex items-center gap-1 font-medium text-ink">
                          <ExternalLink size={11} className="text-brand-dark" />
                          {item.cta_label || "Learn more"} →{" "}
                          <span className="font-mono text-[10px] text-ink-muted break-all">
                            {item.cta_url}
                          </span>
                        </span>
                      )}
                      {(item.starts_at || item.ends_at) && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {item.starts_at
                            ? `From ${formatLocalDateTime(item.starts_at)}`
                            : "Immediately"}
                          {" — "}
                          {item.ends_at
                            ? `Until ${formatLocalDateTime(item.ends_at)}`
                            : "No expiry"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isRowBusy}
                      onClick={() => handleToggleActive(item)}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 py-2 rounded-full border text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                        item.is_active
                          ? "bg-paper hover:bg-amber-50 border-border-strong text-ink"
                          : "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800"
                      }`}
                    >
                      {togglingId === item.id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : item.is_active ? (
                        <EyeOff size={13} />
                      ) : (
                        <Eye size={13} />
                      )}
                      {item.is_active ? "Unpublish" : "Publish"}
                    </button>

                    <button
                      type="button"
                      disabled={isRowBusy}
                      onClick={() => handleStartEdit(item)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 py-2 rounded-full bg-surface hover:bg-paper border border-border-strong text-xs font-bold text-ink transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>

                    {isConfirmingDelete ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center justify-center gap-1 min-h-11 px-3.5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === item.id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex items-center justify-center min-h-11 px-3 py-2 rounded-full bg-paper border border-border-subtle text-xs font-bold text-ink-muted hover:text-ink cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 py-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import {
  Mic,
  Pause,
  Play,
  Square,
  Volume2,
  Copy,
  Check,
  Trash2,
  ArrowDown,
  Loader2,
  AlertCircle,
  Radio,
  X,
} from "lucide-react";
import type { LiveTranscriberController } from "@/hooks/useLiveTranscriber";

interface PartnerLangMetaLite {
  id: string;
  name: string;
  native: string;
  tibetan?: string;
}

interface LiveTranscriberPanelProps {
  live: LiveTranscriberController;
  partnerLangPref: string;
  activePartnerCfg: PartnerLangMetaLite;
  partnerLangsMap: Partial<Record<string, PartnerLangMetaLite>>;
  isEnZhMode: boolean;
  directionMode: string;
  showPhonetics: boolean;
  playingKey: string | null;
  loadingAudioKey: string | null;
  onSpeakLine: (utteranceId: string, text: string, langCode: string) => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatTimeHHMM(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export default function LiveTranscriberPanel({
  live,
  partnerLangPref,
  activePartnerCfg,
  partnerLangsMap,
  isEnZhMode,
  directionMode,
  showPhonetics,
  playingKey,
  loadingAudioKey,
  onSpeakLine,
}: LiveTranscriberPanelProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef<boolean>(true);
  const [showJumpToLive, setShowJumpToLive] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = dist < 110;
    isNearBottomRef.current = near;
    if (near) setShowJumpToLive(false);
  };

  // Auto-scroll smoothly when user is near the bottom
  useEffect(() => {
    if (live.utterances.length === 0) return;
    const el = scrollRef.current;
    if (!el) return;
    if (isNearBottomRef.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } else {
      setShowJumpToLive(true);
    }
  }, [live.utterances]);

  const jumpToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    isNearBottomRef.current = true;
    setShowJumpToLive(false);
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  const renderLangLabel = (code: string) => {
    if (code === "bo") {
      return (
        <span lang="bo" className="font-tibetan text-[13px] leading-[1.6] font-normal">
          བོད་སྐད།
        </span>
      );
    }
    if (code === "zh") return <span>中文</span>;
    if (code === "en") return <span>English</span>;
    const cfg = partnerLangsMap[code];
    return <span>{cfg ? cfg.native : code.toUpperCase()}</span>;
  };

  const handleCopyTranscript = async () => {
    const done = live.utterances.filter((u) => u.status === "done" || u.targetText);
    if (done.length === 0) return;
    const lines = done.map((u) => {
      const t = formatTimeHHMM(u.createdAt);
      const srcPh = u.sourcePhonetic ? ` (${u.sourcePhonetic})` : "";
      const tgtPh = u.targetPhonetic ? ` (${u.targetPhonetic})` : "";
      return `[${t}] ${u.sourceLang.toUpperCase()}: ${u.sourceText}${srcPh}\n→ ${u.targetLang.toUpperCase()}: ${u.targetText}${tgtPh}`;
    });
    try {
      await navigator.clipboard.writeText(lines.join("\n\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const activeDirCaption = isEnZhMode
    ? directionMode === "bo_to_en" || directionMode === "bo_to_partner"
      ? "English → 中文"
      : directionMode === "en_to_bo" || directionMode === "partner_to_bo"
      ? "中文 → English"
      : "Auto · English ↔ 中文"
    : partnerLangPref === "auto"
    ? `Auto (All 8) · Active: ${activePartnerCfg.native}`
    : directionMode === "bo_to_en" || directionMode === "bo_to_partner"
    ? `Tibetan → ${activePartnerCfg.native}`
    : directionMode === "en_to_bo" || directionMode === "partner_to_bo"
    ? `${activePartnerCfg.native} → Tibetan`
    : `Auto · Tibetan ↔ ${activePartnerCfg.native}`;

  const isListening = live.status === "listening";
  const isPaused = live.status === "paused";
  const isStarting = live.status === "starting";

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Notices & Errors */}
      {(live.statusNotice || live.errorBanner) && (
        <div className="shrink-0 px-3 sm:px-6 pt-2 space-y-1.5">
          {live.statusNotice && (
            <div className="max-w-4xl mx-auto px-4 py-2 rounded-2xl bg-brand-light border border-brand/30 text-ink text-xs font-medium flex items-center justify-between gap-2">
              <span>{live.statusNotice}</span>
              <button
                type="button"
                onClick={live.dismissNotice}
                aria-label="Dismiss notice"
                className="text-ink-muted hover:text-ink shrink-0 cursor-pointer p-1"
              >
                <X size={14} />
              </button>
            </div>
          )}
          {live.errorBanner && (
            <div className="max-w-4xl mx-auto px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle size={15} className="shrink-0" />
                <span className="break-words">{live.errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={live.dismissError}
                aria-label="Dismiss error"
                className="text-rose-600 hover:text-rose-900 shrink-0 cursor-pointer p-1"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Scrollable Live Captions Stage */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 sm:px-6 py-3"
        >
          <div className="max-w-4xl mx-auto">
            {live.utterances.length === 0 ? (
              <div className="min-h-[42vh] flex flex-col items-center justify-center text-center px-4 py-8">
                <div className="w-12 h-12 rounded-2xl bg-brand-light border border-brand/30 text-brand-dark flex items-center justify-center mb-4 shadow-2xs">
                  <Radio size={22} className={isListening ? "animate-pulse" : ""} />
                </div>

                {isEnZhMode ? (
                  <>
                    <div className="font-serif text-3xl sm:text-4xl font-semibold text-ink mb-2">
                      Live Captions · 实时字幕
                    </div>
                    <p className="text-sm text-ink-light mb-1.5 max-w-md">
                      点击一次开始监听，双方自由对话 — 屏幕实时显示中英双语字幕。
                    </p>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      Tap Start once and leave the mic open — live bilingual captions appear as you speak.
                    </p>
                  </>
                ) : (
                  <>
                    <div
                      lang="bo"
                      className="font-tibetan text-3xl sm:text-[42px] text-ink leading-[1.85] mb-1"
                    >
                      ཐད་ཀའི་སྐད་སྒྱུར་ཡི་གེ།
                    </div>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-ink mb-1.5">
                      Live Bilingual Captions
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      Tap Start Listening once and speak naturally back and forth. Transcripts and
                      translations stream directly onto your screen — no buttons between turns.
                    </p>
                  </>
                )}

                <div className="flex flex-wrap items-center justify-center gap-1.5 mt-4">
                  <span className="px-2.5 py-1 rounded-full bg-surface border border-border-subtle text-[11px] font-semibold text-ink-muted">
                    Hands-free VAD
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-surface border border-border-subtle text-[11px] font-semibold text-ink-muted">
                    Zero quota on silence
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-surface border border-border-subtle text-[11px] font-semibold text-ink-muted">
                    Text auto-saved to History
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pb-4">
                {live.utterances.map((u) => {
                  const isTargetTib = u.targetLang === "bo";
                  const isSourceTib = u.sourceLang === "bo";
                  const isStreaming = u.status === "streaming";
                  const isError = u.status === "error";
                  const langForPlay = u.targetLang || "bo";
                  const playTag = `${u.id}:${langForPlay}:norm`;
                  const isPlayingThis = playingKey === playTag;
                  const isLoadingThis = loadingAudioKey === playTag;

                  return (
                    <article
                      key={u.seq}
                      className={`bg-surface border rounded-[20px] px-4 py-3.5 sm:px-5 sm:py-4 shadow-sm transition-colors ${
                        isStreaming
                          ? "border-brand/70 bg-surface"
                          : isError
                          ? "border-rose-200 bg-rose-50/40"
                          : "border-border-subtle"
                      }`}
                    >
                      {/* Direction & Status / On-Demand Audio Header */}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-dark min-w-0">
                          {u.sourceLang && u.targetLang ? (
                            <>
                              {renderLangLabel(u.sourceLang)}
                              <span className="text-ink-muted">→</span>
                              {renderLangLabel(u.targetLang)}
                            </>
                          ) : (
                            <span className="text-ink-muted">Detecting language…</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {isStreaming ? (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span>{isEnZhMode ? "翻译中…" : "Transcribing…"}</span>
                            </span>
                          ) : (
                            <>
                              <span className="text-[11px] text-ink-muted">
                                {formatTimeHHMM(u.createdAt)}
                              </span>
                              {u.targetText && (
                                <button
                                  type="button"
                                  disabled={isLoadingThis}
                                  onClick={() => onSpeakLine(u.id, u.targetText, langForPlay)}
                                  title={
                                    isPlayingThis
                                      ? "Stop audio"
                                      : "Listen to this line (pauses live mic)"
                                  }
                                  aria-label={
                                    isPlayingThis ? "Stop audio" : "Listen to this line"
                                  }
                                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                    isPlayingThis
                                      ? "bg-brand border-brand text-ink"
                                      : "bg-paper border-border-subtle text-ink-muted hover:text-ink hover:border-ink"
                                  }`}
                                >
                                  {isLoadingThis ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : isPlayingThis ? (
                                    <Square size={10} fill="currentColor" />
                                  ) : (
                                    <Volume2 size={15} />
                                  )}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* Primary Translation Block */}
                      {isTargetTib ? (
                        <div>
                          <div
                            lang="bo"
                            className="font-tibetan text-[26px] sm:text-[32px] leading-[1.95] text-ink break-words"
                          >
                            {u.targetText || (isStreaming ? "…" : "")}
                            {isStreaming && (
                              <span className="inline-block w-1.5 h-5 bg-brand ml-1 align-middle animate-pulse rounded-xs" />
                            )}
                          </div>
                          {showPhonetics && u.targetPhonetic && (
                            <div className="text-sm sm:text-[15px] text-ink-light mt-0.5 leading-snug">
                              {u.targetPhonetic}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <div className="text-lg sm:text-2xl font-semibold text-ink leading-snug break-words">
                            {u.targetText || (isStreaming ? "…" : "")}
                            {isStreaming && (
                              <span className="inline-block w-1.5 h-5 bg-brand ml-1 align-middle animate-pulse rounded-xs" />
                            )}
                          </div>
                          {showPhonetics && u.targetPhonetic && (
                            <div className="text-xs sm:text-sm text-ink-light italic mt-0.5 leading-snug">
                              {u.targetPhonetic}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Verbatim Source Transcript */}
                      {u.sourceText && (
                        <div className="mt-2.5 pt-2 border-t border-border-subtle/80">
                          {isSourceTib ? (
                            <>
                              <div
                                lang="bo"
                                className="font-tibetan text-[20px] sm:text-[22px] leading-[1.85] text-ink-muted break-words"
                              >
                                {u.sourceText}
                              </div>
                              {showPhonetics && u.sourcePhonetic && (
                                <div className="text-xs text-ink-muted/85 mt-0.5 leading-snug">
                                  {u.sourcePhonetic}
                                </div>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="text-xs sm:text-sm text-ink-muted leading-relaxed break-words">
                                {u.sourceText}
                              </div>
                              {showPhonetics && u.sourcePhonetic && (
                                <div className="text-[11px] sm:text-xs text-ink-muted/80 italic mt-0.5 leading-snug">
                                  {u.sourcePhonetic}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      {isError && u.errorMsg && (
                        <div className="mt-2 text-[11px] font-semibold text-rose-700">
                          {u.errorMsg}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Floating Jump-to-Live Pill */}
        {showJumpToLive && (
          <button
            type="button"
            onClick={jumpToBottom}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-ink text-white text-xs font-bold shadow-lg hover:bg-ink-light transition-colors cursor-pointer"
          >
            <ArrowDown size={14} />
            <span>Live captions</span>
          </button>
        )}
      </div>

      {/* Bottom Hands-Free Control Dock */}
      <footer className="shrink-0 px-3 sm:px-6 pt-2 pb-3 md:pb-2.5 bg-paper border-t border-border-subtle/70">
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Status & Utility Row */}
          {(live.status !== "idle" || live.utterances.length > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-2 min-h-[36px]">
              <div className="flex items-center gap-2 min-w-0">
                {isListening && (
                  <>
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        live.isSpeakingDetected
                          ? "bg-emerald-500 ring-4 ring-emerald-500/20"
                          : "bg-emerald-500 animate-pulse"
                      }`}
                    />
                    <div className="flex items-center gap-0.5 h-4 shrink-0" aria-hidden="true">
                      {[10, 22, 36, 50, 68, 84].map((thresh, idx) => (
                        <span
                          key={idx}
                          className={`w-1 rounded-full transition-all duration-75 ${
                            live.micLevel >= thresh
                              ? live.isSpeakingDetected
                                ? "bg-emerald-500 h-4"
                                : "bg-brand h-2.5"
                              : "bg-border-subtle h-1.5"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-ink truncate">
                      {isEnZhMode ? (
                        `Listening · ${formatTimer(live.elapsedSeconds)}`
                      ) : (
                        <>
                          <span lang="bo" className="font-tibetan text-sm leading-[1.6] font-normal mr-1">
                            ཉན་བཞིན་པ...
                          </span>
                          <span className="text-ink-muted font-semibold">
                            {formatTimer(live.elapsedSeconds)}
                          </span>
                        </>
                      )}
                    </span>
                  </>
                )}
                {isPaused && (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    <span className="text-xs font-bold text-ink">
                      Paused · {formatTimer(live.elapsedSeconds)}
                    </span>
                  </>
                )}
                {live.status === "idle" && live.utterances.length > 0 && (
                  <span className="text-xs font-semibold text-ink-muted">
                    {live.utterances.filter((u) => u.status === "done").length} lines · Saved to History
                  </span>
                )}
              </div>

              {live.utterances.length > 0 && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyTranscript}
                    className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full bg-surface border border-border-subtle hover:border-ink text-xs font-semibold text-ink transition-colors cursor-pointer"
                  >
                    {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={live.clearSession}
                    title="Clear screen and start a new live session (previous lines remain in History)"
                    className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full bg-surface border border-border-subtle hover:border-rose-300 hover:text-rose-700 text-xs font-semibold text-ink-muted transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Clear</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Primary Action Bar */}
          {isListening ? (
            <div className="flex items-stretch gap-2 w-full min-w-0">
              <button
                type="button"
                onClick={() => live.pauseListening()}
                className="flex-1 min-w-0 min-h-[54px] px-4 rounded-full bg-ink hover:bg-ink-light text-white font-bold shadow-sm flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] cursor-pointer"
              >
                <Pause size={18} className="shrink-0" />
                <span className="truncate flex items-center gap-1.5">
                  {isEnZhMode ? (
                    <span className="text-sm sm:text-base">Pause · 暂停</span>
                  ) : (
                    <>
                      <span lang="bo" className="font-tibetan text-[18px] leading-[1.4] font-normal">
                        མཚམས་འཇོག
                      </span>
                      <span className="text-white/45">·</span>
                      <span className="text-sm sm:text-base">Pause Listening</span>
                    </>
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={live.stopListening}
                className="px-4 min-h-[54px] rounded-full bg-surface border border-border-strong text-rose-700 hover:bg-rose-50 font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Square size={12} fill="currentColor" />
                <span>Stop</span>
              </button>
            </div>
          ) : isPaused ? (
            <div className="flex items-stretch gap-2 w-full min-w-0">
              <button
                type="button"
                onClick={() => live.resumeListening()}
                className="flex-1 min-w-0 min-h-[54px] px-4 rounded-full bg-brand hover:bg-brand-dark text-ink font-bold shadow-sm flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] cursor-pointer"
              >
                <Play size={18} fill="currentColor" className="shrink-0" />
                <span className="truncate flex items-center gap-1.5">
                  {isEnZhMode ? (
                    <span className="text-sm sm:text-base">Resume · 继续</span>
                  ) : (
                    <>
                      <span lang="bo" className="font-tibetan text-[18px] leading-[1.4] font-normal">
                        མུ་མཐུད།
                      </span>
                      <span className="text-ink/45">·</span>
                      <span className="text-sm sm:text-base">Resume Listening</span>
                    </>
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={live.stopListening}
                className="px-4 min-h-[54px] rounded-full bg-surface border border-border-subtle text-ink-muted hover:text-ink font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Square size={12} fill="currentColor" />
                <span>End</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isStarting}
              onClick={() => live.startListening()}
              className="w-full min-h-[56px] px-4 py-2 rounded-full bg-brand hover:bg-brand-dark text-ink shadow-sm flex items-center justify-center gap-3 transition-transform active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isStarting ? (
                <Loader2 size={20} className="animate-spin shrink-0" />
              ) : (
                <Mic size={22} className="shrink-0" />
              )}
              <span className="flex flex-col items-start min-w-0 leading-tight">
                <span className="flex items-center gap-1.5 sm:gap-2 max-w-full">
                  {isEnZhMode ? (
                    <span className="text-sm sm:text-base font-bold truncate">
                      {isStarting ? "Starting mic…" : "Start Live Captions · 开始实时字幕"}
                    </span>
                  ) : (
                    <>
                      <span
                        lang="bo"
                        className="font-tibetan text-[19px] sm:text-[21px] font-normal leading-[1.35] truncate"
                      >
                        {isStarting ? "འགོ་འཛུགས་བཞིན་པ..." : "ཉན་འགོ་ཚུགས།"}
                      </span>
                      <span className="text-ink/45 shrink-0">·</span>
                      <span className="text-sm sm:text-base font-bold shrink-0">
                        {isStarting ? "Starting…" : "Start Listening"}
                      </span>
                    </>
                  )}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-ink/75 truncate max-w-full">
                  {activeDirCaption}
                </span>
              </span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

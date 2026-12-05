// app/components/stories/StoryAudioPlayer.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
} from "lucide-react";
import {
  clearGlobalAudioStop,
  registerGlobalAudioStop,
  useAudio,
} from "@/hooks/useAudio";
import { applyAudioPlaybackRate } from "@/app/lib/audioPlayback";

export interface StorySeekRequest {
  time: number;
  seq: number;
}

interface StoryAudioPlayerProps {
  src: string;
  title: string;
  initialDuration?: number;
  paragraphStarts?: number[];
  seekRequest?: StorySeekRequest | null;
  onActiveParagraphChange?: (index: number | null) => void;
  onPlayingChange?: (playing: boolean) => void;
}

function fmtClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const whole = Math.floor(sec);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function computeActiveParagraph(
  time: number,
  starts: number[] | undefined,
  isPlaying: boolean
): number | null {
  if (!starts || starts.length === 0) return null;
  if (!isPlaying && time <= 0.05) return null;
  // Look slightly ahead (0.15s) so highlight feels crisp
  const t = time + 0.15;
  if (t < starts[0]) return null;
  let active = 0;
  for (let i = 0; i < starts.length; i++) {
    if (starts[i] <= t) active = i;
    else break;
  }
  return active;
}

export function StoryAudioPlayer({
  src,
  title,
  initialDuration = 0,
  paragraphStarts,
  seekRequest,
  onActiveParagraphChange,
  onPlayingChange,
}: StoryAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const lastReportedParaRef = useRef<number | null>(null);
  const lastHandledSeekSeqRef = useRef<number | null>(null);
  const speedRef = useRef<0.8 | 1>(1);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration);
  const [speed, setSpeed] = useState<0.8 | 1>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSpeedChange = useCallback((nextSpeed: 0.8 | 1) => {
    speedRef.current = nextSpeed;
    setSpeed(nextSpeed);
    applyAudioPlaybackRate(audioRef.current, nextSpeed);
  }, []);

  const pausePlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setIsPlaying(false);
    setIsLoading(false);
  }, []);

  // Reset when story audio source changes
  useEffect(() => {
    pausePlayer();
    setCurrentTime(0);
    setDuration(initialDuration);
    setErrorMsg(null);
    pendingSeekRef.current = null;
    lastReportedParaRef.current = null;
    lastHandledSeekSeqRef.current = null;
    onActiveParagraphChange?.(null);
    onPlayingChange?.(false);
  }, [src, initialDuration, pausePlayer, onActiveParagraphChange, onPlayingChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) {
        try {
          audio.pause();
        } catch {}
      }
      clearGlobalAudioStop(pausePlayer);
    };
  }, [pausePlayer]);

  // Keep defaultPlaybackRate, playbackRate & preservesPitch synced across speed/src changes
  useEffect(() => {
    speedRef.current = speed;
    applyAudioPlaybackRate(audioRef.current, speed);
  }, [speed, src]);

  // Report active paragraph & playing status upward
  useEffect(() => {
    onPlayingChange?.(isPlaying);
  }, [isPlaying, onPlayingChange]);

  useEffect(() => {
    const active = computeActiveParagraph(currentTime, paragraphStarts, isPlaying);
    if (active !== lastReportedParaRef.current) {
      lastReportedParaRef.current = active;
      onActiveParagraphChange?.(active);
    }
  }, [currentTime, paragraphStarts, isPlaying, onActiveParagraphChange]);

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setErrorMsg(null);
    registerGlobalAudioStop(pausePlayer);
    applyAudioPlaybackRate(audio, speedRef.current);
    try {
      setIsLoading(true);
      await audio.play();
      applyAudioPlaybackRate(audio, speedRef.current);
      setIsPlaying(true);
    } catch (err) {
      console.warn("Story audio play failed:", err);
      setIsPlaying(false);
      setErrorMsg("Tap Play again to start audio.");
    } finally {
      setIsLoading(false);
    }
  }, [pausePlayer]);

  // Respond to click-any-paragraph seek requests (only once per seq; never re-triggered by speed toggles)
  useEffect(() => {
    if (!seekRequest) return;
    if (lastHandledSeekSeqRef.current === seekRequest.seq) return;
    lastHandledSeekSeqRef.current = seekRequest.seq;

    const audio = audioRef.current;
    if (!audio) return;

    const target = Math.max(0, seekRequest.time);
    setCurrentTime(target);
    applyAudioPlaybackRate(audio, speedRef.current);
    if (audio.readyState >= 1) {
      audio.currentTime = target;
      startPlayback();
    } else {
      pendingSeekRef.current = target;
      audio.load();
      applyAudioPlaybackRate(audio, speedRef.current);
      startPlayback();
    }
  }, [seekRequest, startPlayback]);

  const togglePlay = () => {
    if (isPlaying) {
      pausePlayer();
      clearGlobalAudioStop(pausePlayer);
    } else {
      startPlayback();
    }
  };

  const skipBy = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const maxDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
    const next = Math.max(0, Math.min(maxDur || 0, currentTime + delta));
    setCurrentTime(next);
    if (audio.readyState >= 1) {
      audio.currentTime = next;
    } else {
      pendingSeekRef.current = next;
    }
  };

  const handleScrub = (val: number) => {
    const audio = audioRef.current;
    setCurrentTime(val);
    if (audio && audio.readyState >= 1) {
      audio.currentTime = val;
    } else {
      pendingSeekRef.current = val;
    }
  };

  const activeParaIdx = computeActiveParagraph(currentTime, paragraphStarts, isPlaying);
  const totalDur = duration > 0 ? duration : initialDuration;

  return (
    <div className="rounded-2xl border border-border-subtle border-l-4 border-l-brand bg-surface p-4 sm:p-5 shadow-xs">
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
          }
          applyAudioPlaybackRate(el, speedRef.current);
          if (pendingSeekRef.current !== null) {
            el.currentTime = pendingSeekRef.current;
            pendingSeekRef.current = null;
          }
        }}
        onCanPlay={(e) => {
          applyAudioPlaybackRate(e.currentTarget, speedRef.current);
        }}
        onWaiting={() => setIsLoading(true)}
        onPlaying={(e) => {
          applyAudioPlaybackRate(e.currentTarget, speedRef.current);
          setIsLoading(false);
          setIsPlaying(true);
        }}
        onRateChange={(e) => {
          const el = e.currentTarget;
          if (Math.abs(el.playbackRate - speedRef.current) > 0.001) {
            applyAudioPlaybackRate(el, speedRef.current);
          }
        }}
        onPause={() => {
          setIsPlaying(false);
          setIsLoading(false);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setIsLoading(false);
          setCurrentTime(0);
          clearGlobalAudioStop(pausePlayer);
        }}
        onError={() => {
          setIsPlaying(false);
          setIsLoading(false);
          setErrorMsg("Could not load story narration. Check your connection and try again.");
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand-dark border border-brand/30">
            <Headphones className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
              Tibetan Audio Narration · Lhasa Voice
            </p>
            <p className="text-xs sm:text-sm font-semibold text-ink truncate">
              {title}
              {activeParaIdx !== null && paragraphStarts ? (
                <span className="ml-2 font-normal text-ink-muted">
                  · Paragraph {activeParaIdx + 1} of {paragraphStarts.length}
                </span>
              ) : null}
            </p>
          </div>
        </div>

        {/* Speed Toggle */}
        <div
          role="group"
          aria-label="Narration speed"
          className="inline-flex rounded-full border border-border-subtle bg-paper p-0.5 text-[11px] font-bold"
        >
          <button
            type="button"
            aria-pressed={speed === 0.8}
            onClick={() => handleSpeedChange(0.8)}
            className={`inline-flex items-center justify-center rounded-full px-3.5 py-2 min-h-[38px] sm:px-2.5 sm:py-1 sm:min-h-0 transition-colors cursor-pointer ${
              speed === 0.8
                ? "bg-brand text-ink shadow-2xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            0.8× Slow
          </button>
          <button
            type="button"
            aria-pressed={speed === 1}
            onClick={() => handleSpeedChange(1)}
            className={`inline-flex items-center justify-center rounded-full px-3.5 py-2 min-h-[38px] sm:px-2.5 sm:py-1 sm:min-h-0 transition-colors cursor-pointer ${
              speed === 1
                ? "bg-ink text-white shadow-2xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            1× Normal
          </button>
        </div>
      </div>

      {/* Transport + Scrubber */}
      <div className="mt-4 flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => skipBy(-10)}
          aria-label="Rewind 10 seconds"
          title="Back 10s"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-paper text-ink hover:border-ink transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause narration" : "Play Tibetan narration"}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white hover:bg-ink-light shadow-sm transition-all active:scale-95 cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-brand" />
          ) : isPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current translate-x-[1px]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => skipBy(10)}
          aria-label="Forward 10 seconds"
          title="Forward 10s"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-paper text-ink hover:border-ink transition-colors cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>

        <div className="flex flex-1 items-center gap-2.5 min-w-0">
          <span className="w-10 text-right text-xs font-semibold tabular-nums text-ink-light shrink-0">
            {fmtClock(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={totalDur > 0 ? totalDur : 100}
            step={0.1}
            value={Math.min(currentTime, totalDur || 100)}
            onChange={(e) => handleScrub(Number(e.target.value))}
            aria-label="Seek story narration"
            className="h-2 w-full cursor-pointer accent-brand rounded-lg bg-surface-muted"
          />
          <span className="w-10 text-xs font-semibold tabular-nums text-ink-muted shrink-0">
            {fmtClock(totalDur)}
          </span>
        </div>
      </div>

      {paragraphStarts && paragraphStarts.length > 0 && (
        <p className="mt-2.5 text-[11px] text-ink-muted">
          Tip: Tap the speaker icon beside any Tibetan paragraph below to jump straight to it.
        </p>
      )}

      {errorMsg && (
        <p className="mt-2 text-xs font-semibold text-destructive">{errorMsg}</p>
      )}
    </div>
  );
}

/**
 * Compact speaker button for Story Vocabulary words (Words tab, Gloss popover, My Vocabulary).
 */
export function InlineAudioButton({
  soundFile,
  itemKey,
  label = "Listen to pronunciation",
  size = "sm",
}: {
  soundFile: string | null | undefined;
  itemKey: string;
  label?: string;
  size?: "sm" | "md";
}) {
  const { playSoundFile, playingItem } = useAudio();
  if (!soundFile) return null;
  const isPlaying = playingItem === itemKey;

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isPlaying}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        playSoundFile(soundFile, itemKey);
      }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 cursor-pointer ${
        size === "md" ? "h-10 w-10" : "h-8 w-8"
      } ${
        isPlaying
          ? "border-brand bg-brand text-ink shadow-xs"
          : "border-border-subtle bg-paper text-ink hover:border-brand hover:bg-brand-light"
      }`}
    >
      <Volume2
        size={size === "md" ? 16 : 14}
        className={isPlaying ? "animate-pulse" : ""}
      />
    </button>
  );
}

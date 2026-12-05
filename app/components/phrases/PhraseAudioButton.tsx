// app/components/phrases/PhraseAudioButton.tsx
"use client";

import { useEffect } from "react";
import { Turtle, Volume2, VolumeX } from "lucide-react";
import { getPhraseAudioFile } from "@/app/data/phrases";
import { useAudio } from "@/hooks/useAudio";

interface PhraseAudioButtonProps {
  phraseId: string;
  label?: string;
  large?: boolean;
  autoPlay?: boolean;
  showSlow?: boolean;
  slowRate?: number;
  slowLayout?: "inline" | "stack-mobile";
}

export function PhraseAudioButton({
  phraseId,
  label = "Play phrase",
  large = false,
  autoPlay = false,
  showSlow = false,
  slowRate = 0.75,
  slowLayout = "inline",
}: PhraseAudioButtonProps) {
  const { playSoundFile, stopAudio, playingItem } = useAudio();
  const audioFile = getPhraseAudioFile(phraseId);
  const slowItemKey = `${phraseId}:slow`;
  const isPlayingNormal = Boolean(audioFile && playingItem === phraseId);
  const isPlayingSlow = Boolean(audioFile && playingItem === slowItemKey);

  useEffect(() => {
    if (!autoPlay || !audioFile) return;
    const timer = window.setTimeout(() => {
      playSoundFile(audioFile, phraseId);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [autoPlay, audioFile, phraseId, playSoundFile]);

  if (!audioFile) {
    return (
      <span
        title="Native audio coming soon"
        aria-label="Native audio coming soon"
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-border-subtle bg-paper/70 text-ink-muted/70 select-none cursor-default ${
          large ? "min-h-11 px-4 text-xs font-medium" : "w-10 h-10"
        }`}
      >
        <VolumeX size={16} />
        {large && <span>Audio coming soon</span>}
      </span>
    );
  }

  const handleNormalClick = () => {
    if (isPlayingNormal) {
      stopAudio();
      return;
    }
    playSoundFile(audioFile, phraseId, { playbackRate: 1 });
  };

  const handleSlowClick = () => {
    if (isPlayingSlow) {
      stopAudio();
      return;
    }
    playSoundFile(audioFile, slowItemKey, { playbackRate: slowRate });
  };

  if (!showSlow) {
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={isPlayingNormal}
        title={label}
        onClick={handleNormalClick}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border transition-all active:scale-95 cursor-pointer ${
          large ? "min-h-11 px-4 text-xs font-bold" : "w-10 h-10"
        } ${
          isPlayingNormal
            ? "border-brand bg-brand text-ink shadow-xs"
            : "border-border-subtle bg-paper text-ink hover:border-brand hover:bg-brand-light"
        }`}
      >
        <Volume2 size={16} className={isPlayingNormal ? "animate-pulse" : ""} />
        {large && <span>{isPlayingNormal ? "Playing…" : "Play again"}</span>}
      </button>
    );
  }

  const slowLabel = `${label} slowly (${slowRate}×)`;
  const isStackMobile = slowLayout === "stack-mobile";

  return (
    <div
      role="group"
      aria-label={`${label} speed controls`}
      className={
        isStackMobile
          ? "flex shrink-0 flex-col sm:flex-row items-center gap-1.5"
          : "inline-flex shrink-0 items-center gap-1.5"
      }
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={isPlayingNormal}
        title={label}
        onClick={handleNormalClick}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border transition-all active:scale-95 cursor-pointer ${
          large ? "min-h-11 px-4 text-xs font-bold" : "h-11 w-11"
        } ${
          isPlayingNormal
            ? "border-brand bg-brand text-ink shadow-xs"
            : "border-border-subtle bg-paper text-ink hover:border-brand hover:bg-brand-light"
        }`}
      >
        <Volume2 size={16} className={isPlayingNormal ? "animate-pulse" : ""} />
        {large && <span>{isPlayingNormal ? "Playing…" : "Play again"}</span>}
      </button>

      <button
        type="button"
        aria-label={slowLabel}
        aria-pressed={isPlayingSlow}
        title={`Slow (${slowRate}×)`}
        onClick={handleSlowClick}
        className={`inline-flex shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 cursor-pointer ${
          isStackMobile
            ? "h-11 w-11 flex-col gap-0.5 sm:h-11 sm:w-auto sm:flex-row sm:gap-1.5 sm:px-3"
            : "min-h-11 gap-1.5 px-3"
        } ${
          isPlayingSlow
            ? "border-brand bg-brand text-ink shadow-xs"
            : "border-border-subtle bg-paper text-ink-light hover:border-brand hover:bg-brand-light hover:text-ink"
        }`}
      >
        <Turtle size={14} className={isPlayingSlow ? "animate-pulse" : ""} />
        <span
          className={
            isStackMobile
              ? "text-[9px] leading-none font-bold tabular-nums sm:text-xs"
              : "text-xs font-bold tabular-nums"
          }
        >
          {slowRate}×
        </span>
      </button>
    </div>
  );
}

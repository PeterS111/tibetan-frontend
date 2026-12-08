// app/components/lists/ListAudioButton.tsx
"use client";

import { Turtle, Volume2, VolumeX } from "lucide-react";
import { useAudio } from "@/hooks/useAudio";

interface ListAudioButtonProps {
  audioKey: string;
  audioFile?: string;
  label?: string;
  showSlow?: boolean;
  slowRate?: number;
  compact?: boolean;
}

export function ListAudioButton({
  audioKey,
  audioFile,
  label = "Play Tibetan audio",
  showSlow = true,
  slowRate = 0.8,
  compact = false,
}: ListAudioButtonProps) {
  const { playSoundFile, stopAudio, playingItem } = useAudio();
  const slowItemKey = `${audioKey}:slow`;
  const isPlayingNormal = Boolean(audioFile && playingItem === audioKey);
  const isPlayingSlow = Boolean(audioFile && playingItem === slowItemKey);

  if (!audioFile) {
    return (
      <span
        title="Audio coming soon"
        aria-label="Audio coming soon"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-paper/70 text-ink-muted/70 select-none cursor-default"
      >
        <VolumeX size={15} />
      </span>
    );
  }

  const handleNormalClick = () => {
    if (isPlayingNormal) {
      stopAudio();
      return;
    }
    playSoundFile(audioFile, audioKey, { playbackRate: 1 });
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
        className={`inline-flex shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 cursor-pointer ${
          compact ? "h-10 w-10" : "h-11 w-11"
        } ${
          isPlayingNormal
            ? "border-brand bg-brand text-ink shadow-xs"
            : "border-border-subtle bg-paper text-ink hover:border-brand hover:bg-brand-light"
        }`}
      >
        <Volume2 size={16} className={isPlayingNormal ? "animate-pulse" : ""} />
      </button>
    );
  }

  const slowLabel = `${label} slowly (${slowRate}×)`;

  return (
    <div
      role="group"
      aria-label={`${label} speed controls`}
      className="inline-flex shrink-0 items-center gap-1.5"
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={isPlayingNormal}
        title={label}
        onClick={handleNormalClick}
        className={`inline-flex shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 cursor-pointer ${
          compact ? "h-10 w-10" : "h-11 w-11"
        } ${
          isPlayingNormal
            ? "border-brand bg-brand text-ink shadow-xs"
            : "border-border-subtle bg-paper text-ink hover:border-brand hover:bg-brand-light"
        }`}
      >
        <Volume2 size={16} className={isPlayingNormal ? "animate-pulse" : ""} />
      </button>

      <button
        type="button"
        aria-label={slowLabel}
        aria-pressed={isPlayingSlow}
        title={`Slow (${slowRate}×)`}
        onClick={handleSlowClick}
        className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-full border transition-all active:scale-95 cursor-pointer ${
          compact ? "h-10 px-2.5" : "min-h-11 px-3"
        } ${
          isPlayingSlow
            ? "border-brand bg-brand text-ink shadow-xs"
            : "border-border-subtle bg-paper text-ink-light hover:border-brand hover:bg-brand-light hover:text-ink"
        }`}
      >
        <Turtle size={14} className={isPlayingSlow ? "animate-pulse" : ""} />
        <span className="text-xs font-bold tabular-nums">{slowRate}×</span>
      </button>
    </div>
  );
}

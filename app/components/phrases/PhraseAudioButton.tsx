// app/components/phrases/PhraseAudioButton.tsx
"use client";

import { useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { getPhraseAudioFile } from "@/app/data/phrases";
import { useAudio } from "@/hooks/useAudio";

interface PhraseAudioButtonProps {
  phraseId: string;
  label?: string;
  large?: boolean;
  autoPlay?: boolean;
}

export function PhraseAudioButton({
  phraseId,
  label = "Play phrase",
  large = false,
  autoPlay = false,
}: PhraseAudioButtonProps) {
  const { playSoundFile, playingItem } = useAudio();
  const audioFile = getPhraseAudioFile(phraseId);
  const isPlaying = Boolean(audioFile && playingItem === phraseId);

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

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isPlaying}
      title={label}
      onClick={() => playSoundFile(audioFile, phraseId)}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border transition-all active:scale-95 cursor-pointer ${
        large ? "min-h-11 px-4 text-xs font-bold" : "w-10 h-10"
      } ${
        isPlaying
          ? "border-brand bg-brand text-ink shadow-xs"
          : "border-border-subtle bg-paper text-ink hover:border-brand hover:bg-brand-light"
      }`}
    >
      <Volume2 size={16} className={isPlaying ? "animate-pulse" : ""} />
      {large && <span>{isPlaying ? "Playing…" : "Play again"}</span>}
    </button>
  );
}

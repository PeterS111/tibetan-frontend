// app/lib/audioPlayback.ts
// Cross-browser HTMLAudioElement playbackRate helper.
// Prevents the HTMLMediaElement load algorithm (triggered on src change / load())
// from silently resetting playbackRate back to 1.0, and preserves natural Lhasa pitch
// across Chrome, Safari (macOS & iOS), Edge, Firefox, and Capacitor WebViews.

type PitchPreservingAudio = HTMLAudioElement & {
  preservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
  mozPreservesPitch?: boolean;
};

const MIN_PLAYBACK_RATE = 0.5;
const MAX_PLAYBACK_RATE = 2.0;

export function normalizePlaybackRate(rate?: number): number {
  if (typeof rate !== "number" || !Number.isFinite(rate)) {
    return 1.0;
  }
  return Math.min(MAX_PLAYBACK_RATE, Math.max(MIN_PLAYBACK_RATE, rate));
}

export function applyAudioPlaybackRate(
  audio: HTMLAudioElement | null | undefined,
  rate?: number
): number {
  const safeRate = normalizePlaybackRate(rate);
  if (!audio) return safeRate;

  const target = audio as PitchPreservingAudio;
  try {
    if ("preservesPitch" in target) target.preservesPitch = true;
    if ("webkitPreservesPitch" in target) target.webkitPreservesPitch = true;
    if ("mozPreservesPitch" in target) target.mozPreservesPitch = true;
  } catch {
    // Ignore read-only environments
  }

  try {
    audio.defaultPlaybackRate = safeRate;
    audio.playbackRate = safeRate;
  } catch {
    // Ignore if audio element is in an invalid state
  }

  return safeRate;
}

/**
 * Attaches lifecycle guards so browsers (especially iOS Safari & Chrome on src swap)
 * cannot reset playbackRate back to 1.0 during media load/start.
 * Returns a cleanup function to detach all listeners cleanly.
 */
export function bindPlaybackRateGuards(
  audio: HTMLAudioElement,
  getRate: () => number
): () => void {
  const syncRate = () => {
    const expected = normalizePlaybackRate(getRate());
    if (
      Math.abs(audio.playbackRate - expected) > 0.001 ||
      Math.abs(audio.defaultPlaybackRate - expected) > 0.001
    ) {
      applyAudioPlaybackRate(audio, expected);
    }
  };

  audio.addEventListener("loadedmetadata", syncRate);
  audio.addEventListener("canplay", syncRate);
  audio.addEventListener("playing", syncRate);
  audio.addEventListener("ratechange", syncRate);

  return () => {
    audio.removeEventListener("loadedmetadata", syncRate);
    audio.removeEventListener("canplay", syncRate);
    audio.removeEventListener("playing", syncRate);
    audio.removeEventListener("ratechange", syncRate);
  };
}

"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ============================================================================
// TYPES
// ============================================================================
export type LiveTranscriberState = "idle" | "starting" | "listening" | "paused";
export type DirectPairId = "en_zh" | "en_ne" | "ne_zh";

export function isDirectPairId(val: string | undefined | null): val is DirectPairId {
  return val === "en_zh" || val === "en_ne" || val === "ne_zh";
}

export interface LiveUtterance {
  seq: number;
  id: string;
  leadId: string;
  status: "streaming" | "done" | "error";
  createdAt: number;
  pair: "tibetan" | DirectPairId;
  direction: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  targetText: string;
  partnerLang: string;
  errorMsg?: string;
}

export interface SavedLiveMessageInput {
  id: string;
  role: "user" | "assistant" | "context";
  tibetan: string;
  phonetic?: string;
  english?: string;
  inputKind?: string;
  createdAt?: string;
}

interface ScreenWakeLockSentinelLike {
  release: () => Promise<void>;
  addEventListener?: (type: string, listener: () => void) => void;
}

export interface UseLiveTranscriberOptions {
  apiBaseUrl: string;
  getToken: () => Promise<string | null>;
  partnerLang: string;
  fallbackPartnerLang: string;
  direction: string;
  dialect: string;
  chineseScript: "simplified" | "traditional";
  selectedMicId: string;
  onDetectedPartnerLang?: (lang: string) => void;
  onConversationSaved?: () => void;
  onQuotaExceeded?: (message: string) => void;
  onMicDevicesRefreshed?: () => void;
}

// ============================================================================
// CONSTANTS (16 kHz MONO PCM16 — 32 ms FRAMES)
// ============================================================================
const TARGET_SAMPLE_RATE = 16000;
const FRAME_SAMPLES = 512; // 32 ms at 16 kHz
const PRE_ROLL_FRAMES = 10; // ~320 ms pre-roll so aspirated consonants never clip
const OVERLAP_FRAMES = 6; // ~192 ms tail/overlap across monologue splits
const ONSET_RUN_REQUIRED = 3; // ~96 ms sustained above onsetThreshold
const END_SILENCE_FRAMES = 22; // ~704 ms natural pause dispatches phrase
const MIN_VOICED_FRAMES = 10; // ~320 ms minimum speech (filters clicks/coughs)
const SOFT_SPLIT_FRAMES = 204; // ~6.5 s monologue soft split on breath dip
const SOFT_SPLIT_DIP_FRAMES = 5; // ~160 ms breath pause triggers soft split
const HARD_SPLIT_FRAMES = 344; // ~11.0 s hard split cap for continuous speech
const END_SILENCE_FRAMES_EN_ZH = 16; // ~512 ms crisp pause dispatch for Direct pairs (en_zh, en_ne, ne_zh)
const SOFT_SPLIT_FRAMES_EN_ZH = 150; // ~4.8 s monologue soft split for Direct pairs
const SOFT_SPLIT_DIP_FRAMES_EN_ZH = 4; // ~128 ms breath dip triggers soft split in Direct pairs
const HARD_SPLIT_FRAMES_EN_ZH = 250; // ~8.0 s hard split cap for Direct pairs
const IDLE_AUTO_PAUSE_MS = 180_000; // 3 minutes of zero speech auto-pauses mic
const MAX_IN_FLIGHT = 2;
const MAX_IN_FLIGHT_EN_ZH = 3;
const TOKEN_CACHE_TTL_MS = 40_000;
const METER_INTERVAL_MS = 38; // ~26 fps reactive voice meter

const SESSION_LIVE_CONV_KEY = "loplao_ai_live_conv_id_v1";

function makeLiveConvId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `tr_live_${Date.now()}_${rand}`;
}

function makeLiveMsgId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function formatLiveBilingualMsg(
  tibetan: string,
  english: string,
  partnerLang: string,
  chinese?: string,
  nepali?: string
): string {
  if (partnerLang === "en_zh") {
    return `${chinese || english}\n${english}`;
  }
  if (partnerLang === "en_ne") {
    return `${nepali || english}\n${english}`;
  }
  if (partnerLang === "ne_zh") {
    return `${nepali || english}\n${chinese || english}\n${english}`;
  }
  if (/[\u0F00-\u0FFF]/.test(english)) return english;
  return `${tibetan}\n${english}`;
}

// Inline Blob AudioWorklet: box-average downsamples hardware rate -> 16 kHz Int16
// in 512-sample (32 ms) frames with per-frame RMS.
const PCM_WORKLET_CODE = `
class LoplaoPcm16Processor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetRate = ${TARGET_SAMPLE_RATE};
    this.frameSize = ${FRAME_SAMPLES};
    this.outBuf = new Int16Array(this.frameSize);
    this.outIdx = 0;
    this.sumSq = 0;
    this.ratio = Math.max(1, sampleRate / this.targetRate);
    this.inAcc = 0;
    this.inCount = 0;
    this.phase = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) return true;
    const ch = input[0];
    for (let i = 0; i < ch.length; i++) {
      this.inAcc += ch[i];
      this.inCount += 1;
      this.phase += 1;
      if (this.phase >= this.ratio) {
        this.phase -= this.ratio;
        const avg = this.inCount > 0 ? this.inAcc / this.inCount : 0;
        this.inAcc = 0;
        this.inCount = 0;
        const clamped = avg > 1 ? 1 : avg < -1 ? -1 : avg;
        const s16 = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
        this.outBuf[this.outIdx++] = s16;
        this.sumSq += clamped * clamped;
        if (this.outIdx >= this.frameSize) {
          const rms = Math.sqrt(this.sumSq / this.frameSize);
          const copy = new Int16Array(this.outBuf);
          this.port.postMessage({ pcm: copy, rms }, [copy.buffer]);
          this.outIdx = 0;
          this.sumSq = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor("loplao-pcm16-processor", LoplaoPcm16Processor);
`;

function concatInt16Frames(frames: Int16Array[]): Int16Array {
  let total = 0;
  for (let i = 0; i < frames.length; i++) total += frames[i].length;
  const out = new Int16Array(total);
  let offset = 0;
  for (let i = 0; i < frames.length; i++) {
    out.set(frames[i], offset);
    offset += frames[i].length;
  }
  return out;
}

function encodePcm16ToWavBlob(samples: Int16Array, sampleRate = TARGET_SAMPLE_RATE): Blob {
  const dataBytes = samples.byteLength;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate = sr * ch * 2
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // 16-bit
  writeAscii(36, "data");
  view.setUint32(40, dataBytes, true);

  const dst = new Int16Array(buffer, 44, samples.length);
  dst.set(samples);
  return new Blob([buffer], { type: "audio/wav" });
}

// ============================================================================
// HOOK IMPLEMENTATION
// ============================================================================
export function useLiveTranscriber(options: UseLiveTranscriberOptions) {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const [status, setStatus] = useState<LiveTranscriberState>("idle");
  const [isSpeakingDetected, setIsSpeakingDetected] = useState<boolean>(false);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [inFlightCount, setInFlightCount] = useState<number>(0);
  const [utterances, setUtterances] = useState<LiveUtterance[]>([]);
  const [sessionConvId, setSessionConvId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem(SESSION_LIVE_CONV_KEY);
        if (stored && stored.startsWith("tr_live_")) return stored;
      } catch {}
    }
    return makeLiveConvId();
  });
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // State mirrors for callbacks & threads
  const statusRef = useRef<LiveTranscriberState>("idle");
  const utterancesRef = useRef<LiveUtterance[]>([]);
  const sessionConvIdRef = useRef<string>(sessionConvId);
  const lastMeterEmitRef = useRef<number>(0);
  const lastVoiceActivityTsRef = useRef<number>(0);
  const isSpeakingRef = useRef<boolean>(false);

  // Audio graph refs
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const scriptNodeRef = useRef<ScriptProcessorNode | null>(null);
  const silentGainRef = useRef<GainNode | null>(null);
  const workletBlobUrlRef = useRef<string | null>(null);
  const wakeLockRef = useRef<ScreenWakeLockSentinelLike | null>(null);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const manualTeardownRef = useRef<boolean>(false);

  // VAD ring buffer refs
  const preRollRef = useRef<Int16Array[]>([]);
  const speechFramesRef = useRef<Int16Array[]>([]);
  const vadModeRef = useRef<"silence" | "speaking">("silence");
  const noiseFloorRef = useRef<number>(0.008);
  const onsetRunRef = useRef<number>(0);
  const onsetFramesRef = useRef<Int16Array[]>([]);
  const silenceRunRef = useRef<number>(0);
  const voicedCountRef = useRef<number>(0);

  // Fallback downsampler state (ScriptProcessorNode)
  const spPhaseRef = useRef<number>(0);
  const spAccRef = useRef<number>(0);
  const spCountRef = useRef<number>(0);
  const spOutBufRef = useRef<Int16Array>(new Int16Array(FRAME_SAMPLES));
  const spOutIdxRef = useRef<number>(0);
  const spSumSqRef = useRef<number>(0);

  // Ordered concurrent NDJSON streaming queue
  const nextSeqRef = useRef<number>(1);
  const inFlightRef = useRef<number>(0);
  const pendingQueueRef = useRef<Array<{ seq: number; wavBlob: Blob; leadId: string; assistantId: string }>>([]);
  const activeAbortsRef = useRef<Set<AbortController>>(new Set());
  const cachedAuthTokenRef = useRef<{ token: string; expiresAt: number } | null>(null);

  const getFastToken = useCallback(async (): Promise<string | null> => {
    const now = Date.now();
    const cached = cachedAuthTokenRef.current;
    if (cached && cached.expiresAt > now) {
      return cached.token;
    }
    const fresh = await optionsRef.current.getToken();
    if (fresh) {
      cachedAuthTokenRef.current = { token: fresh, expiresAt: now + TOKEN_CACHE_TTL_MS };
    }
    return fresh;
  }, []);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    utterancesRef.current = utterances;
  }, [utterances]);

  useEffect(() => {
    sessionConvIdRef.current = sessionConvId;
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(SESSION_LIVE_CONV_KEY, sessionConvId);
      } catch {}
    }
  }, [sessionConvId]);

  const setVadSpeaking = useCallback((val: boolean) => {
    if (isSpeakingRef.current !== val) {
      isSpeakingRef.current = val;
      setIsSpeakingDetected(val);
    }
  }, []);

  const resetVadState = useCallback(() => {
    preRollRef.current = [];
    speechFramesRef.current = [];
    vadModeRef.current = "silence";
    noiseFloorRef.current = 0.008;
    onsetRunRef.current = 0;
    onsetFramesRef.current = [];
    silenceRunRef.current = 0;
    voicedCountRef.current = 0;
    spPhaseRef.current = 0;
    spAccRef.current = 0;
    spCountRef.current = 0;
    spOutIdxRef.current = 0;
    spSumSqRef.current = 0;
    setVadSpeaking(false);
    setMicLevel(0);
  }, [setVadSpeaking]);

  // --------------------------------------------------------------------------
  // WAKE LOCK MANAGEMENT
  // --------------------------------------------------------------------------
  const releaseWakeLock = useCallback(() => {
    const wl = wakeLockRef.current;
    wakeLockRef.current = null;
    if (wl) {
      wl.release().catch(() => {});
    }
  }, []);

  const acquireWakeLock = useCallback(async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    try {
      const nav = navigator as unknown as {
        wakeLock?: { request: (type: "screen") => Promise<ScreenWakeLockSentinelLike> };
      };
      if (!nav.wakeLock || wakeLockRef.current) return;
      const sentinel = await nav.wakeLock.request("screen");
      sentinel.addEventListener?.("release", () => {
        if (wakeLockRef.current === sentinel) wakeLockRef.current = null;
      });
      wakeLockRef.current = sentinel;
    } catch {
      // Ignore unsupported / low-battery wakeLock errors cleanly
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && statusRef.current === "listening") {
        acquireWakeLock();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [acquireWakeLock]);

  // --------------------------------------------------------------------------
  // ORDERED CONCURRENT NDJSON STREAM PIPELINE
  // --------------------------------------------------------------------------
  const updateUtteranceBySeq = useCallback(
    (seq: number, updater: (prev: LiveUtterance) => LiveUtterance) => {
      setUtterances((prev) => {
        const idx = prev.findIndex((u) => u.seq === seq);
        if (idx === -1) return prev;
        const next = prev.slice();
        next[idx] = updater(next[idx]);
        return next;
      });
    },
    []
  );

  const removeUtteranceBySeq = useCallback((seq: number) => {
    setUtterances((prev) => prev.filter((u) => u.seq !== seq));
  }, []);

  const pumpQueueRef = useRef<() => void>(() => {});
  const stopListeningRef = useRef<() => void>(() => {});

  const runChunkUpload = useCallback(
    async (job: { seq: number; wavBlob: Blob; leadId: string; assistantId: string }) => {
      const opts = optionsRef.current;
      const partnerPref = opts.partnerLang;
      const activeDirectPair = isDirectPairId(partnerPref) ? partnerPref : null;
      const controller = new AbortController();
      activeAbortsRef.current.add(controller);

      inFlightRef.current += 1;
      setInFlightCount(inFlightRef.current);

      try {
        const token = await getFastToken();
        if (!token) throw new Error("Authentication unavailable. Please sign in again.");

        const normalizedDir =
          activeDirectPair === "en_zh"
            ? opts.direction === "bo_to_en" || opts.direction === "bo_to_partner"
              ? "en_to_zh"
              : opts.direction === "en_to_bo" || opts.direction === "partner_to_bo"
              ? "zh_to_en"
              : "auto"
            : activeDirectPair === "en_ne"
            ? opts.direction === "bo_to_en" || opts.direction === "bo_to_partner"
              ? "en_to_ne"
              : opts.direction === "en_to_bo" || opts.direction === "partner_to_bo"
              ? "ne_to_en"
              : "auto"
            : activeDirectPair === "ne_zh"
            ? opts.direction === "bo_to_en" || opts.direction === "bo_to_partner"
              ? "ne_to_zh"
              : opts.direction === "en_to_bo" || opts.direction === "partner_to_bo"
              ? "zh_to_ne"
              : "auto"
            : opts.direction === "bo_to_en" || opts.direction === "bo_to_partner"
            ? "bo_to_partner"
            : opts.direction === "en_to_bo" || opts.direction === "partner_to_bo"
            ? "partner_to_bo"
            : "auto";

        const recentHistory = utterancesRef.current
          .filter((u) => u.status === "done" && u.seq < job.seq && u.sourceText)
          .slice(-4)
          .map((u) => ({
            source_lang: u.sourceLang,
            source_text: u.sourceText,
            target_text: u.targetText,
          }));

        const formData = new FormData();
        formData.append("audio", job.wavBlob, `live_${job.seq}.wav`);
        formData.append("direction", normalizedDir);
        formData.append("partner_lang", opts.partnerLang);
        formData.append("fallback_partner_lang", opts.fallbackPartnerLang);
        formData.append("chinese_script", opts.chineseScript);
        formData.append("dialect", opts.dialect);
        formData.append("history", JSON.stringify(recentHistory));
        formData.append("conversation_id", sessionConvIdRef.current);
        formData.append("lead_message_id", job.leadId);
        formData.append("assistant_message_id", job.assistantId);
        formData.append("persist", "true");

        const res = await fetch(`${opts.apiBaseUrl}/api/ai/live-transcribe`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
          signal: controller.signal,
        });

        if (res.status === 401) {
          cachedAuthTokenRef.current = null;
        }

        if (res.status === 429) {
          removeUtteranceBySeq(job.seq);
          let msg =
            "You have reached your daily AI Tutor usage limit. Please try again after 00:00 UTC.";
          try {
            const errJson = await res.json();
            if (errJson?.error) msg = errJson.error;
          } catch {}
          const bilingualQuota = formatLiveBilingualMsg(
            "དེ་རིང་གི་བེད་སྤྱོད་ཚད་གཞི་རྫོགས་སོང་། སང་ཉིན་བསྐྱར་དུ་ཚོད་ལྟ་གནང་རོགས།",
            msg,
            partnerPref,
            "今日使用额度已达上限，请明天再试。",
            "आजको प्रयोग सीमा सकिएको छ। कृपया भोलि पुनः प्रयास गर्नुहोस्।"
          );
          setErrorBanner(bilingualQuota);
          opts.onQuotaExceeded?.(bilingualQuota);
          stopListeningRef.current();
          return;
        }

        if (!res.ok) {
          let msg = "Could not transcribe that phrase.";
          try {
            const errJson = await res.json();
            if (errJson?.error) msg = errJson.error;
          } catch {}
          removeUtteranceBySeq(job.seq);
          setErrorBanner(
            formatLiveBilingualMsg(
              "སྐད་ཆ་ཡི་གེར་ཕབ་ཐུབ་མ་སོང་། བསྐྱར་དུ་ཚོད་ལྟ་གནང་རོགས།",
              msg,
              partnerPref,
              "无法识别该句语音，请重试。",
              "त्यो वाक्य रूपान्तरण गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।"
            )
          );
          return;
        }

        if (!res.body) {
          removeUtteranceBySeq(job.seq);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let lineBuf = "";
        let finalized = false;

        const handleLine = (rawLine: string) => {
          const line = rawLine.trim();
          if (!line) return;
          let evt: Record<string, unknown>;
          try {
            evt = JSON.parse(line);
          } catch {
            return;
          }

          const evType = String(evt.type || "");
          if (evType === "delta") {
            updateUtteranceBySeq(job.seq, (prev) => ({
              ...prev,
              sourceLang: String(evt.source_lang || prev.sourceLang || ""),
              targetLang: String(evt.target_lang || prev.targetLang || ""),
              sourceText: String(evt.source_text ?? prev.sourceText),
              targetText: String(evt.target_text ?? prev.targetText),
            }));
          } else if (evType === "empty") {
            finalized = true;
            removeUtteranceBySeq(job.seq);
          } else if (evType === "done" && evt.utterance && typeof evt.utterance === "object") {
            finalized = true;
            const u = evt.utterance as Record<string, unknown>;
            const resolvedPartner = String(u.partner_lang || "");
            if (
              opts.partnerLang === "auto" &&
              resolvedPartner &&
              !isDirectPairId(resolvedPartner) &&
              resolvedPartner !== "bo"
            ) {
              opts.onDetectedPartnerLang?.(resolvedPartner);
            }
            const resolvedPair: "tibetan" | DirectPairId = isDirectPairId(String(u.pair || ""))
              ? (String(u.pair) as DirectPairId)
              : "tibetan";
            updateUtteranceBySeq(job.seq, (prev) => ({
              ...prev,
              id: String(u.id || prev.id),
              leadId: String(u.lead_id || prev.leadId),
              status: "done",
              pair: resolvedPair,
              direction: String(u.direction || prev.direction),
              sourceLang: String(u.source_lang || prev.sourceLang),
              targetLang: String(u.target_lang || prev.targetLang),
              sourceText: String(u.source_text || prev.sourceText),
              targetText: String(u.target_text || prev.targetText),
              partnerLang: resolvedPartner || prev.partnerLang,
            }));
            opts.onConversationSaved?.();
          } else if (evType === "error") {
            finalized = true;
            const errMsg = String(evt.error || "Could not transcribe phrase.");
            const bilingualErr = formatLiveBilingualMsg(
              "སྐད་ཆ་ཡི་གེར་ཕབ་ཐུབ་མ་སོང་། བསྐྱར་དུ་ཚོད་ལྟ་གནང་རོགས།",
              errMsg,
              partnerPref,
              "无法识别该句语音，请重试。",
              "त्यो वाक्य रूपान्तरण गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।"
            );
            setUtterances((prev) => {
              const target = prev.find((x) => x.seq === job.seq);
              if (!target) return prev;
              if (!target.sourceText && !target.targetText) {
                return prev.filter((x) => x.seq !== job.seq);
              }
              return prev.map((x) =>
                x.seq === job.seq ? { ...x, status: "error", errorMsg: bilingualErr } : x
              );
            });
            setErrorBanner(bilingualErr);
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          lineBuf += decoder.decode(value, { stream: true });
          const lines = lineBuf.split("\n");
          lineBuf = lines.pop() ?? "";
          for (let i = 0; i < lines.length; i++) {
            handleLine(lines[i]);
          }
        }
        if (lineBuf.trim()) handleLine(lineBuf);

        if (!finalized) {
          setUtterances((prev) => {
            const target = prev.find((x) => x.seq === job.seq);
            if (!target) return prev;
            if (!target.sourceText && !target.targetText) {
              return prev.filter((x) => x.seq !== job.seq);
            }
            return prev.map((x) =>
              x.seq === job.seq ? { ...x, status: "done" } : x
            );
          });
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          removeUtteranceBySeq(job.seq);
        } else {
          const msg =
            err instanceof Error ? err.message : "Network error during live transcription.";
          removeUtteranceBySeq(job.seq);
          setErrorBanner(
            formatLiveBilingualMsg(
              "དྲ་རྒྱའི་མཐུད་ལམ་ལ་སྐྱོན་ཤོར་སོང་། བསྐྱར་དུ་ཚོད་ལྟ་གནང་རོགས།",
              msg,
              partnerPref,
              "实时转写出现网络错误，请重试。",
              "प्रत्यक्ष रूपान्तरणमा नेटवर्क समस्या आयो। कृपया पुनः प्रयास गर्नुहोस्।"
            )
          );
        }
      } finally {
        activeAbortsRef.current.delete(controller);
        inFlightRef.current = Math.max(0, inFlightRef.current - 1);
        setInFlightCount(inFlightRef.current);
        pumpQueueRef.current();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getFastToken, removeUtteranceBySeq, updateUtteranceBySeq]
  );

  useEffect(() => {
    pumpQueueRef.current = () => {
      const maxInFlight = isDirectPairId(optionsRef.current.partnerLang)
        ? MAX_IN_FLIGHT_EN_ZH
        : MAX_IN_FLIGHT;
      while (inFlightRef.current < maxInFlight && pendingQueueRef.current.length > 0) {
        const nextJob = pendingQueueRef.current.shift();
        if (nextJob) runChunkUpload(nextJob);
      }
    };
  }, [runChunkUpload]);

  const enqueueSpeechFrames = useCallback((frames: Int16Array[]) => {
    if (frames.length === 0) return;
    const pcm = concatInt16Frames(frames);
    if (pcm.length < FRAME_SAMPLES * 6) return;
    const wavBlob = encodePcm16ToWavBlob(pcm, TARGET_SAMPLE_RATE);

    const seq = nextSeqRef.current++;
    const leadId = makeLiveMsgId("lu");
    const assistantId = makeLiveMsgId("la");
    const opts = optionsRef.current;

    const placeholder: LiveUtterance = {
      seq,
      id: assistantId,
      leadId,
      status: "streaming",
      createdAt: Date.now(),
      pair: isDirectPairId(opts.partnerLang) ? opts.partnerLang : "tibetan",
      direction: opts.direction,
      sourceLang: "",
      targetLang: "",
      sourceText: "",
      targetText: "",
      partnerLang: opts.partnerLang === "auto" ? opts.fallbackPartnerLang : opts.partnerLang,
    };

    setUtterances((prev) => [...prev, placeholder].sort((a, b) => a.seq - b.seq));
    pendingQueueRef.current.push({ seq, wavBlob, leadId, assistantId });
    pumpQueueRef.current();
  }, []);

  // --------------------------------------------------------------------------
  // ADAPTIVE HYSTERESIS VAD FRAME CONSUMER
  // --------------------------------------------------------------------------
  const handlePcmFrame = useCallback(
    (frame: Int16Array, rms: number) => {
      if (statusRef.current !== "listening") return;

      const now = Date.now();
      if (now - lastMeterEmitRef.current >= METER_INTERVAL_MS) {
        lastMeterEmitRef.current = now;
        const level = Math.min(100, Math.round(rms * 580));
        setMicLevel(level);
      }

      const noiseFloor = noiseFloorRef.current;
      const onsetThreshold = Math.max(0.013, noiseFloor * 2.6);
      const keepThreshold = Math.max(0.0085, noiseFloor * 1.65);

      if (vadModeRef.current === "silence") {
        if (rms >= onsetThreshold) {
          onsetRunRef.current += 1;
          onsetFramesRef.current.push(frame);
          if (onsetRunRef.current >= ONSET_RUN_REQUIRED) {
            vadModeRef.current = "speaking";
            speechFramesRef.current = [...preRollRef.current, ...onsetFramesRef.current];
            preRollRef.current = [];
            onsetFramesRef.current = [];
            voicedCountRef.current = ONSET_RUN_REQUIRED;
            onsetRunRef.current = 0;
            silenceRunRef.current = 0;
            lastVoiceActivityTsRef.current = now;
            setVadSpeaking(true);
          }
        } else {
          if (onsetFramesRef.current.length > 0) {
            preRollRef.current.push(...onsetFramesRef.current);
            onsetFramesRef.current = [];
          }
          onsetRunRef.current = 0;
          preRollRef.current.push(frame);
          if (preRollRef.current.length > PRE_ROLL_FRAMES) {
            preRollRef.current.splice(0, preRollRef.current.length - PRE_ROLL_FRAMES);
          }
          const updated = noiseFloor * 0.97 + rms * 0.03;
          noiseFloorRef.current = Math.min(0.03, Math.max(0.004, updated));
        }
        return;
      }

      // Currently in SPEAKING state
      const buf = speechFramesRef.current;
      buf.push(frame);

      if (rms >= keepThreshold) {
        voicedCountRef.current += 1;
        silenceRunRef.current = 0;
        lastVoiceActivityTsRef.current = now;
      } else {
        silenceRunRef.current += 1;
      }

      const isFastDirect = isDirectPairId(optionsRef.current.partnerLang);
      const endSilenceFrames = isFastDirect ? END_SILENCE_FRAMES_EN_ZH : END_SILENCE_FRAMES;
      const softSplitFrames = isFastDirect ? SOFT_SPLIT_FRAMES_EN_ZH : SOFT_SPLIT_FRAMES;
      const softSplitDipFrames = isFastDirect ? SOFT_SPLIT_DIP_FRAMES_EN_ZH : SOFT_SPLIT_DIP_FRAMES;
      const hardSplitFrames = isFastDirect ? HARD_SPLIT_FRAMES_EN_ZH : HARD_SPLIT_FRAMES;

      // Natural pause dispatch (~512 ms for EN <-> ZH, ~704 ms for Tibetan pairs)
      if (silenceRunRef.current >= endSilenceFrames) {
        const voiced = voicedCountRef.current;
        const trimTrailing = Math.max(0, silenceRunRef.current - OVERLAP_FRAMES);
        const dispatchEnd = Math.max(0, buf.length - trimTrailing);
        const chunkFrames = buf.slice(0, dispatchEnd);
        const tailSeed = buf.slice(Math.max(0, buf.length - OVERLAP_FRAMES));

        speechFramesRef.current = [];
        vadModeRef.current = "silence";
        silenceRunRef.current = 0;
        voicedCountRef.current = 0;
        preRollRef.current = tailSeed.slice(-PRE_ROLL_FRAMES);
        setVadSpeaking(false);

        if (voiced >= MIN_VOICED_FRAMES) {
          enqueueSpeechFrames(chunkFrames);
        }
        return;
      }

      // Continuous monologue soft-split (~4.8 s EN <-> ZH / ~6.5 s Tibetan) or hard cap (~8.0 s / ~11.0 s)
      const shouldSoftSplit =
        buf.length >= softSplitFrames && silenceRunRef.current >= softSplitDipFrames;
      const shouldHardSplit = buf.length >= hardSplitFrames;

      if (shouldSoftSplit || shouldHardSplit) {
        const chunkFrames = buf.slice();
        const overlap = buf.slice(-OVERLAP_FRAMES);
        speechFramesRef.current = overlap;
        voicedCountRef.current = OVERLAP_FRAMES;
        silenceRunRef.current = 0;
        lastVoiceActivityTsRef.current = now;
        enqueueSpeechFrames(chunkFrames);
      }
    },
    [enqueueSpeechFrames, setVadSpeaking]
  );

  // --------------------------------------------------------------------------
  // AUDIO GRAPH TEARDOWN
  // --------------------------------------------------------------------------
  const flushActiveSpeechIfAny = useCallback(() => {
    if (
      vadModeRef.current === "speaking" &&
      voicedCountRef.current >= MIN_VOICED_FRAMES &&
      speechFramesRef.current.length > 0
    ) {
      const frames = speechFramesRef.current.slice();
      speechFramesRef.current = [];
      voicedCountRef.current = 0;
      vadModeRef.current = "silence";
      setVadSpeaking(false);
      enqueueSpeechFrames(frames);
    }
  }, [enqueueSpeechFrames, setVadSpeaking]);

  const teardownAudio = useCallback(() => {
    manualTeardownRef.current = true;
    releaseWakeLock();

    if (elapsedTimerRef.current) {
      clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }

    if (workletNodeRef.current) {
      try {
        workletNodeRef.current.port.onmessage = null;
        workletNodeRef.current.disconnect();
      } catch {}
      workletNodeRef.current = null;
    }
    if (scriptNodeRef.current) {
      try {
        scriptNodeRef.current.onaudioprocess = null;
        scriptNodeRef.current.disconnect();
      } catch {}
      scriptNodeRef.current = null;
    }
    if (silentGainRef.current) {
      try {
        silentGainRef.current.disconnect();
      } catch {}
      silentGainRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {}
      sourceNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.onstatechange = null;
        audioCtxRef.current.close().catch(() => {});
      } catch {}
      audioCtxRef.current = null;
    }
    if (workletBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(workletBlobUrlRef.current);
      } catch {}
      workletBlobUrlRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => {
        t.onended = null;
        t.stop();
      });
      mediaStreamRef.current = null;
    }

    resetVadState();
    manualTeardownRef.current = false;
  }, [releaseWakeLock, resetVadState]);

  const pauseListening = useCallback(
    (reasonNotice?: string) => {
      if (statusRef.current !== "listening" && statusRef.current !== "starting") return;
      flushActiveSpeechIfAny();
      teardownAudio();
      statusRef.current = "paused";
      setStatus("paused");
      if (reasonNotice) setStatusNotice(reasonNotice);
    },
    [flushActiveSpeechIfAny, teardownAudio]
  );

  const stopListeningInternal = useCallback(() => {
    flushActiveSpeechIfAny();
    teardownAudio();
    statusRef.current = "idle";
    setStatus("idle");
    setElapsedSeconds(0);
  }, [flushActiveSpeechIfAny, teardownAudio]);

  useEffect(() => {
    stopListeningRef.current = stopListeningInternal;
  }, [stopListeningInternal]);

  const stopListening = useCallback(() => {
    setStatusNotice(null);
    stopListeningInternal();
  }, [stopListeningInternal]);

  // --------------------------------------------------------------------------
  // START / RESUME MICROPHONE CAPTURE
  // --------------------------------------------------------------------------
  const openCaptureSession = useCallback(
    async (resetTimer: boolean) => {
      if (statusRef.current === "listening" || statusRef.current === "starting") return;
      setErrorBanner(null);
      setStatusNotice(null);

      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setErrorBanner(
          formatLiveBilingualMsg(
            "བཤེར་ཆས་འདིའི་ནང་སྐད་ལེན་བེད་སྤྱོད་བྱེད་མི་ཐུབ།",
            "Microphone access is not supported on this browser.",
            optionsRef.current.partnerLang,
            "当前浏览器不支持麦克风访问。",
            "यो ब्राउजरमा माइक्रोफोन सुविधा उपलब्ध छैन।"
          )
        );
        return;
      }

      statusRef.current = "starting";
      setStatus("starting");

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) {
          throw new Error("Web Audio is not supported on this device.");
        }

        // Create/resume AudioContext synchronously inside user gesture for iOS Safari
        let ctx: AudioContext;
        try {
          ctx = new AudioCtx({ sampleRate: TARGET_SAMPLE_RATE });
        } catch {
          ctx = new AudioCtx();
        }
        audioCtxRef.current = ctx;
        if (ctx.state === "suspended") {
          await ctx.resume().catch(() => {});
        }

        const micId = optionsRef.current.selectedMicId;
        const audioConstraints: MediaTrackConstraints = micId
          ? {
              deviceId: { exact: micId },
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            }
          : {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            };

        const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
        mediaStreamRef.current = stream;
        optionsRef.current.onMicDevicesRefreshed?.();

        if (ctx.state === "suspended") {
          await ctx.resume().catch(() => {});
        }

        const source = ctx.createMediaStreamSource(stream);
        sourceNodeRef.current = source;

        const gainZero = ctx.createGain();
        gainZero.gain.value = 0;
        silentGainRef.current = gainZero;

        let usedWorklet = false;
        if (ctx.audioWorklet && typeof AudioWorkletNode !== "undefined") {
          try {
            const blob = new Blob([PCM_WORKLET_CODE], { type: "application/javascript" });
            const url = URL.createObjectURL(blob);
            workletBlobUrlRef.current = url;
            await ctx.audioWorklet.addModule(url);
            const workletNode = new AudioWorkletNode(ctx, "loplao-pcm16-processor");
            workletNodeRef.current = workletNode;
            workletNode.port.onmessage = (ev) => {
              const data = ev.data;
              if (data && data.pcm instanceof Int16Array) {
                handlePcmFrame(data.pcm, typeof data.rms === "number" ? data.rms : 0);
              }
            };
            source.connect(workletNode);
            workletNode.connect(gainZero);
            gainZero.connect(ctx.destination);
            usedWorklet = true;
          } catch {
            if (workletBlobUrlRef.current) {
              try {
                URL.revokeObjectURL(workletBlobUrlRef.current);
              } catch {}
              workletBlobUrlRef.current = null;
            }
            usedWorklet = false;
          }
        }

        if (!usedWorklet) {
          // Fallback for older Safari / WebViews
          const scriptNode = ctx.createScriptProcessor(2048, 1, 1);
          scriptNodeRef.current = scriptNode;
          const ratio = Math.max(1, ctx.sampleRate / TARGET_SAMPLE_RATE);

          scriptNode.onaudioprocess = (ev) => {
            if (statusRef.current !== "listening") return;
            const ch = ev.inputBuffer.getChannelData(0);
            for (let i = 0; i < ch.length; i++) {
              spAccRef.current += ch[i];
              spCountRef.current += 1;
              spPhaseRef.current += 1;
              if (spPhaseRef.current >= ratio) {
                spPhaseRef.current -= ratio;
                const avg = spCountRef.current > 0 ? spAccRef.current / spCountRef.current : 0;
                spAccRef.current = 0;
                spCountRef.current = 0;
                const clamped = avg > 1 ? 1 : avg < -1 ? -1 : avg;
                const s16 = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
                const out = spOutBufRef.current;
                out[spOutIdxRef.current++] = s16;
                spSumSqRef.current += clamped * clamped;
                if (spOutIdxRef.current >= FRAME_SAMPLES) {
                  const rms = Math.sqrt(spSumSqRef.current / FRAME_SAMPLES);
                  const frameCopy = new Int16Array(out);
                  spOutIdxRef.current = 0;
                  spSumSqRef.current = 0;
                  handlePcmFrame(frameCopy, rms);
                }
              }
            }
          };

          source.connect(scriptNode);
          scriptNode.connect(gainZero);
          gainZero.connect(ctx.destination);
        }

        // System interruption handling (iOS phone call, Bluetooth disconnect, etc.)
        ctx.onstatechange = () => {
          if (manualTeardownRef.current) return;
          const st = ctx.state as string;
          if ((st === "suspended" || st === "interrupted") && statusRef.current === "listening") {
            pauseListening(
              formatLiveBilingualMsg(
                "མ་ལག་གིས་སྐད་ལེན་མཚམས་བཞག་སོང་། མུ་མཐུད་མནན་རོགས།",
                "Microphone paused by system interruption — tap Resume.",
                optionsRef.current.partnerLang,
                "麦克风因系统中断已暂停 — 请点击继续。",
                "प्रणाली अवरोधका कारण माइक्रोफोन रोकिएको छ — पुनः सुरु थिच्नुहोस्।"
              )
            );
          }
        };
        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack) {
          audioTrack.onended = () => {
            if (manualTeardownRef.current) return;
            if (statusRef.current === "listening") {
              pauseListening(
                formatLiveBilingualMsg(
                  "སྐད་ལེན་མཐུད་ལམ་ཆད་སོང་། མུ་མཐུད་མནན་རོགས།",
                  "Microphone disconnected — tap Resume.",
                  optionsRef.current.partnerLang,
                  "麦克风连接已断开 — 请点击继续。",
                  "माइक्रोफोन विच्छेद भयो — पुनः सुरु थिच्नुहोस्।"
                )
              );
            }
          };
        }

        if (resetTimer) setElapsedSeconds(0);
        lastVoiceActivityTsRef.current = Date.now();
        statusRef.current = "listening";
        setStatus("listening");
        acquireWakeLock();
        // Pre-warm auth token & Render TCP/TLS socket before first phrase finishes
        getFastToken().catch(() => {});
        if (optionsRef.current.apiBaseUrl) {
          fetch(`${optionsRef.current.apiBaseUrl}/api/wakeup`, {
            method: "GET",
            keepalive: true,
          }).catch(() => {});
        }

        elapsedTimerRef.current = setInterval(() => {
          if (statusRef.current !== "listening") return;
          setElapsedSeconds((s) => s + 1);
          if (Date.now() - lastVoiceActivityTsRef.current > IDLE_AUTO_PAUSE_MS) {
            pauseListening(
              formatLiveBilingualMsg(
                "སྐར་མ་གསུམ་རིང་སྐད་ཆ་མེད་པས་རང་འགུལ་གྱིས་མཚམས་བཞག་ཡོད། མུ་མཐུད་མནན་རོགས།",
                "Auto-paused after 3 minutes of silence — tap Resume anytime.",
                optionsRef.current.partnerLang,
                "静音超过 3 分钟已自动暂停 — 随时点击继续。",
                "३ मिनेटसम्म मौन भएकाले स्वतः रोकिएको छ — पुनः सुरु थिच्नुहोस्।"
              )
            );
          }
        }, 1000);
      } catch (err: unknown) {
        teardownAudio();
        statusRef.current = "idle";
        setStatus("idle");
        const errName = err instanceof Error ? err.name : "";
        setErrorBanner(
          errName === "NotAllowedError"
            ? formatLiveBilingualMsg(
                "སྐད་ལེན་ཆོག་མཆན་མ་ཐོབ། བཤེར་ཆས་སྒྲིག་འགོད་ནང་སྐད་ལེན་ཆོག་མཆན་ཕྱེ་རོགས།",
                "Microphone permission was denied. Enable mic access in your browser settings.",
                optionsRef.current.partnerLang,
                "麦克风权限被拒绝，请在浏览器设置中允许麦克风访问。",
                "माइक्रोफोन अनुमति अस्वीकार गरियो। कृपया ब्राउजर सेटिङमा माइक्रोफोन खोल्नुहोस्।"
              )
            : formatLiveBilingualMsg(
                "སྐད་ལེན་འགོ་འཛུགས་ཐུབ་མ་སོང་། སྒྲིག་འགོད་ནང་སྐད་ལེན་བདམས་ནས་ཚོད་ལྟ་གནང་རོགས།",
                err instanceof Error && err.message
                  ? err.message
                  : "Could not start live microphone. Check your selected microphone in Settings.",
                optionsRef.current.partnerLang,
                "无法启动麦克风，请在设置中检查所选麦克风。",
                "माइक्रोफोन सुरु गर्न सकिएन। सेटिङमा छानिएको माइक्रोफोन जाँच गर्नुहोस्।"
              )
        );
      }
    },
    [acquireWakeLock, getFastToken, handlePcmFrame, pauseListening, teardownAudio]
  );

  const startListening = useCallback(async () => {
    await openCaptureSession(utterancesRef.current.length === 0 || statusRef.current === "idle");
  }, [openCaptureSession]);

  const resumeListening = useCallback(async () => {
    await openCaptureSession(false);
  }, [openCaptureSession]);

  const clearSession = useCallback(() => {
    activeAbortsRef.current.forEach((ac) => ac.abort());
    activeAbortsRef.current.clear();
    pendingQueueRef.current = [];
    teardownAudio();
    statusRef.current = "idle";
    setStatus("idle");
    setElapsedSeconds(0);
    setUtterances([]);
    setErrorBanner(null);
    setStatusNotice(null);
    nextSeqRef.current = 1;
    setSessionConvId(makeLiveConvId());
  }, [teardownAudio]);

  const loadSavedLiveMessages = useCallback(
    (convId: string, msgs: SavedLiveMessageInput[]) => {
      teardownAudio();
      statusRef.current = "idle";
      setStatus("idle");
      setElapsedSeconds(0);
      setErrorBanner(null);
      setStatusNotice(null);

      const paired: LiveUtterance[] = [];
      let seqCounter = 1;

      for (let i = 0; i < msgs.length; i++) {
        const cur = msgs[i];
        if (cur.role === "user") {
          const next = msgs[i + 1];
          if (next && next.role === "assistant") {
            const dir = String(next.inputKind || "");
            let sLang = "";
            let tLang = "";
            if (dir.includes("_to_")) {
              const parts = dir.split("_to_");
              sLang = parts[0] || "";
              tLang = parts[1] || "";
            }
            const savedDirectPair: DirectPairId | null =
              (sLang === "en" && tLang === "zh") || (sLang === "zh" && tLang === "en")
                ? "en_zh"
                : (sLang === "en" && tLang === "ne") || (sLang === "ne" && tLang === "en")
                ? "en_ne"
                : (sLang === "ne" && tLang === "zh") || (sLang === "zh" && tLang === "ne")
                ? "ne_zh"
                : null;
            const partnerCode =
              savedDirectPair ?? (sLang === "bo" ? tLang || "en" : sLang || "en");

            const sourceText = cur.tibetan || "";
            let targetText = "";

            if (savedDirectPair === "en_zh" || savedDirectPair === "ne_zh") {
              targetText = tLang === "zh" ? next.tibetan || "" : next.english || "";
            } else if (savedDirectPair === "en_ne") {
              targetText = tLang === "ne" ? next.tibetan || "" : next.english || "";
            } else if (tLang === "bo") {
              targetText = next.tibetan || "";
            } else {
              targetText = next.english || "";
            }

            const ts = next.createdAt ? Date.parse(next.createdAt) : Date.now();
            paired.push({
              seq: seqCounter++,
              id: next.id,
              leadId: cur.id,
              status: "done",
              createdAt: Number.isFinite(ts) ? ts : Date.now(),
              pair: savedDirectPair ?? "tibetan",
              direction: dir || `${sLang}_to_${tLang}`,
              sourceLang: sLang,
              targetLang: tLang,
              sourceText,
              targetText,
              partnerLang: partnerCode,
            });
            i += 1;
          }
        }
      }

      nextSeqRef.current = seqCounter;
      setSessionConvId(convId);
      setUtterances(paired);
    },
    [teardownAudio]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      activeAbortsRef.current.forEach((ac) => ac.abort());
      activeAbortsRef.current.clear();
      pendingQueueRef.current = [];
      teardownAudio();
    };
  }, [teardownAudio]);

  return {
    status,
    isSpeakingDetected,
    micLevel,
    elapsedSeconds,
    inFlightCount,
    utterances,
    sessionConvId,
    errorBanner,
    statusNotice,
    startListening,
    pauseListening,
    resumeListening,
    stopListening,
    clearSession,
    loadSavedLiveMessages,
    dismissError: () => setErrorBanner(null),
    dismissNotice: () => setStatusNotice(null),
  };
}

export type LiveTranscriberController = ReturnType<typeof useLiveTranscriber>;

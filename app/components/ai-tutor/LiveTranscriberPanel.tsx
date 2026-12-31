"use client";

import {
  useState,
  useRef,
  useEffect,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  Mic,
  Pause,
  Play,
  Square,
  Copy,
  Check,
  Trash2,
  ArrowDown,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import type { DirectPairId, LiveTranscriberController } from "@/hooks/useLiveTranscriber";

interface LiveCopyStrings {
  title: string;
  subtitle: string;
  tapHint: string;
  start: string;
  starting: string;
  pause: string;
  resume: string;
  stop: string;
  paused: string;
}

const LIVE_COPY_BY_LANG: Partial<Record<string, LiveCopyStrings>> = {
  en: {
    title: "Live Bilingual Captions",
    subtitle:
      "Tap Start Listening once and speak naturally back and forth — pure live speech transcription & translation on screen (no AI voice commands).",
    tapHint: "Tap any text box to hear it spoken aloud.",
    start: "Start Listening",
    starting: "Starting…",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    paused: "Paused",
  },
  zh: {
    title: "实时双语字幕",
    subtitle:
      "点击一次“开始监听”即可自然对话 — 屏幕实时显示纯粹的语音转写与双语翻译（不接受 AI 语音指令）。",
    tapHint: "点击任意文字框即可播放对应语音。",
    start: "开始监听",
    starting: "正在启动…",
    pause: "暂停",
    resume: "继续",
    stop: "停止",
    paused: "已暂停",
  },
  ne: {
    title: "प्रत्यक्ष द्विभाषी क्याप्सन",
    subtitle:
      "एक पटक 'सुन्न सुरु' थिचेर स्वाभाविक रूपमा कुराकानी गर्नुहोस् — बोलेको कुरा जस्ताको तस्तै स्क्रिनमा लेखिन्छ र अनुवाद हुन्छ (यसमा AI निर्देशन चल्दैन)।",
    tapHint: "कुनै पनि लेखिएको बाकसमा थिचेर त्यसको आवाज सुन्न सक्नुहुन्छ।",
    start: "सुन्न सुरु",
    starting: "सुरु हुँदैछ…",
    pause: "रोक्नुहोस्",
    resume: "पुनः सुरु",
    stop: "बन्द",
    paused: "रोकिएको",
  },
  fr: {
    title: "Sous-titres bilingues en direct",
    subtitle:
      "Appuyez une fois sur Démarrer et parlez naturellement — transcription et traduction en direct à l'écran (sans commandes vocales IA).",
    tapHint: "Appuyez sur n'importe quel bloc de texte pour l'écouter.",
    start: "Démarrer",
    starting: "Démarrage…",
    pause: "Pause",
    resume: "Reprendre",
    stop: "Arrêter",
    paused: "En pause",
  },
  es: {
    title: "Subtítulos bilingües en vivo",
    subtitle:
      "Pulsa Iniciar una sola vez y hablad con naturalidad — transcripción y traducción en vivo en pantalla (sin comandos de voz a la IA).",
    tapHint: "Pulsa en cualquier cuadro de texto para escuchar el audio.",
    start: "Iniciar",
    starting: "Iniciando…",
    pause: "Pausar",
    resume: "Reanudar",
    stop: "Detener",
    paused: "En pausa",
  },
  pl: {
    title: "Napisy na żywo",
    subtitle:
      "Naciśnij raz Rozpocznij i rozmawiajcie swobodnie — czysty zapis mowy i tłumaczenie na żywo na ekranie (bez poleceń głosowych do AI).",
    tapHint: "Stuknij dowolne pole tekstowe, aby odsłuchać nagranie.",
    start: "Rozpocznij",
    starting: "Uruchamianie…",
    pause: "Wstrzymaj",
    resume: "Wznów",
    stop: "Stop",
    paused: "Wstrzymano",
  },
  de: {
    title: "Live-Untertitel",
    subtitle:
      "Einmal auf Start tippen und natürlich miteinander sprechen — reine Live-Transkription & Übersetzung auf dem Bildschirm (keine KI-Sprachbefehle).",
    tapHint: "Tippe auf ein beliebiges Textfeld, um die Sprachausgabe zu hören.",
    start: "Starten",
    starting: "Startet…",
    pause: "Pause",
    resume: "Fortsetzen",
    stop: "Stopp",
    paused: "Pausiert",
  },
  ru: {
    title: "Живые субтитры",
    subtitle:
      "Нажмите «Начать» один раз и общайтесь свободно — чистая живая транскрипция и перевод речи на экране (без голосовых команд ИИ).",
    tapHint: "Нажмите на любой текстовый блок, чтобы прослушать озвучку.",
    start: "Начать",
    starting: "Запуск…",
    pause: "Пауза",
    resume: "Продолжить",
    stop: "Стоп",
    paused: "Пауза",
  },
};

interface PartnerLangMetaLite {
  id: string;
  name: string;
  native: string;
}

interface LiveTranscriberPanelProps {
  live: LiveTranscriberController;
  partnerLangPref: string;
  activePartnerCfg: PartnerLangMetaLite;
  directPair: DirectPairId | null;
  directionMode: string;
  playingKey: string | null;
  loadingAudioKey: string | null;
  onSpeakLine: (utteranceId: string, text: string, langCode: string) => void;
}

function resolveLiveLineLang(
  text: string,
  hintLang: string,
  directPair: DirectPairId | null,
  fallbackPartnerId: string
): string {
  if (/[\u0F00-\u0FFF]/.test(text) || (hintLang === "bo" && !text)) {
    return "bo";
  }
  if (directPair === "en_zh") {
    return /[\u4E00-\u9FFF]/.test(text) ? "zh" : "en";
  }
  if (directPair === "en_ne") {
    return /[\u0900-\u097F]/.test(text) ? "ne" : "en";
  }
  if (directPair === "ne_zh") {
    if (/[\u0900-\u097F]/.test(text)) return "ne";
    if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
    return hintLang === "zh" ? "zh" : "ne";
  }
  return hintLang && hintLang !== "bo" ? hintLang : fallbackPartnerId;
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

function BilingualNoticeText({ text }: { text: string }) {
  const lines = text.split("\n").filter(Boolean);
  if (lines.length === 0) return null;
  const isTrilingual = lines.length >= 3;
  return (
    <div className="space-y-0.5 min-w-0">
      {lines.map((line, idx) =>
        /[\u0F00-\u0FFF]/.test(line) ? (
          <div
            key={idx}
            lang="bo"
            className="font-tibetan text-[15px] sm:text-base leading-[1.85] font-normal break-words"
          >
            {line}
          </div>
        ) : isTrilingual && idx >= 2 ? (
          <div key={idx} className="text-[11px] opacity-80 leading-snug break-words">
            {line}
          </div>
        ) : (
          <div key={idx} className="text-xs leading-snug break-words">
            {line}
          </div>
        )
      )}
    </div>
  );
}

export default function LiveTranscriberPanel({
  live,
  partnerLangPref,
  activePartnerCfg,
  directPair,
  directionMode,
  playingKey,
  loadingAudioKey,
  onSpeakLine,
}: LiveTranscriberPanelProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const captionsListRef = useRef<HTMLDivElement | null>(null);
  const bottomEndRef = useRef<HTMLDivElement | null>(null);
  const userScrolledUpRef = useRef<boolean>(false);
  const lastScrollTopRef = useRef<number>(0);
  const programmaticScrollUntilRef = useRef<number>(0);
  const prevUtteranceCountRef = useRef<number>(0);
  const pointerDownInfoRef = useRef<{
    x: number;
    y: number;
    ts: number;
    hadSelection: boolean;
  } | null>(null);
  const activeSelectBoxRef = useRef<HTMLElement | null>(null);
  const activeSelectTargetRef = useRef<HTMLElement | null>(null);
  const isClampingSelectionRef = useRef<boolean>(false);
  const [showJumpToLive, setShowJumpToLive] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const clearSelectScope = () => {
    if (activeSelectBoxRef.current) {
      activeSelectBoxRef.current.classList.remove("live-caption-active-box");
      activeSelectBoxRef.current = null;
    }
    activeSelectTargetRef.current = null;
    if (captionsListRef.current) {
      captionsListRef.current.classList.remove("live-scoping");
    }
  };

  const activateSelectTarget = (boxEl: HTMLElement) => {
    const textEl = boxEl.querySelector<HTMLElement>("[data-caption-text]") || boxEl;
    if (activeSelectBoxRef.current && activeSelectBoxRef.current !== boxEl) {
      activeSelectBoxRef.current.classList.remove("live-caption-active-box");
    }
    boxEl.classList.add("live-caption-active-box");
    activeSelectBoxRef.current = boxEl;
    activeSelectTargetRef.current = textEl;
    if (captionsListRef.current) {
      captionsListRef.current.classList.add("live-scoping");
    }
  };

  const selectExactTextInside = (el: HTMLElement): Range => {
    const range = document.createRange();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let firstText: Text | null = null;
    let lastText: Text | null = null;
    let node = walker.nextNode();
    while (node) {
      const txt = node as Text;
      if (txt.data && txt.data.length > 0) {
        if (!firstText) firstText = txt;
        lastText = txt;
      }
      node = walker.nextNode();
    }
    if (firstText && lastText) {
      range.setStart(firstText, 0);
      range.setEnd(lastText, lastText.length);
    } else {
      range.selectNodeContents(el);
    }
    return range;
  };

  useEffect(() => {
    if (typeof document === "undefined") return;

    const handleSelectionChange = () => {
      if (isClampingSelectionRef.current) return;
      const target = activeSelectTargetRef.current;
      if (!target || !target.isConnected) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
      const range = sel.getRangeAt(0);
      const startInside = target.contains(range.startContainer);
      const endInside = target.contains(range.endContainer);
      if (startInside && endInside) return;

      if (range.intersectsNode(target) || (!startInside && !endInside)) {
        const clamped =
          !startInside && !endInside
            ? selectExactTextInside(target)
            : (() => {
                const r = document.createRange();
                if (!startInside && endInside) {
                  r.setStart(target, 0);
                  r.setEnd(range.endContainer, range.endOffset);
                } else {
                  r.setStart(range.startContainer, range.startOffset);
                  r.setEnd(target, target.childNodes.length);
                }
                return r;
              })();
        isClampingSelectionRef.current = true;
        try {
          sel.removeAllRanges();
          sel.addRange(clamped);
        } finally {
          requestAnimationFrame(() => {
            isClampingSelectionRef.current = false;
          });
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
        const target = activeSelectTargetRef.current;
        if (target && target.isConnected) {
          e.preventDefault();
          const range = selectExactTextInside(target);
          const sel = window.getSelection();
          if (sel) {
            isClampingSelectionRef.current = true;
            try {
              sel.removeAllRanges();
              sel.addRange(range);
            } finally {
              requestAnimationFrame(() => {
                isClampingSelectionRef.current = false;
              });
            }
          }
        }
      }
    };

    const handleCopy = (e: ClipboardEvent) => {
      const target = activeSelectTargetRef.current;
      const sel = window.getSelection();
      const rawSelected = sel ? sel.toString() : "";
      const cleanSelected = rawSelected.trim();
      if (!target && !cleanSelected) return;

      let textToCopy = cleanSelected;
      if (target && sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (target.contains(range.startContainer) && target.contains(range.endContainer)) {
          textToCopy = rawSelected.trim();
        } else if (range.intersectsNode(target)) {
          textToCopy = (target.innerText || target.textContent || "").trim();
        } else {
          return;
        }
      } else if (target && !cleanSelected) {
        return;
      }

      if (!textToCopy) return;
      if (e.clipboardData) {
        e.clipboardData.setData("text/plain", textToCopy);
        e.preventDefault();
      }
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(textToCopy).catch(() => {});
      }
    };

    const handleDocPointerDown = (e: PointerEvent) => {
      const node = e.target as HTMLElement | null;
      if (!node || !node.closest(".live-caption-selectable")) {
        clearSelectScope();
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("pointerdown", handleDocPointerDown);

    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("pointerdown", handleDocPointerDown);
      clearSelectScope();
    };
  }, []);

  const handleBoxPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    activateSelectTarget(e.currentTarget);
    const hasSel =
      typeof window !== "undefined" && Boolean(window.getSelection()?.toString().trim());
    pointerDownInfoRef.current = {
      x: e.clientX,
      y: e.clientY,
      ts: Date.now(),
      hadSelection: hasSel,
    };
  };

  const handleBoxTapSpeak = (
    e: ReactMouseEvent<HTMLDivElement>,
    disabled: boolean,
    key: string,
    text: string,
    langCode: string
  ) => {
    if (disabled) return;
    // Never trigger audio if user highlighted/selected text or dismissed an existing selection
    const currentSel =
      typeof window !== "undefined" ? window.getSelection()?.toString().trim() || "" : "";
    if (currentSel) return;

    const down = pointerDownInfoRef.current;
    pointerDownInfoRef.current = null;
    if (down) {
      if (down.hadSelection) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const heldMs = Date.now() - down.ts;
      if (moved > 8 || heldMs > 380) return;
    }

    onSpeakLine(key, text, langCode);
  };

  const scrollToLatest = (behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current;
    if (!el) return;
    programmaticScrollUntilRef.current = Date.now() + (behavior === "smooth" ? 550 : 180);
    requestAnimationFrame(() => {
      const container = scrollRef.current;
      if (!container) return;
      container.scrollTo({ top: container.scrollHeight, behavior });
    });
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const currentTop = el.scrollTop;
    const dist = el.scrollHeight - currentTop - el.clientHeight;
    const nearBottom = dist < 140;

    if (nearBottom) {
      userScrolledUpRef.current = false;
      setShowJumpToLive(false);
    } else if (
      Date.now() > programmaticScrollUntilRef.current &&
      currentTop < lastScrollTopRef.current - 12 &&
      dist > 220
    ) {
      userScrolledUpRef.current = true;
      setShowJumpToLive(true);
    }
    lastScrollTopRef.current = currentTop;
  };

  // Always auto-scroll cleanly when new consecutive boxes appear or streaming text grows
  useEffect(() => {
    if (live.utterances.length === 0) {
      prevUtteranceCountRef.current = 0;
      userScrolledUpRef.current = false;
      setShowJumpToLive(false);
      return;
    }

    const isNewBox = live.utterances.length > prevUtteranceCountRef.current;
    prevUtteranceCountRef.current = live.utterances.length;

    if (isNewBox) {
      userScrolledUpRef.current = false;
      setShowJumpToLive(false);
      scrollToLatest("smooth");
    } else if (!userScrolledUpRef.current) {
      scrollToLatest("auto");
    }
  }, [live.utterances]);

  useEffect(() => {
    if (live.status === "listening" && live.utterances.length > 0) {
      userScrolledUpRef.current = false;
      setShowJumpToLive(false);
      scrollToLatest("smooth");
    }
  }, [live.status, live.utterances.length]);

  const jumpToBottom = () => {
    userScrolledUpRef.current = false;
    setShowJumpToLive(false);
    scrollToLatest("smooth");
  };

  const handleCopyTranscript = async () => {
    const done = live.utterances.filter((u) => u.status === "done" || u.targetText);
    if (done.length === 0) return;
    const lines = done.map((u) => {
      const t = formatTimeHHMM(u.createdAt);
      return `[${t}] ${u.sourceText}\n${u.targetText}`;
    });
    try {
      await navigator.clipboard.writeText(lines.join("\n\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const activeDirCaption =
    directPair === "en_zh"
      ? directionMode === "bo_to_en" || directionMode === "bo_to_partner"
        ? "English → 中文"
        : directionMode === "en_to_bo" || directionMode === "partner_to_bo"
        ? "中文 → English"
        : "Auto · English ↔ 中文"
      : directPair === "en_ne"
      ? directionMode === "bo_to_en" || directionMode === "bo_to_partner"
        ? "English → नेपाली"
        : directionMode === "en_to_bo" || directionMode === "partner_to_bo"
        ? "नेपाली → English"
        : "Auto · English ↔ नेपाली"
      : directPair === "ne_zh"
      ? directionMode === "bo_to_en" || directionMode === "bo_to_partner"
        ? "नेपाली → 中文 (NE → ZH)"
        : directionMode === "en_to_bo" || directionMode === "partner_to_bo"
        ? "中文 → नेपाली (ZH → NE)"
        : "Auto · नेपाली ↔ 中文 (NE ↔ ZH)"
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
  const doneCount = live.utterances.filter((u) => u.status === "done").length;
  const copy = LIVE_COPY_BY_LANG[activePartnerCfg.id] || LIVE_COPY_BY_LANG.en!;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Notices & Errors */}
      {(live.statusNotice || live.errorBanner) && (
        <div className="shrink-0 px-3 sm:px-6 pt-2 space-y-1.5">
          {live.statusNotice && (
            <div className="max-w-4xl mx-auto px-4 py-2 rounded-2xl bg-brand-light border border-brand/30 text-ink text-xs font-medium flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <BilingualNoticeText text={live.statusNotice} />
              </div>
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
              <div className="flex items-start gap-2 min-w-0 flex-1">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <BilingualNoticeText text={live.errorBanner} />
                </div>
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
                {directPair === "en_zh" ? (
                  <>
                    <div
                      lang="zh"
                      className="text-3xl sm:text-4xl font-semibold text-ink leading-snug mb-1.5"
                    >
                      实时字幕
                    </div>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-ink mb-2.5">
                      Live Captions
                    </div>
                    <p
                      lang="zh"
                      className="text-sm sm:text-base text-ink-light mb-2 max-w-md leading-relaxed"
                    >
                      点击一次“开始监听”即可自然对话 — 屏幕实时显示纯粹的中英语音转写与翻译（不接受 AI 语音指令）。点击任意文字框即可播放对应语音。
                    </p>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      Tap Start once and speak naturally — pure live bilingual speech transcription &amp; translation on screen (no AI voice commands). Tap any text box to hear it spoken aloud.
                    </p>
                  </>
                ) : directPair === "en_ne" ? (
                  <>
                    <div
                      lang="ne"
                      className="text-3xl sm:text-4xl font-semibold text-ink leading-snug mb-1.5"
                    >
                      प्रत्यक्ष क्याप्सन
                    </div>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-ink mb-2.5">
                      Live Captions
                    </div>
                    <p
                      lang="ne"
                      className="text-sm sm:text-base text-ink-light mb-2 max-w-md leading-relaxed"
                    >
                      एक पटक &apos;सुन्न सुरु&apos; थिचेर स्वाभाविक रूपमा कुराकानी गर्नुहोस् — स्क्रिनमा प्रत्यक्ष नेपाली र अंग्रेजी बोलीको शुद्ध रूपान्तरण र अनुवाद देखिन्छ (AI आवाज निर्देशन बिना)। कुनै पनि लेखिएको बाकसमा थिचेर त्यसको आवाज सुन्न सक्नुहुन्छ।
                    </p>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      Tap Start once and speak naturally — pure live Nepali &amp; English speech transcription &amp; translation on screen (no AI voice commands). Tap any text box to hear it spoken aloud.
                    </p>
                  </>
                ) : directPair === "ne_zh" ? (
                  <>
                    <div
                      lang="ne"
                      className="text-2xl sm:text-4xl font-semibold text-ink leading-snug mb-1"
                    >
                      प्रत्यक्ष क्याप्सन
                    </div>
                    <div
                      lang="zh"
                      className="text-xl sm:text-2xl font-semibold text-ink leading-snug mb-0.5"
                    >
                      实时字幕
                    </div>
                    <div className="font-serif text-xs sm:text-sm font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
                      Live Captions
                    </div>
                    <p
                      lang="ne"
                      className="text-sm sm:text-base text-ink-light mb-1.5 max-w-md leading-relaxed"
                    >
                      एक पटक &apos;सुन्न सुरु&apos; थिचेर स्वाभाविक रूपमा कुराकानी गर्नुहोस् — स्क्रिनमा प्रत्यक्ष नेपाली र चिनियाँ बोलीको शुद्ध रूपान्तरण र अनुवाद देखिन्छ। कुनै पनि लेखिएको बाकसमा थिचेर आवाज सुन्न सक्नुहुन्छ।
                    </p>
                    <p
                      lang="zh"
                      className="text-sm sm:text-base text-ink-light mb-1.5 max-w-md leading-relaxed"
                    >
                      点击一次“开始监听”即可自然对话 — 屏幕实时显示纯粹的尼泊尔语与中文语音转写与翻译。点击任意文字框即可播放对应语音。
                    </p>
                    <p className="text-[11px] sm:text-xs text-ink-muted max-w-md leading-relaxed">
                      Tap Start once and speak naturally — pure live Nepali &amp; Chinese transcription and translation on screen (no AI voice commands). Tap any text box to hear it spoken aloud.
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
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-ink mb-2.5">
                      {copy.title}
                    </div>
                    <p
                      lang="bo"
                      className="font-tibetan text-base sm:text-lg text-ink-light leading-[1.9] max-w-md mb-2"
                    >
                      ཉན་འགོ་ཚུགས་ཐེངས་གཅིག་མནན་ནས་རང་བཞིན་གྱིས་སྐད་ཆ་ཤོད་དང་། སྐད་ཆ་ཇི་བཞིན་ཡི་གེར་ཕབ་སྟེ་ཐད་ཀར་སྐད་སྒྱུར་བྱེད་ཀྱི་ཡོད། ཡི་གེའི་སྒྲོམ་གང་རུང་ལ་མནན་ན་དེའི་སྒྲ་ཐོས་ཐུབ།
                    </p>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      {copy.subtitle} {copy.tapHint}
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div ref={captionsListRef} className="live-captions-list space-y-3 pb-4">
                {live.utterances.map((u) => {
                  const isSourceTib =
                    /[\u0F00-\u0FFF]/.test(u.sourceText) ||
                    (u.sourceLang === "bo" && !u.sourceText);
                  const isTargetTib =
                    /[\u0F00-\u0FFF]/.test(u.targetText) ||
                    (u.targetLang === "bo" && !u.targetText);
                  const isStreaming = u.status === "streaming";
                  const isError = u.status === "error";

                  const srcLangForPlay = resolveLiveLineLang(
                    u.sourceText,
                    u.sourceLang,
                    directPair,
                    activePartnerCfg.id
                  );

                  const tgtLangForPlay = resolveLiveLineLang(
                    u.targetText,
                    u.targetLang,
                    directPair,
                    activePartnerCfg.id
                  );

                  const srcKey = `${u.id}_src`;
                  const tgtKey = `${u.id}_tgt`;
                  const srcPlayTag = `${srcKey}:${srcLangForPlay}:norm`;
                  const tgtPlayTag = `${tgtKey}:${tgtLangForPlay}:norm`;
                  const isPlayingSrc = playingKey === srcPlayTag;
                  const isLoadingSrc = loadingAudioKey === srcPlayTag;
                  const isPlayingTgt = playingKey === tgtPlayTag;
                  const isLoadingTgt = loadingAudioKey === tgtPlayTag;

                  const isWarmLang = (lang: string): boolean => {
                    if (directPair === "en_zh" || directPair === "en_ne") return lang === "en";
                    if (directPair === "ne_zh") return lang === "ne";
                    return lang === "bo";
                  };
                  const isSrcWarm = isWarmLang(srcLangForPlay);
                  const isTgtWarm =
                    tgtLangForPlay && tgtLangForPlay !== srcLangForPlay
                      ? isWarmLang(tgtLangForPlay)
                      : !isSrcWarm;

                  const srcDisabled = isStreaming || !u.sourceText || isLoadingSrc;
                  const tgtDisabled = isStreaming || !u.targetText || isLoadingTgt;

                  return (
                    <article
                      key={u.seq}
                      className={`rounded-[20px] border p-2 sm:p-2.5 space-y-1.5 transition-colors ${
                        isStreaming
                          ? "bg-surface/85 border-brand/75 shadow-sm"
                          : isError
                          ? "bg-rose-50/40 border-rose-200"
                          : "bg-surface/75 border-border-strong/65 shadow-2xs"
                      }`}
                    >
                      {/* Box 1: Spoken Language Fragment (select/copy natively OR tap to play/stop) */}
                      <div
                        role="button"
                        tabIndex={srcDisabled ? -1 : 0}
                        aria-disabled={srcDisabled}
                        onPointerDown={handleBoxPointerDown}
                        onTouchStart={(e) => activateSelectTarget(e.currentTarget)}
                        onContextMenu={(e) => activateSelectTarget(e.currentTarget)}
                        onClick={(e) =>
                          handleBoxTapSpeak(e, srcDisabled, srcKey, u.sourceText, srcLangForPlay)
                        }
                        onKeyDown={(e) => {
                          if ((e.key === "Enter" || e.key === " ") && !srcDisabled) {
                            e.preventDefault();
                            onSpeakLine(srcKey, u.sourceText, srcLangForPlay);
                          }
                        }}
                        title={
                          isPlayingSrc
                            ? "Stop audio"
                            : isSourceTib
                            ? "Tap to play Tibetan · drag/hold to copy"
                            : "Tap to play original speech · drag/hold to copy"
                        }
                        aria-label={
                          isPlayingSrc
                            ? "Stop audio"
                            : isSourceTib
                            ? "Tap to play Tibetan"
                            : "Tap to play original speech"
                        }
                        style={{
                          WebkitUserSelect: "text",
                          userSelect: "text",
                          WebkitTouchCallout: "default",
                        }}
                        className={`live-caption-selectable w-full text-left rounded-[13px] px-4 py-2.5 sm:px-5 sm:py-3 border shadow-2xs select-text selection:bg-ink-light selection:text-white transition-colors ${
                          srcDisabled ? "cursor-text" : "cursor-pointer"
                        } ${
                          isPlayingSrc || isLoadingSrc
                            ? isSrcWarm
                              ? "bg-brand-light border-brand ring-2 ring-brand/45"
                              : "bg-[#E4EFFA] border-ink/50 ring-2 ring-ink/20"
                            : isStreaming && !u.targetText
                            ? isSrcWarm
                              ? "bg-brand-light/70 border-brand/70"
                              : "bg-[#F2F7FC] border-border-strong"
                            : isError
                            ? "bg-rose-50/40 border-rose-200"
                            : isSrcWarm
                            ? "bg-brand-light/65 border-brand/35 hover:border-brand"
                            : "bg-[#F2F7FC] border-border-subtle hover:border-border-strong"
                        }`}
                      >
                        {isSourceTib ? (
                          <div
                            lang="bo"
                            data-caption-text="true"
                            className="font-tibetan text-[22px] sm:text-[25px] leading-[1.9] text-ink/85 break-words selection:bg-ink-light selection:text-white"
                          >
                            {u.sourceText || (isStreaming ? "…" : "")}
                            {isStreaming && !u.targetText && (
                              <span className="inline-block w-1.5 h-5 bg-brand ml-1 align-middle animate-pulse rounded-xs" />
                            )}
                            {isLoadingSrc && (
                              <Loader2
                                size={13}
                                className="inline-block animate-spin text-brand-dark ml-2 align-middle"
                              />
                            )}
                          </div>
                        ) : (
                          <div
                            data-caption-text="true"
                            className="text-[15px] sm:text-lg text-ink/85 leading-snug break-words selection:bg-ink-light selection:text-white"
                          >
                            {u.sourceText || (isStreaming ? "…" : "")}
                            {isStreaming && !u.targetText && (
                              <span className="inline-block w-1.5 h-4 bg-brand ml-1 align-middle animate-pulse rounded-xs" />
                            )}
                            {isLoadingSrc && (
                              <Loader2
                                size={13}
                                className="inline-block animate-spin text-brand-dark ml-2 align-middle"
                              />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Box 2: Translated Language Fragment (separate pill, select/copy natively OR tap to play/stop) */}
                      {(Boolean(u.targetText) || (isStreaming && Boolean(u.sourceText))) && (
                        <div
                          role="button"
                          tabIndex={tgtDisabled ? -1 : 0}
                          aria-disabled={tgtDisabled}
                          onPointerDown={handleBoxPointerDown}
                          onTouchStart={(e) => activateSelectTarget(e.currentTarget)}
                          onContextMenu={(e) => activateSelectTarget(e.currentTarget)}
                          onClick={(e) =>
                            handleBoxTapSpeak(e, tgtDisabled, tgtKey, u.targetText, tgtLangForPlay)
                          }
                          onKeyDown={(e) => {
                            if ((e.key === "Enter" || e.key === " ") && !tgtDisabled) {
                              e.preventDefault();
                              onSpeakLine(tgtKey, u.targetText, tgtLangForPlay);
                            }
                          }}
                          title={
                            isPlayingTgt
                              ? "Stop audio"
                              : isTargetTib
                              ? "Tap to play Tibetan · drag/hold to copy"
                              : "Tap to play translation · drag/hold to copy"
                          }
                          aria-label={
                            isPlayingTgt
                              ? "Stop audio"
                              : isTargetTib
                              ? "Tap to play Tibetan"
                              : "Tap to play translation"
                          }
                          style={{
                            WebkitUserSelect: "text",
                            userSelect: "text",
                            WebkitTouchCallout: "default",
                          }}
                          className={`live-caption-selectable w-full text-left rounded-[13px] px-4 py-3 sm:px-5 sm:py-3.5 border shadow-sm select-text selection:bg-ink-light selection:text-white transition-colors ${
                            tgtDisabled ? "cursor-text" : "cursor-pointer"
                          } ${
                            isPlayingTgt || isLoadingTgt
                              ? isTgtWarm
                                ? "bg-brand-light border-brand ring-2 ring-brand/45"
                                : "bg-[#E4EFFA] border-ink/50 ring-2 ring-ink/20"
                              : isStreaming && Boolean(u.targetText)
                              ? isTgtWarm
                                ? "bg-brand-light/70 border-brand/70"
                                : "bg-[#F2F7FC] border-border-strong"
                              : isError
                              ? "bg-rose-50/40 border-rose-200"
                              : isTgtWarm
                              ? "bg-brand-light/65 border-brand/35 hover:border-brand"
                              : "bg-[#F2F7FC] border-border-subtle hover:border-border-strong"
                          }`}
                        >
                          {isTargetTib ? (
                            <div
                              lang="bo"
                              data-caption-text="true"
                              className="font-tibetan text-[25px] sm:text-[30px] leading-[1.9] text-ink break-words selection:bg-ink-light selection:text-white"
                            >
                              {u.targetText || (isStreaming ? "…" : "")}
                              {isStreaming && Boolean(u.targetText) && (
                                <span className="inline-block w-1.5 h-5 bg-brand ml-1 align-middle animate-pulse rounded-xs" />
                              )}
                              {isLoadingTgt && (
                                <Loader2
                                  size={13}
                                  className="inline-block animate-spin text-brand-dark ml-2 align-middle"
                                />
                              )}
                            </div>
                          ) : (
                            <div
                              data-caption-text="true"
                              className="text-lg sm:text-xl font-semibold text-ink leading-snug break-words selection:bg-ink-light selection:text-white"
                            >
                              {u.targetText || (isStreaming ? "…" : "")}
                              {isStreaming && Boolean(u.targetText) && (
                                <span className="inline-block w-1.5 h-5 bg-brand ml-1 align-middle animate-pulse rounded-xs" />
                              )}
                              {isLoadingTgt && (
                                <Loader2
                                  size={13}
                                  className="inline-block animate-spin text-brand-dark ml-2 align-middle"
                                />
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {isError && u.errorMsg && (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 font-semibold text-rose-700">
                          <BilingualNoticeText text={u.errorMsg} />
                        </div>
                      )}
                    </article>
                  );
                })}
                <div ref={bottomEndRef} aria-hidden="true" className="h-px" />
              </div>
            )}
          </div>
        </div>

        {/* Floating Jump-to-Live Pill */}
        {showJumpToLive && (
          <button
            type="button"
            onClick={jumpToBottom}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-ink text-white text-xs font-bold shadow-lg hover:bg-ink-light transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowDown size={14} className="shrink-0" />
            {directPair === "en_zh" ? (
              <span>实时字幕 · Live captions</span>
            ) : directPair === "en_ne" ? (
              <span>प्रत्यक्ष क्याप्सन · Live captions</span>
            ) : directPair === "ne_zh" ? (
              <span>
                प्रत्यक्ष क्याप्सन · 实时字幕 <span className="opacity-75 font-semibold">· Live</span>
              </span>
            ) : (
              <>
                <span lang="bo" className="font-tibetan text-sm leading-[1.5] font-normal">
                  ཐད་ཀའི་ཡི་གེ
                </span>
                <span>· Live captions</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Bottom Hands-Free Control Dock */}
      <footer className="shrink-0 select-none px-3 sm:px-6 pt-2 pb-3 md:pb-2.5 bg-paper border-t border-border-subtle/70">
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Status & Utility Row (idle saved-count & Copy/Clear are desktop-only) */}
          {(live.status !== "idle" || live.utterances.length > 0) && (
            <div
              className={
                live.status === "idle"
                  ? "hidden md:flex flex-wrap items-center justify-between gap-2 min-h-[36px]"
                  : "flex flex-wrap items-center justify-between gap-2 min-h-[36px]"
              }
            >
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
                      {directPair === "en_zh" ? (
                        `正在听 · Listening · ${formatTimer(live.elapsedSeconds)}`
                      ) : directPair === "en_ne" ? (
                        `सुन्दैछु · Listening · ${formatTimer(live.elapsedSeconds)}`
                      ) : directPair === "ne_zh" ? (
                        <>
                          <span>सुन्दैछु · 正在听</span>
                          <span className="text-ink-muted font-semibold text-[11px] ml-1">
                            · Listening · {formatTimer(live.elapsedSeconds)}
                          </span>
                        </>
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
                      {directPair === "en_zh" ? (
                        `已暂停 · Paused · ${formatTimer(live.elapsedSeconds)}`
                      ) : directPair === "en_ne" ? (
                        `रोकिएको · Paused · ${formatTimer(live.elapsedSeconds)}`
                      ) : directPair === "ne_zh" ? (
                        <>
                          <span>रोकिएको · 已暂停</span>
                          <span className="text-ink-muted font-semibold text-[11px] ml-1">
                            · Paused · {formatTimer(live.elapsedSeconds)}
                          </span>
                        </>
                      ) : (
                        <>
                          <span lang="bo" className="font-tibetan text-sm leading-[1.6] font-normal mr-1">
                            མཚམས་བཞག
                          </span>
                          <span>· {copy.paused} · {formatTimer(live.elapsedSeconds)}</span>
                        </>
                      )}
                    </span>
                  </>
                )}
                {live.status === "idle" && live.utterances.length > 0 && (
                  <span className="hidden md:inline-flex text-xs font-semibold text-ink-muted flex-wrap items-center gap-x-1.5">
                    {directPair === "en_zh" ? (
                      <span>已保存 {doneCount} 条记录 · {doneCount} lines saved</span>
                    ) : directPair === "en_ne" ? (
                      <span>{doneCount} हरफ सुरक्षित · {doneCount} lines saved</span>
                    ) : directPair === "ne_zh" ? (
                      <span>
                        {doneCount} सुरक्षित · 已保存 {doneCount} 条{" "}
                        <span className="text-[11px] opacity-80">({doneCount} saved)</span>
                      </span>
                    ) : (
                      <>
                        <span lang="bo" className="font-tibetan text-sm leading-[1.6] font-normal text-ink">
                          ཚིག་ཕྲེང་ {doneCount} ཉར་ཚགས་བྱས་ཟིན།
                        </span>
                        <span>· {doneCount} lines saved</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {live.utterances.length > 0 && (
                <div className="hidden md:flex items-center gap-1.5 shrink-0">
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
                {directPair === "en_zh" ? (
                  <span className="truncate text-sm sm:text-base">暂停 · Pause</span>
                ) : directPair === "en_ne" ? (
                  <span className="truncate text-sm sm:text-base">रोक्नुहोस् · Pause</span>
                ) : directPair === "ne_zh" ? (
                  <span className="flex flex-col items-start leading-tight min-w-0">
                    <span className="text-sm sm:text-[15px] font-bold truncate">रोक्नुहोस् · 暂停</span>
                    <span className="text-[10px] font-semibold text-white/75">Pause</span>
                  </span>
                ) : (
                  <span className="truncate flex items-center gap-1.5">
                    <span lang="bo" className="font-tibetan text-[18px] leading-[1.4] font-normal">
                      མཚམས་འཇོག
                    </span>
                    <span className="text-white/45">·</span>
                    <span className="text-sm sm:text-base">{copy.pause}</span>
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={live.stopListening}
                className="px-3.5 sm:px-4 min-h-[54px] rounded-full bg-surface border border-border-strong text-rose-700 hover:bg-rose-50 font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Square size={12} fill="currentColor" className="shrink-0" />
                {directPair === "en_zh" ? (
                  <span>停止 · Stop</span>
                ) : directPair === "en_ne" ? (
                  <span>बन्द · Stop</span>
                ) : directPair === "ne_zh" ? (
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-[11px] font-bold">बन्द · 停止</span>
                    <span className="text-[9px] font-semibold opacity-75">Stop</span>
                  </span>
                ) : (
                  <span>{copy.stop}</span>
                )}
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
                {directPair === "en_zh" ? (
                  <span className="truncate text-sm sm:text-base">继续 · Resume</span>
                ) : directPair === "en_ne" ? (
                  <span className="truncate text-sm sm:text-base">पुनः सुरु · Resume</span>
                ) : directPair === "ne_zh" ? (
                  <span className="flex flex-col items-start leading-tight min-w-0">
                    <span className="text-sm sm:text-[15px] font-bold truncate">पुनः सुरु · 继续</span>
                    <span className="text-[10px] font-semibold text-ink/75">Resume</span>
                  </span>
                ) : (
                  <span className="truncate flex items-center gap-1.5">
                    <span lang="bo" className="font-tibetan text-[18px] leading-[1.4] font-normal">
                      མུ་མཐུད།
                    </span>
                    <span className="text-ink/45">·</span>
                    <span className="text-sm sm:text-base">{copy.resume}</span>
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={live.stopListening}
                className="px-3.5 sm:px-4 min-h-[54px] rounded-full bg-surface border border-border-subtle text-ink-muted hover:text-ink font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Square size={12} fill="currentColor" className="shrink-0" />
                {directPair === "en_zh" ? (
                  <span>停止 · Stop</span>
                ) : directPair === "en_ne" ? (
                  <span>बन्द · Stop</span>
                ) : directPair === "ne_zh" ? (
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-[11px] font-bold">बन्द · 停止</span>
                    <span className="text-[9px] font-semibold opacity-75">Stop</span>
                  </span>
                ) : (
                  <span>{copy.stop}</span>
                )}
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
                  {directPair === "en_zh" ? (
                    <span className="text-sm sm:text-base font-bold truncate">
                      {isStarting ? "正在启动… · Starting mic…" : "开始实时字幕 · Start Live Captions"}
                    </span>
                  ) : directPair === "en_ne" ? (
                    <span className="text-sm sm:text-base font-bold truncate">
                      {isStarting ? "सुरु हुँदैछ… · Starting mic…" : "सुन्न सुरु · Start Live Captions"}
                    </span>
                  ) : directPair === "ne_zh" ? (
                    <span className="text-sm sm:text-base font-bold truncate">
                      {isStarting ? "सुरु हुँदैछ… · 正在启动…" : "सुन्न सुरु · 开始实时字幕"}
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
                        {isStarting ? copy.starting : copy.start}
                      </span>
                    </>
                  )}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-ink/75 truncate max-w-full">
                  {directPair === "ne_zh"
                    ? isStarting
                      ? `Starting mic… · ${activeDirCaption}`
                      : `Start Live Captions · ${activeDirCaption}`
                    : activeDirCaption}
                </span>
              </span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

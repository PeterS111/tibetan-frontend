// app/dashboard/ai-tutor/page.tsx
"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  ReactNode,
  Suspense,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth, useUser } from "@clerk/clerk-react";
import {
  Mic,
  Square,
  Send,
  Play,
  Volume2,
  Loader2,
  Settings,
  X,
  AlertCircle,
  CheckCircle2,
  Check,
  Bookmark,
  BookmarkCheck,
  MessageCircle,
  ArrowLeft,
  ArrowLeftRight,
  ScrollText,
  HelpCircle,
  GraduationCap,
  Mountain,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Turtle,
  FileText,
  Award,
  History,
  Plus,
  Pencil,
  Trash2,
  Clock,
  Keyboard,
  VolumeX,
  Radio,
} from "lucide-react";
import { useDevBypass } from "@/hooks/useDevBypass";
import { usePlatform } from "@/hooks/usePlatform";
import {
  useLiveTranscriber,
  isDirectPairId,
  type DirectPairId,
} from "@/hooks/useLiveTranscriber";
import LiveTranscriberPanel from "@/app/components/ai-tutor/LiveTranscriberPanel";
import {
  applyAudioPlaybackRate,
  bindPlaybackRateGuards,
} from "@/app/lib/audioPlayback";

// ============================================================================
// TYPES & V5 SPEC CONFIGURATION
// ============================================================================
type LevelId = "beginner1" | "beginner2" | "pre_intermediate" | "intermediate";
type ModeId = "translate" | "tutor";
type TutorSubtab = "chat" | "scenes" | "read" | "ask";
type DialectId = "lhasa_colloquial" | "lhasa_honorific" | "amdo" | "kham";
type SpeedId = "slow" | "normal" | "natural";
type InputKind = "tibetan" | "phonetic" | "english";
type PartnerLang = "en" | "zh" | "ne" | "fr" | "es" | "pl" | "de" | "ru";
type PartnerLangPref = PartnerLang | "auto" | DirectPairId;
type ChineseScript = "simplified" | "traditional";
type TranslateRecordDir = "auto" | "bo_to_partner" | "partner_to_bo" | "bo_to_en" | "en_to_bo";
type TranslateDir = string;

const DIRECT_PAIRS_META: Record<
  DirectPairId,
  {
    id: DirectPairId;
    langA: PartnerLang;
    langB: PartnerLang;
    leftPillNative: string;
    leftPillSub?: string;
    optionLabel: string;
  }
> = {
  en_zh: {
    id: "en_zh",
    langA: "en",
    langB: "zh",
    leftPillNative: "English",
    optionLabel: "⚡ English – 中文 Chinese",
  },
  en_ne: {
    id: "en_ne",
    langA: "en",
    langB: "ne",
    leftPillNative: "English",
    optionLabel: "⚡ English – नेपाली Nepali",
  },
  ne_zh: {
    id: "ne_zh",
    langA: "ne",
    langB: "zh",
    leftPillNative: "नेपाली",
    leftPillSub: "NE",
    optionLabel: "⚡ नेपाली Nepali – 中文 Chinese",
  },
};

const PARTNER_LANG_ORDER: PartnerLang[] = ["en", "zh", "ne", "fr", "es", "pl", "de", "ru"];

interface PartnerLangConfig {
  id: PartnerLang;
  name: string;
  native: string;
  tibetan: string;
  speakLabel: string;
  listeningLabel: string;
  translatingLabel: string;
  placeholder: string;
  playLabel: string;
  heroTitle: string;
  voiceTitle: string;
  heroSubtitle: string;
  heroTibetan: string;
  starterCards: StarterCard[];
}

const PARTNER_LANGS: Record<PartnerLang, PartnerLangConfig> = {
  en: {
    id: "en",
    name: "English",
    native: "English",
    tibetan: "དབྱིན་སྐད།",
    speakLabel: "Speak",
    listeningLabel: "Listening",
    translatingLabel: "Translating...",
    placeholder: "བོད་ཡིག་གམ་དབྱིན་ཡིག་འབྲི... · Type Tibetan or English…",
    playLabel: "English",
    heroTitle: "AI Translator · Tibetan ↔ English",
    voiceTitle: "Voice + AI Translator",
    heroTibetan: "བོད་སྐད་དམ་དབྱིན་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "Speak Tibetan or English — intelligent AI translates, follows vocal commands (e.g. 'say politely'), or answers questions.",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "Hello! How are you?" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "Thank you for the delicious meal today." },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "How much does this cost?" },
    ],
  },
  zh: {
    id: "zh",
    name: "Chinese",
    native: "中文",
    tibetan: "རྒྱ་སྐད།",
    speakLabel: "请说话",
    listeningLabel: "正在听",
    translatingLabel: "翻译中...",
    placeholder: "བོད་ཡིག་གམ་རྒྱ་ཡིག་འབྲི... · 输入藏语或中文…",
    playLabel: "中文",
    heroTitle: "AI Translator · 藏语 ↔ 中文",
    voiceTitle: "智能语音翻译",
    heroTibetan: "བོད་སྐད་དམ་རྒྱ་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "请说藏语或中文 — 智能 AI 自动翻译、执行语音指令（如“说客气一点”）或回答问题。",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "扎西德勒！您身体好吗？" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "谢谢今天的美味饭菜。" },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "这个多少钱？" },
    ],
  },
  ne: {
    id: "ne",
    name: "Nepali",
    native: "नेपाली",
    tibetan: "བལ་སྐད།",
    speakLabel: "बोल्नुहोस्",
    listeningLabel: "सुन्दैछु",
    translatingLabel: "अनुवाद हुँदैछ...",
    placeholder: "བོད་ཡིག་གམ་བལ་ཡིག་འབྲི... · तिब्बती वा नेपाली लेख्नुहोस्…",
    playLabel: "नेपाली",
    heroTitle: "AI Translator · तिब्बती ↔ नेपाली",
    voiceTitle: "आवाज + AI अनुवादक",
    heroTibetan: "བོད་སྐད་དམ་བལ་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "तिब्बती वा नेपाली बोल्नुहोस् — स्मार्ट AI ले अनुवाद गर्छ, आवाजको निर्देशन मान्छ र प्रश्नहरूको जवाफ दिन्छ।",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "नमस्ते! तपाईंलाई कस्तो छ?" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "आजको मीठो खानाको लागि धन्यवाद।" },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "यसको मूल्य कति हो?" },
    ],
  },
  fr: {
    id: "fr",
    name: "French",
    native: "Français",
    tibetan: "ཧྥ་སྐད།",
    speakLabel: "Parler",
    listeningLabel: "Écoute",
    translatingLabel: "Traduction...",
    placeholder: "བོད་ཡིག་གམ་ཧྥ་ཡིག་འབྲི... · Tibétain ou français…",
    playLabel: "Français",
    heroTitle: "AI Translator · Tibétain ↔ Français",
    voiceTitle: "Traducteur Voix + IA",
    heroTibetan: "བོད་སྐད་དམ་ཧྥ་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "Parlez tibétain ou français — l'IA traduit, suit vos consignes vocales (ex. « dis-le poliment ») ou répond à vos questions.",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "Bonjour ! Comment allez-vous ?" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "Merci beaucoup pour ce délicieux repas." },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "Combien cela coûte-t-il ?" },
    ],
  },
  es: {
    id: "es",
    name: "Spanish",
    native: "Español",
    tibetan: "སི་པན་སྐད།",
    speakLabel: "Hablar",
    listeningLabel: "Escuchando",
    translatingLabel: "Traduciendo...",
    placeholder: "བོད་ཡིག་གམ་སི་པན་ཡིག་འབྲི... · Tibetano o español…",
    playLabel: "Español",
    heroTitle: "AI Translator · Tibetano ↔ Español",
    voiceTitle: "Traductor Voz + IA",
    heroTibetan: "བོད་སྐད་དམ་སི་པན་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "Habla tibetano o español — la IA traduce, sigue instrucciones de voz (ej. «dilo con cortesía») o responde preguntas.",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "¡Hola! ¿Cómo estás?" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "Muchas gracias por la deliciosa comida." },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "¿Cuánto cuesta esto?" },
    ],
  },
  pl: {
    id: "pl",
    name: "Polish",
    native: "Polski",
    tibetan: "པོ་ལན་སྐད།",
    speakLabel: "Mów",
    listeningLabel: "Słucham",
    translatingLabel: "Tłumaczę...",
    placeholder: "བོད་ཡིག་གམ་པོ་ལན་ཡིག་འབྲི... · Tybetański lub polski…",
    playLabel: "Polski",
    heroTitle: "AI Translator · Tybetański ↔ Polski",
    voiceTitle: "Tłumacz Głos + AI",
    heroTibetan: "བོད་སྐད་དམ་པོ་ལན་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "Mów po tybetańsku lub po polsku — inteligentne AI tłumaczy, wykonuje polecenia głosowe (np. „powiedz uprzejmie”) i odpowiada na pytania.",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "Cześć! Jak się masz?" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "Dziękuję za pyszny posiłek dzisiaj." },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "Ile to kosztuje?" },
    ],
  },
  de: {
    id: "de",
    name: "German",
    native: "Deutsch",
    tibetan: "འཇར་མན་སྐད།",
    speakLabel: "Sprechen",
    listeningLabel: "Höre zu",
    translatingLabel: "Übersetze...",
    placeholder: "བོད་ཡིག་གམ་འཇར་མན་ཡིག་འབྲི... · Tibetisch oder Deutsch…",
    playLabel: "Deutsch",
    heroTitle: "AI Translator · Tibetisch ↔ Deutsch",
    voiceTitle: "Sprache + KI-Übersetzer",
    heroTibetan: "བོད་སྐད་དམ་འཇར་མན་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "Sprechen Sie Tibetisch oder Deutsch — die KI übersetzt, befolgt Sprachbefehle (z. B. „höflich sagen“) oder beantwortet Fragen.",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "Hallo! Wie geht es Ihnen?" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "Vielen Dank für das köstliche Essen heute." },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "Wie viel kostet das?" },
    ],
  },
  ru: {
    id: "ru",
    name: "Russian",
    native: "Русский",
    tibetan: "ཨུ་རུ་སུའི་སྐད།",
    speakLabel: "Говорите",
    listeningLabel: "Слушаю",
    translatingLabel: "Перевожу...",
    placeholder: "བོད་ཡིག་གམ་ཨུ་རུ་སུའི་ཡི་གེ་འབྲི... · Тибетский или русский…",
    playLabel: "Русский",
    heroTitle: "AI Translator · Тибетский ↔ Русский",
    voiceTitle: "Голосовой ИИ-переводчик",
    heroTibetan: "བོད་སྐད་དམ་ཨུ་རུ་སུའི་སྐད་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།",
    heroSubtitle: "Говорите по-тибетски или по-русски — умный ИИ переводит, выполняет голосовые команды (напр., «скажи вежливо») и отвечает на вопросы.",
    starterCards: [
      { tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།", phonetic: "Tashi delek! Khyerang ku-zuk de-po yin-pe?", english: "Здравствуйте! Как вы поживаете?" },
      { tibetan: "དེ་རིང་ཁ་ལག་ཞིམ་པོ་བྱུང་བར་ཐུགས་རྗེ་ཆེ།", phonetic: "De-ring kha-lak zhim-po jung-war thuk-je-che.", english: "Большое спасибо за вкусную еду сегодня." },
      { tibetan: "འདིའི་རིན་གོང་ག་ཚོད་རེད།", phonetic: "Di-i rin-gong ga-tshö re?", english: "Сколько это стоит?" },
    ],
  },
};

function isPartnerLang(val: string | undefined | null): val is PartnerLang {
  return Boolean(val && val in PARTNER_LANGS);
}

function isPartnerLangPref(val: string | undefined | null): val is PartnerLangPref {
  return val === "auto" || isDirectPairId(val) || isPartnerLang(val);
}

function parseTranslateDirection(raw: string | undefined | null): {
  pairMode: "tibetan" | "direct";
  directPair?: DirectPairId;
  langA: PartnerLang;
  langB: PartnerLang;
  primaryDirectLang: PartnerLang;
  partnerLang: PartnerLang;
  isPartnerPrimary: boolean;
  isChat: boolean;
} {
  const s = (raw || "").trim().toLowerCase();
  if (s === "en_to_zh" || s === "chat_en_zh") {
    return {
      pairMode: "direct",
      directPair: "en_zh",
      langA: "en",
      langB: "zh",
      primaryDirectLang: "zh",
      partnerLang: "zh",
      isPartnerPrimary: true,
      isChat: s.startsWith("chat_"),
    };
  }
  if (s === "zh_to_en" || s === "chat_zh_en") {
    return {
      pairMode: "direct",
      directPair: "en_zh",
      langA: "en",
      langB: "zh",
      primaryDirectLang: "en",
      partnerLang: "zh",
      isPartnerPrimary: false,
      isChat: s.startsWith("chat_"),
    };
  }
  if (s === "en_to_ne" || s === "chat_en_ne") {
    return {
      pairMode: "direct",
      directPair: "en_ne",
      langA: "en",
      langB: "ne",
      primaryDirectLang: "ne",
      partnerLang: "ne",
      isPartnerPrimary: true,
      isChat: s.startsWith("chat_"),
    };
  }
  if (s === "ne_to_en" || s === "chat_ne_en") {
    return {
      pairMode: "direct",
      directPair: "en_ne",
      langA: "en",
      langB: "ne",
      primaryDirectLang: "en",
      partnerLang: "ne",
      isPartnerPrimary: false,
      isChat: s.startsWith("chat_"),
    };
  }
  if (s === "ne_to_zh" || s === "chat_ne_zh") {
    return {
      pairMode: "direct",
      directPair: "ne_zh",
      langA: "ne",
      langB: "zh",
      primaryDirectLang: "zh",
      partnerLang: "zh",
      isPartnerPrimary: true,
      isChat: s.startsWith("chat_"),
    };
  }
  if (s === "zh_to_ne" || s === "chat_zh_ne") {
    return {
      pairMode: "direct",
      directPair: "ne_zh",
      langA: "ne",
      langB: "zh",
      primaryDirectLang: "ne",
      partnerLang: "ne",
      isPartnerPrimary: false,
      isChat: s.startsWith("chat_"),
    };
  }
  if (s === "chat_bo") {
    return {
      pairMode: "tibetan",
      langA: "en",
      langB: "zh",
      primaryDirectLang: "en",
      partnerLang: "en",
      isPartnerPrimary: false,
      isChat: true,
    };
  }
  if (s.startsWith("chat_")) {
    const lang = s.slice(5);
    const resolved = isPartnerLang(lang) ? lang : "en";
    return {
      pairMode: "tibetan",
      langA: resolved,
      langB: "zh",
      primaryDirectLang: resolved,
      partnerLang: resolved,
      isPartnerPrimary: true,
      isChat: true,
    };
  }
  if (s.startsWith("bo_to_")) {
    const lang = s.slice(6);
    const resolved = isPartnerLang(lang) ? lang : "en";
    return {
      pairMode: "tibetan",
      langA: resolved,
      langB: "zh",
      primaryDirectLang: resolved,
      partnerLang: resolved,
      isPartnerPrimary: true,
      isChat: false,
    };
  }
  if (s.endsWith("_to_bo")) {
    const lang = s.slice(0, -6);
    const resolved = isPartnerLang(lang) ? lang : "en";
    return {
      pairMode: "tibetan",
      langA: resolved,
      langB: "zh",
      primaryDirectLang: resolved,
      partnerLang: resolved,
      isPartnerPrimary: false,
      isChat: false,
    };
  }
  return {
    pairMode: "tibetan",
    langA: "en",
    langB: "zh",
    primaryDirectLang: "en",
    partnerLang: "en",
    isPartnerPrimary: true,
    isChat: false,
  };
}

function normalizeModeId(raw: string | undefined | null): ModeId {
  const s = (raw || "").trim().toLowerCase();
  return s === "translate" ? "translate" : "tutor";
}

interface GlossWord {
  tibetan: string;
  phonetic: string;
  meaning: string;
}

interface SavedWordItem {
  word_key: string;
  tibetan: string;
  pronunciation: string;
  english: string;
  module_id: number;
}

interface SpeechFeedback {
  status: "good" | "needs_work";
  message: string;
}

interface LessonSuggestion {
  title: string;
  course: string;
  url: string;
}

interface ReadingWordEval {
  target: string;
  status: "correct" | "needs_work" | "missed" | string;
  expected_phonetic: string;
  heard_as: string;
  tip: string;
}

interface ReadingEvaluation {
  overall_score: number;
  grade_label: string;
  what_was_heard: string;
  summary_feedback: string;
  word_evaluations: ReadingWordEval[];
  next_focus: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "context";
  msgMode?: ModeId;
  tibetan: string;
  phonetic?: string;
  english?: string;
  words?: GlossWord[];
  feedback?: SpeechFeedback | null;
  evaluation?: ReadingEvaluation | null;
  suggestedReplies?: string[];
  lessonSuggestion?: LessonSuggestion | null;
  isVoice?: boolean;
  inputKind?: InputKind | "speech" | TranslateDir | "explanation" | "tibetan";
  translateDirection?: TranslateDir;
  partnerLang?: PartnerLang;
  partnerPhonetic?: string;
  replyStyle?: "tibetan" | "explanation";
  needsTapToPlay?: boolean;
}

interface ConversationSummary {
  id: string;
  mode: ModeId | string;
  level: string;
  dialect: string;
  title: string;
  message_count: number;
  created_at: string;
  last_message_at: string;
}

interface VoiceOption {
  id: string;
  label: string;
  dialect: string;
}

interface EnglishVoiceOption {
  id: string;
  label: string;
  gender: string;
}

const DEFAULT_ENGLISH_VOICES: EnglishVoiceOption[] = [
  { id: "Charon", label: "Charon — Deep & Informative (Male)", gender: "male" },
  { id: "Puck", label: "Puck — Friendly & Upbeat (Male)", gender: "male" },
  { id: "Fenrir", label: "Fenrir — Strong & Expressive (Male)", gender: "male" },
  { id: "Kore", label: "Kore — Clear & Calm (Female)", gender: "female" },
  { id: "Aoede", label: "Aoede — Warm & Natural (Female)", gender: "female" },
  { id: "Zephyr", label: "Zephyr — Bright & Crisp (Female)", gender: "female" },
];

const DEFAULT_PARTNER_VOICES: Record<PartnerLang, EnglishVoiceOption[]> = {
  en: DEFAULT_ENGLISH_VOICES,
  zh: [
    { id: "zh-CN-YunxiNeural", label: "Yunxi — Lively & Clear (Male)", gender: "male" },
    { id: "zh-CN-YunjianNeural", label: "Yunjian — Warm & Dynamic (Male)", gender: "male" },
    { id: "zh-CN-YunyangNeural", label: "Yunyang — Calm & Formal (Male)", gender: "male" },
    { id: "zh-CN-XiaoxiaoNeural", label: "Xiaoxiao — Expressive & Natural (Female)", gender: "female" },
    { id: "zh-CN-XiaoyiNeural", label: "Xiaoyi — Bright & Friendly (Female)", gender: "female" },
  ],
  ne: [
    { id: "ne-NP-SagarNeural", label: "Sagar — Natural (Male)", gender: "male" },
    { id: "ne-NP-HemkalaNeural", label: "Hemkala — Natural (Female)", gender: "female" },
  ],
  fr: [
    { id: "fr-FR-HenriNeural", label: "Henri — Clear & Natural (Male)", gender: "male" },
    { id: "fr-FR-RemyMultilingualNeural", label: "Rémy — Smooth Multilingual (Male)", gender: "male" },
    { id: "fr-FR-DeniseNeural", label: "Denise — Warm & Clear (Female)", gender: "female" },
    { id: "fr-FR-EloiseNeural", label: "Éloïse — Bright (Female)", gender: "female" },
  ],
  es: [
    { id: "es-ES-AlvaroNeural", label: "Álvaro — Clear & Natural (Male)", gender: "male" },
    { id: "es-ES-ElviraNeural", label: "Elvira — Warm & Clear (Female)", gender: "female" },
  ],
  pl: [
    { id: "pl-PL-MarekNeural", label: "Marek — Clear & Natural (Male)", gender: "male" },
    { id: "pl-PL-ZofiaNeural", label: "Zofia — Warm & Clear (Female)", gender: "female" },
  ],
  de: [
    { id: "de-DE-ConradNeural", label: "Conrad — Clear & Natural (Male)", gender: "male" },
    { id: "de-DE-KillianNeural", label: "Killian — Warm & Steady (Male)", gender: "male" },
    { id: "de-DE-KatjaNeural", label: "Katja — Clear & Friendly (Female)", gender: "female" },
    { id: "de-DE-AmalaNeural", label: "Amala — Soft & Natural (Female)", gender: "female" },
  ],
  ru: [
    { id: "ru-RU-DmitryNeural", label: "Dmitry — Clear & Natural (Male)", gender: "male" },
    { id: "ru-RU-SvetlanaNeural", label: "Svetlana — Warm & Clear (Female)", gender: "female" },
  ],
};

type MessagesByMode = Record<ModeId, ChatMessage[]>;

interface AudioInputDevice {
  deviceId: string;
  label: string;
}

interface StarterCard {
  tibetan: string;
  phonetic: string;
  english: string;
}

interface LevelConfig {
  id: LevelId;
  badge: string;
  label: string;
  tierIndex: 0 | 1 | 2;
  defaultGloss: boolean;
  defaultPhonetics: boolean;
  defaultSpeed: SpeedId;
  recommendedModes: ModeId[];
  courseName: string;
}

const createEmptyThreads = (): MessagesByMode => ({
  translate: [],
  tutor: [],
});

const LEVELS: LevelConfig[] = [
  {
    id: "beginner1",
    badge: "B1",
    label: "Beginner 1",
    tierIndex: 0,
    defaultGloss: true,
    defaultPhonetics: true,
    defaultSpeed: "slow",
    recommendedModes: [],
    courseName: "Beginner 1 Course",
  },
  {
    id: "beginner2",
    badge: "B2",
    label: "Beginner 2",
    tierIndex: 0,
    defaultGloss: true,
    defaultPhonetics: true,
    defaultSpeed: "slow",
    recommendedModes: [],
    courseName: "Beginner 2 Course",
  },
  {
    id: "pre_intermediate",
    badge: "PI",
    label: "Pre-Intermediate",
    tierIndex: 1,
    defaultGloss: true,
    defaultPhonetics: false,
    defaultSpeed: "normal",
    recommendedModes: [],
    courseName: "Pre-Intermediate Course",
  },
  {
    id: "intermediate",
    badge: "I",
    label: "Intermediate",
    tierIndex: 2,
    defaultGloss: false,
    defaultPhonetics: false,
    defaultSpeed: "natural",
    recommendedModes: [],
    courseName: "Intermediate Course",
  },
];

const LEVEL_MAP: Record<LevelId, LevelConfig> = {
  beginner1: LEVELS[0],
  beginner2: LEVELS[1],
  pre_intermediate: LEVELS[2],
  intermediate: LEVELS[3],
};

interface ModeConfig {
  id: ModeId;
  label: string;
  tierDescriptions: [string, string, string];
  greetingTib: string;
  greetingPho: string;
  cardsLabel: string;
  hint: string;
}

const MODES: ModeConfig[] = [
  {
    id: "translate",
    label: "Translate",
    tierDescriptions: [
      "བོད་དབྱིན་སྐད་སྒྱུར་དང་རིག་ནུས་སྐད་ཆ། · Bilingual voice AI — translate, instruct, or chat",
      "བོད་དབྱིན་སྐད་སྒྱུར་དང་རིག་ནུས་སྐད་ཆ། · Bilingual voice AI — translate, instruct, or chat",
      "བོད་དབྱིན་སྐད་སྒྱུར་དང་རིག་ནུས་སྐད་ཆ། · Bilingual voice AI — translate, instruct, or chat",
    ],
    greetingTib: "སྐད་སྒྱུར།",
    greetingPho: "AI Translator · Bilingual Voice AI",
    cardsLabel: "Try translating",
    hint: "བོད་སྐད་དམ་དབྱིན་སྐད་ཤོད་དང་རང་འགུལ་གྱིས་སྒྱུར་ཡོང་། · Speak Tibetan or English — auto-detects language",
  },
  {
    id: "tutor",
    label: "Tutor",
    tierDescriptions: [
      "དགེ་རྒན་དང་སློབ་སྦྱོང་། · Speak or type — chat, role-play, read & ask Gen-la",
      "དགེ་རྒན་དང་སློབ་སྦྱོང་། · Mostly Tibetan chat, scenes, reading & Q&A",
      "དགེ་རྒན་དང་སློབ་སྦྱོང་། · Natural Tibetan chat, pecha reading & Dharma Q&A",
    ],
    greetingTib: "དགེ་རྒན།",
    greetingPho: "Chat, read, practice & ask Gen-la",
    cardsLabel: "Try with Gen-la",
    hint: "Speak or type Tibetan or English · Tap underlined words for meaning · Tap Repeat after me for pronunciation scoring",
  },
];

const MODE_MAP: Record<ModeId, ModeConfig> = {
  translate: MODES[0],
  tutor: MODES[1],
};

const DIALECT_OPTIONS: { id: DialectId; label: string }[] = [
  { id: "lhasa_colloquial", label: "Lhasa · Colloquial" },
  { id: "lhasa_honorific", label: "Lhasa · Honorific" },
  { id: "amdo", label: "Amdo" },
  { id: "kham", label: "Kham" },
];

const SPEED_OPTIONS: { id: SpeedId; label: string; rate: number }[] = [
  { id: "slow", label: "Slow pacing", rate: 1.0 },
  { id: "normal", label: "Normal", rate: 1.0 },
  { id: "natural", label: "Natural", rate: 1.0 },
];

const NORMAL_PLAYBACK_RATE = 1.0;
const SLOW_PLAYBACK_RATE = 0.8;

const INPUT_KIND_CYCLE: { id: InputKind; label: string; shortLabel: string; placeholder: string }[] = [
  { id: "tibetan", label: "ཀ Tibetan", shortLabel: "ཀ", placeholder: "Tap mic, or type Tibetan…" },
  { id: "phonetic", label: "Phonetic", shortLabel: "Ph", placeholder: "Tap mic, or type phonetics…" },
  { id: "english", label: "English", shortLabel: "En", placeholder: "Tap mic, or type English…" },
];

const CONVERSE_SCENE_CARDS: [StarterCard[], StarterCard[], StarterCard[]] = [
  [
    {
      tibetan: "ཚོང་ཁང་ནང་།",
      phonetic: "Tsong-khang nang",
      english: "At the shop: buy tea",
    },
    {
      tibetan: "ཇ་ཁང་ནང་།",
      phonetic: "Ja-khang nang",
      english: "At the teahouse: order food",
    },
    {
      tibetan: "གྲོགས་པོ་དང་ཐུག་པ།",
      phonetic: "Drok-po dang thuk-pa",
      english: "Meeting a friend",
    },
  ],
  [
    {
      tibetan: "ཁྱིམ་ལ་མགྲོན་པོ་ཕེབས་པ།",
      phonetic: "Khyim la drön-po pheb-pa",
      english: "Welcome a guest to your home",
    },
    {
      tibetan: "སྨན་ཁང་ནང་།",
      phonetic: "Men-khang nang",
      english: "At the clinic",
    },
    {
      tibetan: "ལམ་ཁ་འདྲི་བ།",
      phonetic: "Lam-kha dri-wa",
      english: "Asking directions in town",
    },
  ],
  [
    {
      tibetan: "དགོན་པར་ཕེབས་པ།",
      phonetic: "Gön-par pheb-pa",
      english: "Visiting a monastery (honorific)",
    },
    {
      tibetan: "ཚོང་ར་ནང་རིན་གོང་གཏམ་པ།",
      phonetic: "Tsong-ra nang rin-gong tam-pa",
      english: "Bargaining at the market",
    },
    {
      tibetan: "ཞུ་ཡིག་འབྲི་བ།",
      phonetic: "Zhu-yik dri-wa",
      english: "Making a formal request",
    },
  ],
];

const READ_DRILL_CARDS: [StarterCard[], StarterCard[], StarterCard[]] = [
  [
    {
      tibetan: "ཀ་ཁ་ག་ང་།",
      phonetic: "ka · kha · ga · nga",
      english: "First four letters",
    },
    {
      tibetan: "ཀ་བ། ཁ་བ།",
      phonetic: "ka-wa · kha-wa",
      english: "Unaspirated k vs. aspirated kh (pillar · snow)",
    },
    {
      tibetan: "གཅིག་གཉིས་གསུམ།",
      phonetic: "chik · nyi · sum",
      english: "Numbers 1 to 3",
    },
  ],
  [
    {
      tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།",
      phonetic: "Tashi delek. Khyerang ku-zuk de-po yin-pe?",
      english: "Full greetings",
    },
    {
      tibetan: "ང་ལོ་ཉི་ཤུ་ཡིན།",
      phonetic: "Nga lo nyi-shu yin.",
      english: "Introduce yourself",
    },
    {
      tibetan: "དེ་རིང་གཟའ་ག་རེ་རེད།",
      phonetic: "De-ring za ga-re re?",
      english: "Ask the day",
    },
  ],
  [
    {
      tibetan: "ཚིག་གྲུབ་ཀྱི་སྒྲ་གདངས།",
      phonetic: "Tsik-drup kyi dra-dang",
      english: "Tone drill: minimal pairs",
    },
    {
      tibetan: "ཁྱེད་རང་གིས་བོད་སྐད་ཡག་པོ་གསུང་གི་འདུག",
      phonetic: "Khyerang-gi Bö-ke yak-po sung-gi dug.",
      english: "Read a natural sentence aloud",
    },
    {
      tibetan: "སྒྲ་གདངས་དང་ཚིག་འགྲོས།",
      phonetic: "Dra-dang dang tsik-drö",
      english: "Rhythm and cadence",
    },
  ],
];

const TRANSLATE_STARTER_CARDS: StarterCard[] = [
  {
    tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། སང་ཉིན་ཐུག་ཡོང་།",
    phonetic: "Tashi delek. Sang-nyin thuk yong.",
    english: "Hello! See you tomorrow.",
  },
  {
    tibetan: "འདི་ཡི་རིན་གོང་ག་ཚོད་རེད།",
    phonetic: "Di yi rin-gong ga-tsö re?",
    english: "How much does this cost?",
  },
  {
    tibetan: "",
    phonetic: "EN → བོད་སྐད།",
    english: "Could you please speak a little slower?",
  },
];

const TUTOR_STARTER_CARDS: Record<TutorSubtab, [StarterCard[], StarterCard[], StarterCard[]]> = {
  chat: [
    [
      {
        tibetan: "བཀྲ་ཤིས་བདེ་ལེགས། ང་བོད་སྐད་སྦྱོང་གི་ཡོད།",
        phonetic: "Tashi delek! Nga Bö-ke jong-gi yö.",
        english: "Hello! I am learning Tibetan.",
      },
      {
        tibetan: "ཁྱེད་རང་སྐུ་གཟུགས་བདེ་པོ་ཡིན་པས།",
        phonetic: "Khyerang ku-zuk de-po yin-pe?",
        english: "How are you?",
      },
      {
        tibetan: "དེ་རིང་གཟའ་ག་རེ་རེད།",
        phonetic: "De-ring za ga-re re?",
        english: "What day is today?",
      },
    ],
    [
      {
        tibetan: "དེ་རིང་གནམ་གཤིས་ག་འདྲས་འདུག",
        phonetic: "De-ring nam-shi ga-dre dug?",
        english: "How is the weather today?",
      },
      {
        tibetan: "ཁྱེད་རང་ཉིན་ལྟར་ཁ་ལག་ག་རེ་བཟོ་གི་ཡོད།",
        phonetic: "Khyerang nyin-tar kha-lak ga-re zo-gi yö?",
        english: "What do you usually cook?",
      },
      {
        tibetan: "གཟའ་མཇུག་ལ་ཁྱེད་རང་ག་རེ་གནང་གི་ཡོད།",
        phonetic: "Za-juk la khyerang ga-re nang-gi yö?",
        english: "What do you do on weekends?",
      },
    ],
    [
      {
        tibetan: "ཁྱེད་རང་གི་འཚོ་བའི་སྐོར་ལ་གསུང་རོགས་གནང་།",
        phonetic: "Khyerang-gi tso-we kor la sung-rok nang.",
        english: "Tell me about your life.",
      },
      {
        tibetan: "ཁྱེད་རང་གི་བསམ་ཚུལ་ག་རེ་ཡིན།",
        phonetic: "Khyerang-gi sam-tsül ga-re yin?",
        english: "Share your opinion on a topic.",
      },
      {
        tibetan: "དེང་སང་བོད་ཀྱི་རིག་གཞུང་སྐོར་ལ་གླེང་མོལ་ཞུ།",
        phonetic: "Deng-sang Bö-kyi rik-zhung kor la leng-möl zhu.",
        english: "Discuss modern Tibetan culture.",
      },
    ],
  ],
  scenes: CONVERSE_SCENE_CARDS,
  read: [
    [
      {
        tibetan: "ཀ་བ། ཁ་བ།",
        phonetic: "ka-wa · kha-wa",
        english: "Drill: unaspirated k vs. aspirated kh (pillar · snow)",
      },
      {
        tibetan: "ཀ་ཁ་ག་ང་།",
        phonetic: "ka · kha · ga · nga",
        english: "Read & pronounce: first four letters",
      },
      {
        tibetan: "ང་བོད་སྐད་སྦྱོང་གི་ཡོད།",
        phonetic: "Nga Bö-ke jong-gi yö",
        english: "A one-line reading text",
      },
    ],
    [
      {
        tibetan: "གྲོགས་པོ་གཉིས་ཀྱི་གླེང་མོལ།",
        phonetic: "Drok-po nyi kyi leng-möl",
        english: "A short dialogue",
      },
      {
        tibetan: "གཏམ་རྒྱུད།",
        phonetic: "Tam-gyü",
        english: "A short story",
      },
      {
        tibetan: "ཉིན་རེའི་གསར་འགྱུར།",
        phonetic: "Nyin-re sar-gyur",
        english: "Simple news",
      },
    ],
    [
      {
        tibetan: "སྨོན་ལམ།",
        phonetic: "Mön-lam",
        english: "A prayer with tap-to-gloss",
      },
      {
        tibetan: "གསར་འགྱུར་རིང་པོ།",
        phonetic: "Sar-gyur ring-po",
        english: "A news article",
      },
      {
        tibetan: "དཔེ་ཆ།",
        phonetic: "Pe-cha",
        english: "A classical passage",
      },
    ],
  ],
  ask: [
    [
      { tibetan: "", phonetic: "", english: 'What does "tashi delek" literally mean?' },
      { tibetan: "", phonetic: "", english: "Why does Tibetan put the verb at the end?" },
      { tibetan: "", phonetic: "", english: "What is the Losar festival?" },
    ],
    [
      { tibetan: "", phonetic: "", english: "When do I use honorific words?" },
      { tibetan: "", phonetic: "", english: "Explain the difference between གི་ཡོད and གི་འདུག" },
      { tibetan: "", phonetic: "", english: "Tell me about Tibetan New Year" },
    ],
    [
      { tibetan: "", phonetic: "", english: "Explain the ergative particle གིས" },
      { tibetan: "", phonetic: "", english: "Compare Lhasa and Amdo verbs" },
      { tibetan: "", phonetic: "", english: "What is the structure of a sādhana?" },
    ],
  ],
};

const STARTER_CARDS: Record<ModeId, [StarterCard[], StarterCard[], StarterCard[]]> = {
  translate: [
    TRANSLATE_STARTER_CARDS,
    TRANSLATE_STARTER_CARDS,
    TRANSLATE_STARTER_CARDS,
  ],
  tutor: TUTOR_STARTER_CARDS.chat,
};

const SESSION_THREADS_KEY = "loplao_ai_tutor_v5_threads";
const SESSION_CONV_IDS_KEY = "loplao_ai_tutor_v5_conv_ids";
const PREFS_KEY = "loplao_ai_tutor_v5_prefs";

const makeConversationId = (m: ModeId) =>
  `conv_${m}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const makeMessageId = (prefix: "u" | "a" | "c") =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const createInitialConvIds = (): Record<ModeId, string> => ({
  translate: makeConversationId("translate"),
  tutor: makeConversationId("tutor"),
});

const SILENT_AUDIO_UNLOCK_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function normalizeWordKey(tib: string): string {
  return (tib || "").trim().replace(/[\s་།༎༏༐༑]+$/g, "");
}

function isTibetanBoundaryChar(ch: string | undefined): boolean {
  if (!ch) return true;
  return /[\s་།༎༏༐༑༔,.!?;:()"'\[\]—–-]/.test(ch);
}

function formatConvDate(iso: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const diffMs = Date.now() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  } catch {
    return "";
  }
}

function dialectGroupOf(dialect: DialectId): "lhasa" | "amdo" | "kham" {
  if (dialect === "amdo") return "amdo";
  if (dialect === "kham") return "kham";
  return "lhasa";
}

function renderModeIcon(id: ModeId) {
  switch (id) {
    case "translate":
      return <ArrowLeftRight size={15} />;
    case "tutor":
      return <GraduationCap size={15} />;
  }
}

function renderInteractiveTibetan(
  text: string,
  words: GlossWord[] | undefined,
  activeWordKey: string | null,
  onSelectWord: (word: GlossWord) => void
): ReactNode {
  if (!text) return null;
  if (!words || words.length === 0) return text;

  const candidates: { token: string; word: GlossWord }[] = [];
  const seen = new Set<string>();
  for (const w of words) {
    const raw = (w.tibetan || "").trim();
    const norm = normalizeWordKey(raw);
    for (const variant of [raw, norm]) {
      if (variant && variant.length >= 1 && !seen.has(variant)) {
        seen.add(variant);
        candidates.push({ token: variant, word: w });
      }
    }
  }
  candidates.sort((a, b) => b.token.length - a.token.length);

  const nodes: ReactNode[] = [];
  let i = 0;
  let plainBuf = "";
  let keyCounter = 0;

  while (i < text.length) {
    let matched: { token: string; word: GlossWord } | null = null;
    const leftOk = i === 0 || isTibetanBoundaryChar(text[i - 1]);

    if (leftOk) {
      for (const cand of candidates) {
        if (!text.startsWith(cand.token, i)) continue;
        const endIdx = i + cand.token.length;
        const tokenEndsWithPunct = isTibetanBoundaryChar(
          cand.token[cand.token.length - 1]
        );
        const rightOk =
          endIdx === text.length ||
          tokenEndsWithPunct ||
          isTibetanBoundaryChar(text[endIdx]);
        if (rightOk) {
          matched = cand;
          break;
        }
      }
    }

    if (matched) {
      if (plainBuf) {
        nodes.push(<span key={`p_${keyCounter++}`}>{plainBuf}</span>);
        plainBuf = "";
      }
      const wKey = normalizeWordKey(matched.word.tibetan);
      const isSelected = activeWordKey === wKey;
      const pickedWord = matched.word;
      nodes.push(
        <button
          key={`w_${keyCounter++}`}
          type="button"
          onClick={() => onSelectWord(pickedWord)}
          title={`${pickedWord.phonetic ? `${pickedWord.phonetic} — ` : ""}${pickedWord.meaning}`}
          className={`inline font-tibetan border-b-2 border-dotted border-brand hover:bg-brand-light/80 rounded-xs px-0.5 transition-colors cursor-pointer ${
            isSelected ? "bg-brand-light text-ink" : ""
          }`}
        >
          {matched.token}
        </button>
      );
      i += matched.token.length;
    } else {
      plainBuf += text[i];
      i += 1;
    }
  }

  if (plainBuf) {
    nodes.push(<span key={`p_${keyCounter++}`}>{plainBuf}</span>);
  }

  return nodes;
}

function UrlModeSync({
  onModeParam,
}: {
  onModeParam: (targetMode: ModeId) => void;
}) {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  useEffect(() => {
    onModeParam(modeParam === "translate" ? "translate" : "tutor");
  }, [modeParam, onModeParam]);
  return null;
}

function formatTranslateNotice(
  partnerPref: PartnerLangPref,
  msgs: { bo: string; en: string; zh: string; ne: string }
): string {
  if (partnerPref === "en_zh") return `${msgs.zh}\n${msgs.en}`;
  if (partnerPref === "en_ne") return `${msgs.ne}\n${msgs.en}`;
  if (partnerPref === "ne_zh") return `${msgs.ne}\n${msgs.zh}\n${msgs.en}`;
  if (/[\u0F00-\u0FFF]/.test(msgs.en)) return msgs.en;
  return `${msgs.bo}\n${msgs.en}`;
}

function renderMultilineBilingualNotice(text: string): ReactNode {
  const lines = text.split("\n").filter(Boolean);
  if (lines.length <= 1 && !/[\u0F00-\u0FFF]/.test(text)) {
    return <span>{text}</span>;
  }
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

// ============================================================================
// MAIN V5 AI TUTOR COMPONENT
// ============================================================================
export default function AiTutorPage() {
  const { user } = useUser();
  const { getToken } = useAuth();
  const { isDevUnlocked, isChecking } = useDevBypass();
  const { isNative } = usePlatform();

  // Core v5 state (strictly URL-driven: ?mode=translate -> AI Translator, else AI Tutor)
  const [level, setLevel] = useState<LevelId>("beginner1");
  const [mode, setMode] = useState<ModeId>(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("mode") === "translate"
      ? "translate"
      : "tutor"
  );
  const [dialect, setDialect] = useState<DialectId>("lhasa_colloquial");
  const [voiceGender, setVoiceGender] = useState<"female" | "male">("female");
  const [voiceName, setVoiceName] = useState<string>("");
  const [availableVoices, setAvailableVoices] = useState<VoiceOption[]>([]);
  const [englishVoiceName, setEnglishVoiceName] = useState<string>("");
  const [translateVoiceGender, setTranslateVoiceGender] = useState<"female" | "male">("male");
  const [translateVoiceName, setTranslateVoiceName] = useState<string>("");
  const [translateEnglishVoiceName, setTranslateEnglishVoiceName] = useState<string>("");
  const [translatePartnerLang, setTranslatePartnerLang] = useState<PartnerLangPref>("en");
  const [autoDetectedPartnerLang, setAutoDetectedPartnerLang] = useState<PartnerLang>("en");
  const [translateChineseScript, setTranslateChineseScript] = useState<ChineseScript>("simplified");
  const [translatePartnerVoices, setTranslatePartnerVoices] = useState<Record<string, string>>({});
  const [availablePartnerVoices, setAvailablePartnerVoices] =
    useState<Record<PartnerLang, EnglishVoiceOption[]>>(DEFAULT_PARTNER_VOICES);
  const [availableEnglishVoices, setAvailableEnglishVoices] =
    useState<EnglishVoiceOption[]>(DEFAULT_ENGLISH_VOICES);

  // Settings (level sets defaults, learner can override anytime; synced to Supabase)
  const [showGloss, setShowGloss] = useState<boolean>(true);
  const [showPhonetics, setShowPhonetics] = useState<boolean>(true);
  const [speed, setSpeed] = useState<SpeedId>("slow");
  const [autoPlayTts, setAutoPlayTts] = useState<boolean>(false);
  const [translateAutoSpeak, setTranslateAutoSpeak] = useState<boolean>(true);
  const [autoSendVoice, setAutoSendVoice] = useState<boolean>(true);

  // Sub-tab inside Tutor + Translate dock state
  const [tutorSubtab, setTutorSubtab] = useState<TutorSubtab>("chat");
  const [translatorSubMode, setTranslatorSubMode] = useState<"voice" | "live">("live");
  const [translateKeyboardOpen, setTranslateKeyboardOpen] = useState<boolean>(false);
  const [translateDirectionMode, setTranslateDirectionMode] =
    useState<TranslateRecordDir>("auto");
  const [translateRecordDir, setTranslateRecordDir] = useState<TranslateRecordDir | null>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  // Popovers & Drawers
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState<boolean>(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState<boolean>(false);
  const [historyFilterMode, setHistoryFilterMode] = useState<"all" | ModeId>("all");
  const [deeperExpanded, setDeeperExpanded] = useState<boolean>(false);
  const [customReadOpen, setCustomReadOpen] = useState<boolean>(false);
  const [customReadText, setCustomReadText] = useState<string>("");

  // Independent conversation threads per mode + DB conversation history
  const [messagesByMode, setMessagesByMode] = useState<MessagesByMode>(createEmptyThreads);
  const [convIdsByMode, setConvIdsByMode] = useState<Record<ModeId, string>>(createInitialConvIds);
  const [savedConversations, setSavedConversations] = useState<ConversationSummary[]>([]);
  const [loadingConvId, setLoadingConvId] = useState<string | null>(null);
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editingConvTitle, setEditingConvTitle] = useState<string>("");
  const [deletingConvId, setDeletingConvId] = useState<string | null>(null);

  const [inputText, setInputText] = useState<string>("");
  const [inputKind, setInputKind] = useState<InputKind>("tibetan");
  const [activeGloss, setActiveGloss] = useState<{ msgId: string; word: GlossWord } | null>(null);
  const [expandedEvalMsgIds, setExpandedEvalMsgIds] = useState<Record<string, boolean>>({});

  // Saved vocabulary synced with public.user_learned_words
  const [savedWordItems, setSavedWordItems] = useState<SavedWordItem[]>([]);
  const [savedWordKeys, setSavedWordKeys] = useState<Set<string>>(new Set());
  const [savingMsgId, setSavingMsgId] = useState<string | null>(null);
  const [savingWordKey, setSavingWordKey] = useState<string | null>(null);

  // Audio & Recording state
  const [healthReady, setHealthReady] = useState<boolean | null>(null);
  const [ttsReady, setTtsReady] = useState<boolean | null>(null);
  const [audioDevices, setAudioDevices] = useState<AudioInputDevice[]>([]);
  const [selectedMicId, setSelectedMicId] = useState<string>("");
  const [micLevel, setMicLevel] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [recordingForMsgId, setRecordingForMsgId] = useState<string | null>(null);

  const [isSending, setIsSending] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [evaluatingMsgId, setEvaluatingMsgId] = useState<string | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [loadingAudioKey, setLoadingAudioKey] = useState<string | null>(null);

  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  // Refs
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const threadsRef = useRef<MessagesByMode>(createEmptyThreads());
  const convIdsRef = useRef<Record<ModeId, string>>(createInitialConvIds());
  const prefsSyncedFromDbRef = useRef<boolean>(false);
  const prefsSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoResumedRef = useRef<boolean>(false);
  const urlModeOverrideRef = useRef<ModeId | null>(null);

  const persistentAudioRef = useRef<HTMLAudioElement | null>(null);
  const persistentAudioSrcRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rateGuardCleanupRef = useRef<(() => void) | null>(null);
  const targetPlaybackRateRef = useRef<number>(1.0);
  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const ttsBlobCacheRef = useRef<Map<string, Blob>>(new Map());
  const playbackAudioCtxRef = useRef<AudioContext | null>(null);
  const playbackBufferSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const ttsReqIdRef = useRef<number>(0);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const chatReqIdRef = useRef<number>(0);
  const chatAbortRef = useRef<AbortController | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelRecordRef = useRef<boolean>(false);
  const recordTargetRef = useRef<{ msgId: string; text: string; targetMode: ModeId } | null>(null);
  const translateRecordDirRef = useRef<TranslateRecordDir | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafMeterRef = useRef<number | null>(null);

  useEffect(() => {
    threadsRef.current = messagesByMode;
  }, [messagesByMode]);

  useEffect(() => {
    convIdsRef.current = convIdsByMode;
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(SESSION_CONV_IDS_KEY, JSON.stringify(convIdsByMode));
      } catch {}
    }
  }, [convIdsByMode]);

  const activeMessages = messagesByMode[mode];

  const updateModeMessages = useCallback(
    (targetMode: ModeId, updater: (prev: ChatMessage[]) => ChatMessage[]) => {
      setMessagesByMode((prev) => ({
        ...prev,
        [targetMode]: updater(prev[targetMode] || []),
      }));
    },
    []
  );

  // Restore local session cache & preferences immediately for instant paint
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const resolvedUrlMode: ModeId =
        new URLSearchParams(window.location.search).get("mode") === "translate"
          ? "translate"
          : "tutor";
      urlModeOverrideRef.current = resolvedUrlMode;
      setMode(resolvedUrlMode);
      const savedThreads = sessionStorage.getItem(SESSION_THREADS_KEY);
      if (savedThreads) {
        const parsed = JSON.parse(savedThreads);
        if (parsed && typeof parsed === "object") {
          const tutorArr = Array.isArray(parsed.tutor) ? parsed.tutor : [];
          const convArr = Array.isArray(parsed.converse) ? parsed.converse : [];
          const sitArr = Array.isArray(parsed.situations) ? parsed.situations : [];
          const readArr = Array.isArray(parsed.read) ? parsed.read : [];
          const proArr = Array.isArray(parsed.pronounce) ? parsed.pronounce : [];
          const askArr = Array.isArray(parsed.ask) ? parsed.ask : [];
          const legacyTutor =
            convArr.length > 0
              ? convArr
              : sitArr.length > 0
              ? sitArr
              : readArr.length > 0
              ? readArr
              : proArr.length > 0
              ? proArr
              : askArr;
          setMessagesByMode({
            translate: Array.isArray(parsed.translate) ? parsed.translate : [],
            tutor: tutorArr.length > 0 ? tutorArr : legacyTutor,
          });
        }
      }
      const savedConvIds = sessionStorage.getItem(SESSION_CONV_IDS_KEY);
      if (savedConvIds) {
        const parsedIds = JSON.parse(savedConvIds);
        if (parsedIds && typeof parsedIds === "object") {
          setConvIdsByMode((prev) => ({
            translate:
              typeof parsedIds.translate === "string" ? parsedIds.translate : prev.translate,
            tutor:
              typeof parsedIds.tutor === "string"
                ? parsedIds.tutor
                : typeof parsedIds.converse === "string"
                ? parsedIds.converse
                : typeof parsedIds.situations === "string"
                ? parsedIds.situations
                : typeof parsedIds.read === "string"
                ? parsedIds.read
                : typeof parsedIds.pronounce === "string"
                ? parsedIds.pronounce
                : typeof parsedIds.ask === "string"
                ? parsedIds.ask
                : prev.tutor,
          }));
        }
      }
      const savedPrefs = localStorage.getItem(PREFS_KEY);
      if (savedPrefs) {
        const p = JSON.parse(savedPrefs);
        if (p.level && LEVEL_MAP[p.level as LevelId]) setLevel(p.level);
        if (p.dialect && DIALECT_OPTIONS.some((d) => d.id === p.dialect)) setDialect(p.dialect);
        if (p.voiceGender === "male" || p.voiceGender === "female") setVoiceGender(p.voiceGender);
        if (typeof p.voiceName === "string") setVoiceName(p.voiceName);
        if (typeof p.englishVoiceName === "string") setEnglishVoiceName(p.englishVoiceName);
        if (p.translateVoiceGender === "male" || p.translateVoiceGender === "female") {
          setTranslateVoiceGender(p.translateVoiceGender);
        }
        if (typeof p.translateVoiceName === "string") setTranslateVoiceName(p.translateVoiceName);
        if (typeof p.translateEnglishVoiceName === "string") {
          setTranslateEnglishVoiceName(p.translateEnglishVoiceName);
        }
        if (isPartnerLangPref(p.translatePartnerLang)) {
          setTranslatePartnerLang(p.translatePartnerLang);
        }
        if (p.translateChineseScript === "simplified" || p.translateChineseScript === "traditional") {
          setTranslateChineseScript(p.translateChineseScript);
        }
        if (p.translatePartnerVoices && typeof p.translatePartnerVoices === "object") {
          setTranslatePartnerVoices(p.translatePartnerVoices);
        }
        if (typeof p.showGloss === "boolean") setShowGloss(p.showGloss);
        if (typeof p.showPhonetics === "boolean") setShowPhonetics(p.showPhonetics);
        if (p.speed && SPEED_OPTIONS.some((s) => s.id === p.speed)) setSpeed(p.speed);
        if (typeof p.autoPlayTts === "boolean") setAutoPlayTts(p.autoPlayTts);
        if (typeof p.translateAutoSpeak === "boolean") setTranslateAutoSpeak(p.translateAutoSpeak);
        if (typeof p.autoSendVoice === "boolean") setAutoSendVoice(p.autoSendVoice);
        if (p.inputKind && INPUT_KIND_CYCLE.some((k) => k.id === p.inputKind)) {
          setInputKind(p.inputKind);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const trimmed: MessagesByMode = {
        translate: messagesByMode.translate.slice(-40),
        tutor: messagesByMode.tutor.slice(-40),
      };
      sessionStorage.setItem(SESSION_THREADS_KEY, JSON.stringify(trimmed));
    } catch {}
  }, [messagesByMode]);

  // Persist preferences locally AND debounced to Supabase user_profiles.ai_tutor_prefs
  useEffect(() => {
    const prefsPayload = {
      level,
      mode,
      dialect,
      voiceGender,
      voiceName,
      englishVoiceName,
      translateVoiceGender,
      translateVoiceName,
      translateEnglishVoiceName,
      translatePartnerLang,
      autoDetectedPartnerLang,
      translateChineseScript,
      translatePartnerVoices,
      showGloss,
      showPhonetics,
      speed,
      autoPlayTts,
      translateAutoSpeak,
      autoSendVoice,
      inputKind,
      translatorSubMode,
    };

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefsPayload));
      } catch {}
    }

    if (!prefsSyncedFromDbRef.current || !isDevUnlocked || !user) return;

    if (prefsSaveTimerRef.current) clearTimeout(prefsSaveTimerRef.current);
    prefsSaveTimerRef.current = setTimeout(async () => {
      try {
        const token = await getToken();
        if (!token) return;
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/preferences`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(prefsPayload),
        });
      } catch {}
    }, 650);

    return () => {
      if (prefsSaveTimerRef.current) clearTimeout(prefsSaveTimerRef.current);
    };
  }, [
    level,
    mode,
    dialect,
    voiceGender,
    voiceName,
    englishVoiceName,
    translateVoiceGender,
    translateVoiceName,
    translateEnglishVoiceName,
    translatePartnerLang,
    translateChineseScript,
    translatePartnerVoices,
    showGloss,
    showPhonetics,
    speed,
    autoPlayTts,
    translateAutoSpeak,
    autoSendVoice,
    inputKind,
    translatorSubMode,
    isDevUnlocked,
    user,
    getToken,
  ]);

  const refreshMicrophones = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices
        .filter((d) => d.kind === "audioinput")
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${idx + 1}`,
        }));
      setAudioDevices(mics);
    } catch {}
  }, []);

  const clearTtsCache = useCallback(() => {
    ttsCacheRef.current.forEach((url) => {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    });
    ttsCacheRef.current.clear();
    ttsBlobCacheRef.current.clear();
    persistentAudioSrcRef.current = null;
  }, []);

  const stopPlayback = useCallback(() => {
    ttsReqIdRef.current += 1;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (rateGuardCleanupRef.current) {
      rateGuardCleanupRef.current();
      rateGuardCleanupRef.current = null;
    }
    if (playbackBufferSrcRef.current) {
      try {
        playbackBufferSrcRef.current.onended = null;
        playbackBufferSrcRef.current.stop();
        playbackBufferSrcRef.current.disconnect();
      } catch {}
      playbackBufferSrcRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {}
      audioRef.current = null;
    }
    setLoadingAudioKey(null);
    setPlayingKey(null);
  }, []);

  const cleanupRecorder = useCallback(() => {
    if (rafMeterRef.current !== null) {
      cancelAnimationFrame(rafMeterRef.current);
      rafMeterRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    recordTargetRef.current = null;
    translateRecordDirRef.current = null;
    setIsRecording(false);
    setRecordingForMsgId(null);
    setTranslateRecordDir(null);
    setRecordSeconds(0);
    setMicLevel(0);
  }, []);

  useEffect(() => {
    refreshMicrophones();
    return () => {
      stopPlayback();
      cleanupRecorder();
      clearTtsCache();
      if (chatAbortRef.current) chatAbortRef.current.abort();
    };
  }, [refreshMicrophones, stopPlayback, cleanupRecorder, clearTtsCache]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages, isSending, isTranscribing, isTranslating, evaluatingMsgId]);

  // ============================================================================
  // CONVERSATION HISTORY API HELPERS
  // ============================================================================
  const refreshConversations = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/conversations?limit=60`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.conversations)) {
          setSavedConversations(data.conversations);
        }
      }
    } catch {}
  }, [getToken]);

  // Continuous Voice-to-Text Live Transcriber hook
  const liveTranscriber = useLiveTranscriber({
    apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || "",
    getToken,
    partnerLang: translatePartnerLang,
    fallbackPartnerLang: autoDetectedPartnerLang,
    direction: translateDirectionMode,
    dialect,
    chineseScript: translateChineseScript,
    selectedMicId,
    onDetectedPartnerLang: (pl) => {
      if (isPartnerLang(pl)) setAutoDetectedPartnerLang(pl);
    },
    onConversationSaved: () => {
      refreshConversations();
    },
    onQuotaExceeded: (msg) => setErrorBanner(msg),
    onMicDevicesRefreshed: refreshMicrophones,
  });

  const loadConversationById = useCallback(
    async (convId: string, opts?: { closeDrawer?: boolean; silent?: boolean }) => {
      if (!convId) return;
      if (!opts?.silent) setLoadingConvId(convId);
      setErrorBanner(null);

      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ai/conversations/${encodeURIComponent(convId)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Could not load conversation.");

        const conv = data?.conversation;
        const rawMsgs: ChatMessage[] = Array.isArray(data?.messages) ? data.messages : [];
        const isLiveConv =
          convId.startsWith("tr_live_") ||
          String(conv?.title || "").trim().startsWith("[Live]");
        if (isLiveConv) {
          stopPlayback();
          liveTranscriber.loadSavedLiveMessages(convId, rawMsgs);
          setMode("translate");
          setTranslatorSubMode("live");
          if (conv?.dialect && DIALECT_OPTIONS.some((d) => d.id === conv.dialect)) {
            setDialect(conv.dialect as DialectId);
          }
          setActiveGloss(null);
          setExpandedEvalMsgIds({});
          if (opts?.closeDrawer) setHistoryDrawerOpen(false);
          return;
        }
        liveTranscriber.stopListening();
        const targetMode: ModeId = normalizeModeId(conv?.mode);
        const msgs: ChatMessage[] = rawMsgs.map((m) => {
          const normalizedMsgMode = normalizeModeId(m.msgMode || conv?.mode);
          const rawMsgMode = String(m.msgMode || conv?.mode || "").toLowerCase();
          const kStr = String(m.inputKind || "");
          const isValidTrDir =
            normalizedMsgMode === "translate" &&
            (kStr === "en_to_zh" ||
              kStr === "zh_to_en" ||
              kStr === "chat_en_zh" ||
              kStr === "chat_zh_en" ||
              kStr === "en_to_ne" ||
              kStr === "ne_to_en" ||
              kStr === "chat_en_ne" ||
              kStr === "chat_ne_en" ||
              kStr === "ne_to_zh" ||
              kStr === "zh_to_ne" ||
              kStr === "chat_ne_zh" ||
              kStr === "chat_zh_ne" ||
              kStr === "chat_bo" ||
              kStr.startsWith("chat_") ||
              kStr.startsWith("bo_to_") ||
              kStr.endsWith("_to_bo"));
          const dirFromKind = isValidTrDir ? (kStr as TranslateDir) : undefined;
          const parsedDirInfo = dirFromKind ? parseTranslateDirection(dirFromKind) : undefined;
          const replyStyleFromRow: "tibetan" | "explanation" | undefined =
            normalizedMsgMode === "tutor" && m.role === "assistant"
              ? m.inputKind === "explanation" || rawMsgMode === "ask"
                ? "explanation"
                : "tibetan"
              : undefined;
          return {
            ...m,
            msgMode: normalizedMsgMode,
            translateDirection: dirFromKind,
            partnerLang: parsedDirInfo?.partnerLang,
            replyStyle: replyStyleFromRow,
          };
        });

        stopPlayback();
        updateModeMessages(targetMode, () => msgs);
        setConvIdsByMode((prev) => ({ ...prev, [targetMode]: convId }));
        setMode(targetMode);
        if (conv?.level && LEVEL_MAP[conv.level as LevelId]) {
          setLevel(conv.level as LevelId);
        }
        if (conv?.dialect && DIALECT_OPTIONS.some((d) => d.id === conv.dialect)) {
          setDialect(conv.dialect as DialectId);
        }
        setActiveGloss(null);
        setExpandedEvalMsgIds({});
        if (opts?.closeDrawer) setHistoryDrawerOpen(false);
      } catch (err: unknown) {
        if (!opts?.silent) {
          setErrorBanner(
            err instanceof Error ? err.message : "Could not load saved conversation."
          );
        }
      } finally {
        setLoadingConvId(null);
      }
    },
    [getToken, stopPlayback, updateModeMessages]
  );

  const handleRenameConversation = async (convId: string) => {
    const clean = editingConvTitle.trim();
    if (!clean) {
      setEditingConvId(null);
      return;
    }
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/conversations/${encodeURIComponent(convId)}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ title: clean }),
        }
      );
      if (res.ok) {
        setSavedConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, title: clean } : c))
        );
      }
    } catch {}
    setEditingConvId(null);
  };

  const handleDeleteConversation = async (conv: ConversationSummary) => {
    if (deletingConvId) return;
    setDeletingConvId(conv.id);
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/conversations/${encodeURIComponent(conv.id)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.ok) {
        setSavedConversations((prev) => prev.filter((c) => c.id !== conv.id));
        if (liveTranscriber.sessionConvId === conv.id) {
          liveTranscriber.clearSession();
        }
        const convMode = normalizeModeId(conv.mode);
        if (convIdsRef.current[convMode] === conv.id) {
          updateModeMessages(convMode, () => []);
          setConvIdsByMode((prev) => ({
            ...prev,
            [convMode]: makeConversationId(convMode),
          }));
        }
      }
    } catch {} finally {
      setDeletingConvId(null);
    }
  };

  // Bootstrap AI health + saved words + synced DB preferences + saved conversations
  useEffect(() => {
    if (isChecking || !isDevUnlocked || !user) return;
    let active = true;
    const bootstrap = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const [healthRes, wordsRes, prefsRes, convsRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/health`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/learned-words`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/preferences`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/conversations?limit=60`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!active) return;

        if (healthRes.ok) {
          const hd = await healthRes.json();
          setHealthReady(Boolean(hd?.ready));
          if (typeof hd?.tts_ready === "boolean") setTtsReady(hd.tts_ready);
        }

        if (wordsRes.ok) {
          const wd = await wordsRes.json();
          if (Array.isArray(wd?.words)) {
            setSavedWordItems(wd.words);
            const keys = new Set<string>(
              wd.words.map((w: SavedWordItem) =>
                normalizeWordKey(w.word_key || w.tibetan || "")
              )
            );
            setSavedWordKeys(keys);
          }
        }

        let resolvedMode: ModeId =
          typeof window !== "undefined" &&
          new URLSearchParams(window.location.search).get("mode") === "translate"
            ? "translate"
            : "tutor";
        if (prefsRes.ok) {
          const pd = await prefsRes.json();
          if (Array.isArray(pd?.available_voices)) {
            setAvailableVoices(pd.available_voices);
          }
          if (Array.isArray(pd?.available_english_voices) && pd.available_english_voices.length > 0) {
            setAvailableEnglishVoices(pd.available_english_voices);
          }
          if (pd?.available_partner_voices && typeof pd.available_partner_voices === "object") {
            setAvailablePartnerVoices((prev) => ({
              ...prev,
              ...pd.available_partner_voices,
            }));
          }
          const sp = pd?.preferences;
          if (sp && typeof sp === "object" && Object.keys(sp).length > 0) {
            if (sp.level && LEVEL_MAP[sp.level as LevelId]) setLevel(sp.level);
            urlModeOverrideRef.current = resolvedMode;
            setMode(resolvedMode);
            if (sp.dialect && DIALECT_OPTIONS.some((d) => d.id === sp.dialect)) {
              setDialect(sp.dialect);
            }
            if (sp.voiceGender === "male" || sp.voiceGender === "female") {
              setVoiceGender(sp.voiceGender);
            }
            if (typeof sp.voiceName === "string") setVoiceName(sp.voiceName);
            if (typeof sp.englishVoiceName === "string") {
              setEnglishVoiceName(sp.englishVoiceName);
            }
            if (sp.translateVoiceGender === "male" || sp.translateVoiceGender === "female") {
              setTranslateVoiceGender(sp.translateVoiceGender);
            }
            if (typeof sp.translateVoiceName === "string") {
              setTranslateVoiceName(sp.translateVoiceName);
            }
            if (typeof sp.translateEnglishVoiceName === "string") {
              setTranslateEnglishVoiceName(sp.translateEnglishVoiceName);
            }
            if (isPartnerLangPref(sp.translatePartnerLang)) {
              setTranslatePartnerLang(sp.translatePartnerLang);
            }
            if (sp.translateChineseScript === "simplified" || sp.translateChineseScript === "traditional") {
              setTranslateChineseScript(sp.translateChineseScript);
            }
            if (sp.translatePartnerVoices && typeof sp.translatePartnerVoices === "object") {
              setTranslatePartnerVoices(sp.translatePartnerVoices);
            }
            if (typeof sp.showGloss === "boolean") setShowGloss(sp.showGloss);
            if (typeof sp.showPhonetics === "boolean") setShowPhonetics(sp.showPhonetics);
            if (sp.speed && SPEED_OPTIONS.some((s) => s.id === sp.speed)) setSpeed(sp.speed);
            if (typeof sp.autoPlayTts === "boolean") setAutoPlayTts(sp.autoPlayTts);
            if (typeof sp.translateAutoSpeak === "boolean") {
              setTranslateAutoSpeak(sp.translateAutoSpeak);
            }
            if (typeof sp.autoSendVoice === "boolean") setAutoSendVoice(sp.autoSendVoice);
            if (sp.inputKind && INPUT_KIND_CYCLE.some((k) => k.id === sp.inputKind)) {
              setInputKind(sp.inputKind);
            }
          }
          prefsSyncedFromDbRef.current = true;
        } else {
          prefsSyncedFromDbRef.current = true;
        }

        if (convsRes.ok) {
          const cd = await convsRes.json();
          const list: ConversationSummary[] = Array.isArray(cd?.conversations)
            ? cd.conversations
            : [];
          setSavedConversations(list);

          // Auto-resume most recent conversation for the active mode if sessionStorage was empty
          if (
            !autoResumedRef.current &&
            (threadsRef.current[resolvedMode]?.length ?? 0) === 0
          ) {
            const latestForMode = list.find(
              (c) =>
                normalizeModeId(c.mode) === resolvedMode &&
                (resolvedMode !== "translate" ||
                  (!c.id.startsWith("tr_live_") &&
                    !String(c.title || "").trim().startsWith("[Live]")))
            );
            if (latestForMode) {
              autoResumedRef.current = true;
              loadConversationById(latestForMode.id, { silent: true });
            }
          }
        }
      } catch {
        prefsSyncedFromDbRef.current = true;
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isChecking, isDevUnlocked, user, getToken]);

  // ============================================================================
  // LEVEL, DIALECT, MODE & NEW-CHAT HANDLERS
  // ============================================================================
  const handleLevelChange = (nextLevel: LevelId) => {
    const cfg = LEVEL_MAP[nextLevel];
    setLevel(nextLevel);
    setShowGloss(cfg.defaultGloss);
    setShowPhonetics(cfg.defaultPhonetics);
    setSpeed(cfg.defaultSpeed);
  };

  const handleDialectChange = (nextDialect: DialectId) => {
    setDialect(nextDialect);
    const targetGroup = dialectGroupOf(nextDialect);
    if (voiceName) {
      const matched = availableVoices.find((v) => v.id === voiceName);
      if (matched && matched.dialect !== targetGroup) {
        setVoiceName("");
      }
    }
    if (translateVoiceName) {
      const matchedTr = availableVoices.find((v) => v.id === translateVoiceName);
      if (matchedTr && matchedTr.dialect !== targetGroup) {
        setTranslateVoiceName("");
      }
    }
  };

  const handleModeChange = (nextMode: ModeId) => {
    liveTranscriber.stopListening();
    if (isRecording) stopRecording(true);
    stopPlayback();
    setMode(nextMode);
    setActiveGloss(null);
    setErrorBanner(null);
    setCustomReadOpen(false);
  };

  const handleTranslatorSubModeChange = (nextSub: "voice" | "live") => {
    if (nextSub === translatorSubMode) return;
    if (nextSub === "voice") {
      liveTranscriber.stopListening();
    } else {
      if (isRecording) stopRecording(true);
      stopPlayback();
    }
    setActiveGloss(null);
    setErrorBanner(null);
    setTranslatorSubMode(nextSub);
  };

  const handleStartNewChat = (targetModeOverride?: ModeId) => {
    const targetMode = targetModeOverride ?? mode;
    if (targetMode === "translate" && translatorSubMode === "live" && !targetModeOverride) {
      stopPlayback();
      liveTranscriber.clearSession();
      setHistoryDrawerOpen(false);
      return;
    }
    chatReqIdRef.current += 1;
    if (chatAbortRef.current) {
      chatAbortRef.current.abort();
      chatAbortRef.current = null;
    }
    stopPlayback();
    setIsSending(false);
    setIsTranslating(false);
    setEvaluatingMsgId(null);
    updateModeMessages(targetMode, () => []);
    setConvIdsByMode((prev) => ({ ...prev, [targetMode]: makeConversationId(targetMode) }));
    if (targetMode !== mode) setMode(targetMode);
    setActiveGloss(null);
    setExpandedEvalMsgIds({});
    setErrorBanner(null);
    setInfoNotice(null);
    setHistoryDrawerOpen(false);
    if (targetMode === "translate") setAutoDetectedPartnerLang("en");
  };

  // ============================================================================
  // AUDIO PLAYBACK (DUAL ENGINE: TIBETAN=MONLAM AI, ENGLISH=GEMINI TTS)
  // ============================================================================
  const getVoiceForMode = useCallback(
    (targetMode: ModeId) => {
      if (targetMode === "translate") {
        return {
          gender: translateVoiceGender,
          tibetanVoice: translateVoiceName,
          englishVoice: translateEnglishVoiceName,
          partnerVoices: translatePartnerVoices,
        };
      }
      return {
        gender: voiceGender,
        tibetanVoice: voiceName,
        englishVoice: englishVoiceName,
        partnerVoices: {} as Record<string, string>,
      };
    },
    [
      translateVoiceGender,
      translateVoiceName,
      translateEnglishVoiceName,
      translatePartnerVoices,
      voiceGender,
      voiceName,
      englishVoiceName,
    ]
  );

  const unlockPersistentAudio = useCallback(() => {
    try {
      if (!persistentAudioRef.current) {
        persistentAudioRef.current = new Audio();
      }
      const el = persistentAudioRef.current as HTMLAudioElement & {
        playsInline?: boolean;
      };
      el.playsInline = true;
      el.muted = true;
      el.src = SILENT_AUDIO_UNLOCK_URI;
      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          el.pause();
          el.currentTime = 0;
          el.muted = false;
        }).catch(() => {
          el.muted = false;
        });
      } else {
        el.muted = false;
      }
    } catch {}

    // Also unlock a persistent Web Audio AudioContext inside the tap gesture
    // so mobile Safari/Chrome can auto-play translated MP3s even after async fetch.
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        if (!playbackAudioCtxRef.current || playbackAudioCtxRef.current.state === "closed") {
          playbackAudioCtxRef.current = new AudioCtx();
        }
        const ctx = playbackAudioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      }
    } catch {}
  }, []);

  const playAudioPayload = useCallback(
    async (
      myReqId: number,
      blobUrl: string,
      rawBlob: Blob | undefined,
      playTag: string,
      playbackRate: number,
      opts?: { isAutoPlay?: boolean; msgId?: string; targetMode?: ModeId }
    ) => {
      if (myReqId !== ttsReqIdRef.current) return;
      if (rateGuardCleanupRef.current) {
        rateGuardCleanupRef.current();
        rateGuardCleanupRef.current = null;
      }
      if (playbackBufferSrcRef.current) {
        try {
          playbackBufferSrcRef.current.onended = null;
          playbackBufferSrcRef.current.stop();
          playbackBufferSrcRef.current.disconnect();
        } catch {}
        playbackBufferSrcRef.current = null;
      }

      let audio: HTMLAudioElement;
      if (opts?.isAutoPlay) {
        if (!persistentAudioRef.current) {
          persistentAudioRef.current = new Audio();
        }
        audio = persistentAudioRef.current;
        (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
        audio.muted = false;
        audio.pause();
      } else {
        if (persistentAudioRef.current) {
          try {
            persistentAudioRef.current.pause();
          } catch {}
        }
        audio = new Audio();
      }

      targetPlaybackRateRef.current = playbackRate;
      applyAudioPlaybackRate(audio, playbackRate);
      audio.src = blobUrl;
      if (opts?.isAutoPlay) {
        persistentAudioSrcRef.current = blobUrl;
      }
      applyAudioPlaybackRate(audio, playbackRate);
      rateGuardCleanupRef.current = bindPlaybackRateGuards(
        audio,
        () => targetPlaybackRateRef.current
      );

      audioRef.current = audio;
      setLoadingAudioKey(null);
      setPlayingKey(playTag);

      audio.onended = () => {
        if (audioRef.current === audio) {
          if (rateGuardCleanupRef.current) {
            rateGuardCleanupRef.current();
            rateGuardCleanupRef.current = null;
          }
          audioRef.current = null;
          setPlayingKey(null);
        }
      };
      audio.onerror = () => {
        if (audioRef.current === audio) {
          if (rateGuardCleanupRef.current) {
            rateGuardCleanupRef.current();
            rateGuardCleanupRef.current = null;
          }
          audioRef.current = null;
          setPlayingKey(null);
        }
      };

      try {
        await audio.play();
        applyAudioPlaybackRate(audio, targetPlaybackRateRef.current);
        if (opts?.msgId && opts?.targetMode) {
          updateModeMessages(opts.targetMode, (prev) =>
            prev.map((m) =>
              m.id === opts.msgId ? { ...m, needsTapToPlay: false } : m
            )
          );
        }
      } catch (playErr: unknown) {
        if (rateGuardCleanupRef.current) {
          rateGuardCleanupRef.current();
          rateGuardCleanupRef.current = null;
        }
        if (audioRef.current === audio) audioRef.current = null;

        const errName = playErr instanceof Error ? playErr.name : "";
        // Mobile autoplay fallback: decode & play through the gesture-unlocked Web Audio context
        if (
          errName === "NotAllowedError" &&
          opts?.isAutoPlay &&
          rawBlob &&
          playbackAudioCtxRef.current &&
          playbackAudioCtxRef.current.state !== "closed"
        ) {
          try {
            const ctx = playbackAudioCtxRef.current;
            if (ctx.state === "suspended") await ctx.resume();
            const arrBuf = await rawBlob.arrayBuffer();
            const decoded = await ctx.decodeAudioData(arrBuf.slice(0));
            if (myReqId !== ttsReqIdRef.current) return;
            const src = ctx.createBufferSource();
            src.buffer = decoded;
            src.playbackRate.value = playbackRate;
            src.connect(ctx.destination);
            playbackBufferSrcRef.current = src;
            setPlayingKey(playTag);
            src.onended = () => {
              if (playbackBufferSrcRef.current === src) {
                playbackBufferSrcRef.current = null;
                setPlayingKey(null);
              }
            };
            src.start(0);
            if (opts?.msgId && opts?.targetMode) {
              updateModeMessages(opts.targetMode, (prev) =>
                prev.map((m) =>
                  m.id === opts.msgId ? { ...m, needsTapToPlay: false } : m
                )
              );
            }
            return;
          } catch {}
        }

        setPlayingKey(null);
        if (
          errName === "NotAllowedError" &&
          opts?.isAutoPlay &&
          opts?.msgId &&
          opts?.targetMode
        ) {
          updateModeMessages(opts.targetMode, (prev) =>
            prev.map((m) =>
              m.id === opts.msgId ? { ...m, needsTapToPlay: true } : m
            )
          );
        } else if (errName !== "AbortError") {
          const fallbackMsg =
            opts?.targetMode === "translate"
              ? formatTranslateNotice(translatePartnerLang, {
                  bo: "སྒྲ་གཏོང་ཐུབ་མ་སོང་། ཡི་གེའི་སྐད་སྒྱུར་རྒྱུན་ལྡན་ལྟར་བེད་སྤྱོད་ཐུབ།",
                  en: "Audio playback was blocked or unavailable — text translation still works normally.",
                  zh: "语音播放不可用 — 文字翻译仍可正常使用。",
                  ne: "अडियो प्लेब्याक उपलब्ध छैन — लिखित अनुवाद सामान्य रूपमा चल्छ।",
                })
              : "Audio playback was blocked or unavailable — text and speech feedback still work normally.";
          setInfoNotice(fallbackMsg);
        }
      }
    },
    [updateModeMessages, translatePartnerLang]
  );

  const speakTibetan = useCallback(
    async (
      key: string,
      textToSpeak: string,
      opts?: {
        language?: "bo" | PartnerLang;
        slow?: boolean;
        isAutoPlay?: boolean;
        msgId?: string;
        targetMode?: ModeId;
      }
    ) => {
      const clean = (textToSpeak || "").trim();
      if (!clean) return;

      const resolvedMode = opts?.targetMode ?? mode;
      const lang: "bo" | PartnerLang =
        opts?.language && isPartnerLang(opts.language) ? opts.language : "bo";
      const playTag = `${key}:${lang}:${opts?.slow ? "slow" : "norm"}`;
      if (playingKey === playTag) {
        stopPlayback();
        return;
      }

      stopPlayback();
      const myReqId = ++ttsReqIdRef.current;
      const mv = getVoiceForMode(resolvedMode);
      const activeVoiceForLang =
        lang === "bo"
          ? mv.tibetanVoice
          : lang === "en"
          ? mv.englishVoice
          : mv.partnerVoices[lang] || "";
      const cacheKey = `${lang}:${dialect}:${mv.gender}:${activeVoiceForLang}:${clean}`;
      const cachedUrl = ttsCacheRef.current.get(cacheKey);
      const cachedBlob = ttsBlobCacheRef.current.get(cacheKey);
      const playbackRate =
        lang === "bo" && opts?.slow ? SLOW_PLAYBACK_RATE : NORMAL_PLAYBACK_RATE;

      if (cachedUrl) {
        await playAudioPayload(myReqId, cachedUrl, cachedBlob, playTag, playbackRate, {
          isAutoPlay: opts?.isAutoPlay,
          msgId: opts?.msgId,
          targetMode: resolvedMode,
        });
        return;
      }

      setLoadingAudioKey(playTag);
      const controller = new AbortController();
      ttsAbortRef.current = controller;

      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");
        if (myReqId !== ttsReqIdRef.current) return;

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/tts`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: clean,
            language: lang,
            dialect,
            voice_gender: mv.gender,
            voice_name: activeVoiceForLang || undefined,
            conversation_id: convIdsRef.current[resolvedMode] || "",
            mode: resolvedMode,
          }),
          signal: controller.signal,
        });

        if (myReqId !== ttsReqIdRef.current) return;

        if (!res.ok) {
          let errMsg =
            resolvedMode === "translate"
              ? "Voice playback is temporarily unavailable — text translation still works normally."
              : "Voice playback is temporarily unavailable — chat and speech feedback still work normally.";
          try {
            const errJson = await res.json();
            if (errJson?.error) errMsg = errJson.error;
          } catch {}
          setLoadingAudioKey(null);
          setPlayingKey(null);
          setInfoNotice(
            resolvedMode === "translate"
              ? formatTranslateNotice(translatePartnerLang, {
                  bo: "སྒྲ་གཏོང་གནས་སྐབས་བེད་སྤྱོད་མི་ཐུབ། ཡི་གེའི་སྐད་སྒྱུར་རྒྱུན་ལྡན་ལྟར་བེད་སྤྱོད་ཐུབ།",
                  en: errMsg,
                  zh: "语音播放暂时不可用 — 文字翻译仍可正常使用。",
                  ne: "आवाज प्लेब्याक अस्थायी रूपमा उपलब्ध छैन — लिखित अनुवाद सामान्य रूपमा चल्छ।",
                })
              : errMsg
          );
          return;
        }

        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);

        if (myReqId !== ttsReqIdRef.current) {
          URL.revokeObjectURL(blobUrl);
          return;
        }

        ttsCacheRef.current.set(cacheKey, blobUrl);
        ttsBlobCacheRef.current.set(cacheKey, blob);
        await playAudioPayload(myReqId, blobUrl, blob, playTag, playbackRate, {
          isAutoPlay: opts?.isAutoPlay,
          msgId: opts?.msgId,
          targetMode: resolvedMode,
        });
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        if (myReqId === ttsReqIdRef.current) {
          setLoadingAudioKey(null);
          setPlayingKey(null);
          setInfoNotice(
            resolvedMode === "translate"
              ? formatTranslateNotice(translatePartnerLang, {
                  bo: "སྒྲ་གཏོང་གནས་སྐབས་བེད་སྤྱོད་མི་ཐུབ། ཡི་གེའི་སྐད་སྒྱུར་རྒྱུན་ལྡན་ལྟར་བེད་སྤྱོད་ཐུབ།",
                  en: "Voice playback is temporarily unavailable — text translation still works normally.",
                  zh: "语音播放暂时不可用 — 文字翻译仍可正常使用。",
                  ne: "आवाज प्लेब्याक अस्थायी रूपमा उपलब्ध छैन — लिखित अनुवाद सामान्य रूपमा चल्छ।",
                })
              : "Voice playback is temporarily unavailable — chat and speech feedback still work normally."
          );
        }
      }
    },
    [getToken, playingKey, mode, dialect, translatePartnerLang, getVoiceForMode, playAudioPayload, stopPlayback]
  );

  const handleSpeakLiveLine = useCallback(
    (utteranceId: string, text: string, langCode: string) => {
      liveTranscriber.pauseListening(
        formatTranslateNotice(translatePartnerLang, {
          bo: "སྒྲ་གཏོང་ཆེད་སྐད་ལེན་མཚམས་བཞག་ཡོད། གྲ་སྒྲིག་ཚར་དུས་མུ་མཐུད་མནན་རོགས།",
          en: "Paused mic to play audio — tap Resume when ready.",
          zh: "已暂停麦克风以播放语音 — 准备好后请点击继续。",
          ne: "अडियो बजाउन माइक्रोफोन रोकिएको छ — तयार भएपछि पुनः सुरु थिच्नुहोस्।",
        })
      );
      const mappedLang: "bo" | PartnerLang =
        langCode === "bo" ? "bo" : isPartnerLang(langCode) ? langCode : "en";
      speakTibetan(utteranceId, text, {
        language: mappedLang,
        slow: false,
        msgId: utteranceId,
        targetMode: "translate",
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [liveTranscriber.pauseListening, speakTibetan, translatePartnerLang]
  );

  // ============================================================================
  // SAVE TO VOCABULARY (SYNCED TO public.user_learned_words)
  // ============================================================================
  const saveWordsToVocabulary = useCallback(
    async (wordsToSave: GlossWord[], sourceId: string, singleKey?: string) => {
      const valid = wordsToSave.filter((w) => normalizeWordKey(w.tibetan));
      if (valid.length === 0) return;

      if (singleKey) setSavingWordKey(singleKey);
      else setSavingMsgId(sourceId);

      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");

        const entries = valid.map((w) => ({
          module_id: 99,
          tibetan: w.tibetan.trim(),
          pronunciation: (w.phonetic || "").trim(),
          english: (w.meaning || "").trim(),
        }));

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/learned-words/record`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ entries }),
          }
        );

        if (!res.ok) throw new Error("Could not save vocabulary right now.");

        setSavedWordKeys((prev) => {
          const next = new Set(prev);
          valid.forEach((w) => next.add(normalizeWordKey(w.tibetan)));
          return next;
        });

        setSavedWordItems((prev) => {
          const existing = new Set(prev.map((x) => normalizeWordKey(x.word_key || x.tibetan)));
          const added: SavedWordItem[] = [];
          for (const w of valid) {
            const k = normalizeWordKey(w.tibetan);
            if (!existing.has(k)) {
              existing.add(k);
              added.push({
                word_key: k,
                tibetan: w.tibetan.trim(),
                pronunciation: (w.phonetic || "").trim(),
                english: (w.meaning || "").trim(),
                module_id: 99,
              });
            }
          }
          return [...added, ...prev];
        });

        setInfoNotice(
          valid.length === 1
            ? `Saved "${valid[0].tibetan}" to your Loplao vocabulary.`
            : `Saved ${valid.length} words to your Loplao vocabulary.`
        );
      } catch (err: unknown) {
        setErrorBanner(
          err instanceof Error ? err.message : "Could not save vocabulary."
        );
      } finally {
        setSavingMsgId(null);
        setSavingWordKey(null);
      }
    },
    [getToken]
  );

  // ============================================================================
  // SEND CHAT TURN (PERSISTED TO SUPABASE VIA /api/ai/chat)
  // ============================================================================
  const sendTurn = useCallback(
    async (
      textOverride?: string,
      kindOverride?: InputKind | "speech",
      options?: {
        phonetic?: string;
        english?: string;
        contextBanner?: { tibetan: string; english: string };
        customPassage?: boolean;
        submode?: "scene" | "pronounce" | "read" | "ask";
      }
    ) => {
      const content = (textOverride ?? inputText).trim();
      if (!content || isSending) return;

      const targetMode = mode;
      const modeHistory = threadsRef.current[targetMode] || [];

      if (content.toLowerCase() === "say it slower") {
        const lastAssistant = [...modeHistory]
          .reverse()
          .find((m) => m.role === "assistant" && m.tibetan);
        if (lastAssistant) {
          speakTibetan(lastAssistant.id, lastAssistant.tibetan, {
            slow: true,
            msgId: lastAssistant.id,
            targetMode,
          });
          return;
        }
      }

      setErrorBanner(null);
      setActiveGloss(null);
      if (textOverride === undefined) {
        setInputText("");
      }

      let resolvedKind: InputKind | "speech" = kindOverride ?? inputKind;
      if (resolvedKind !== "speech") {
        const hasTib = /[\u0F00-\u0FFF]/.test(content);
        const hasLat = /[A-Za-z]/.test(content);
        if (hasTib && !hasLat) {
          resolvedKind = "tibetan";
        } else if (!hasTib && resolvedKind === "tibetan") {
          resolvedKind = "english";
        }
      }

      const myChatId = ++chatReqIdRef.current;
      if (chatAbortRef.current) chatAbortRef.current.abort();
      const controller = new AbortController();
      chatAbortRef.current = controller;

      const leadMsgId = makeMessageId(options?.contextBanner ? "c" : "u");
      const plannedAssistantId = makeMessageId("a");

      const leadMsg: ChatMessage = options?.contextBanner
        ? {
            id: leadMsgId,
            role: "context",
            msgMode: targetMode,
            tibetan: options.contextBanner.tibetan,
            english: options.contextBanner.english,
          }
        : {
            id: leadMsgId,
            role: "user",
            msgMode: targetMode,
            tibetan: content,
            phonetic: options?.phonetic,
            english: options?.english,
            isVoice: resolvedKind === "speech",
            inputKind: resolvedKind,
          };

      const historyPayload = modeHistory
        .filter((m) => m.role !== "context")
        .map((m) => ({
          role: m.role,
          text: m.role === "assistant" ? `${m.tibetan} (${m.english || ""})` : m.tibetan,
        }));

      const lessonSuggestionsShown = Object.values(threadsRef.current)
        .flat()
        .filter((m) => m.role === "assistant" && m.lessonSuggestion).length;

      updateModeMessages(targetMode, (prev) => [...prev, leadMsg]);
      setIsSending(true);

      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");

        const activeConvId = convIdsRef.current[targetMode] || makeConversationId(targetMode);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/chat`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            conversation_id: activeConvId,
            lead_message_id: leadMsgId,
            assistant_message_id: plannedAssistantId,
            context_banner: options?.contextBanner || undefined,
            user_phonetic: options?.phonetic || "",
            user_english: options?.english || "",
            level,
            mode: targetMode,
            submode: options?.submode || undefined,
            dialect,
            settings: {
              gloss: showGloss,
              phonetics: showPhonetics,
              speed,
            },
            input: {
              kind: resolvedKind,
              text: content,
            },
            custom_passage: Boolean(options?.customPassage),
            history: historyPayload,
            saved_words: Array.from(savedWordKeys).slice(0, 20),
            lesson_suggestions_shown: lessonSuggestionsShown,
          }),
          signal: controller.signal,
        });

        const data = await res.json();
        if (myChatId !== chatReqIdRef.current) return;

        if (res.status === 429 || data?.code === "quota_exceeded") {
          setIsSending(false);
          setErrorBanner(
            data?.error ||
              "You have reached your daily AI Tutor usage limit. Please try again after 00:00 UTC."
          );
          return;
        }

        if (!res.ok || !data?.reply) {
          throw new Error(
            data?.error || "The AI Tutor could not respond right now. Please try again."
          );
        }

        const reply = data.reply;
        const assistantId = reply.id || plannedAssistantId;
        const replyStyle: "tibetan" | "explanation" =
          reply.reply_style === "explanation" || options?.submode === "ask"
            ? "explanation"
            : "tibetan";
        const assistantMessage: ChatMessage = {
          id: assistantId,
          role: "assistant",
          msgMode: targetMode,
          replyStyle,
          tibetan: reply.tibetan || "",
          phonetic: reply.phonetic || "",
          english: reply.english || "",
          words: Array.isArray(reply.words) ? reply.words : [],
          feedback: reply.feedback || null,
          suggestedReplies: Array.isArray(reply.suggested_replies)
            ? reply.suggested_replies
            : [],
          lessonSuggestion: reply.lesson_suggestion || null,
        };

        updateModeMessages(targetMode, (prev) => [...prev, assistantMessage]);
        setIsSending(false);
        refreshConversations();

        if (autoPlayTts) {
          if (replyStyle === "explanation" && assistantMessage.english) {
            speakTibetan(assistantId, assistantMessage.english, {
              language: "en",
              isAutoPlay: true,
              msgId: assistantId,
              targetMode,
            });
          } else if (assistantMessage.tibetan) {
            speakTibetan(assistantId, assistantMessage.tibetan, {
              language: "bo",
              slow: false,
              isAutoPlay: true,
              msgId: assistantId,
              targetMode,
            });
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        if (myChatId === chatReqIdRef.current) {
          setIsSending(false);
          setErrorBanner(
            err instanceof Error ? err.message : "Could not reach the AI Tutor."
          );
        }
      }
    },
    [
      inputText,
      isSending,
      mode,
      inputKind,
      getToken,
      level,
      dialect,
      showGloss,
      showPhonetics,
      speed,
      savedWordKeys,
      autoPlayTts,
      speakTibetan,
      updateModeMessages,
      refreshConversations,
    ]
  );

  const handleStartCustomRead = () => {
    const clean = customReadText.trim();
    if (!clean || isSending) return;
    setCustomReadOpen(false);
    setCustomReadText("");
    sendTurn(clean, "tibetan", {
      customPassage: true,
      contextBanner: { tibetan: "", english: "Reading · Custom Tibetan passage" },
    });
  };

  // ============================================================================
  // DIRECT SINGLE-HOP VOICE & TEXT TRANSLATOR (Tibetan <-> English)
  // ============================================================================
  const sendTranslate = useCallback(
    async (opts: {
      blob?: Blob;
      mimeType?: string;
      text?: string;
      direction: TranslateRecordDir;
    }) => {
      if (isTranslating) return;
      const isVoice = Boolean(opts.blob);
      const cleanText = (opts.text || "").trim();
      if (!isVoice && !cleanText) return;

      setErrorBanner(null);
      setActiveGloss(null);
      if (!isVoice) setInputText("");

      const activeConvId = convIdsRef.current.translate || makeConversationId("translate");
      const leadId = makeMessageId("u");
      const plannedAssistantId = makeMessageId("a");

      // Show user bubble immediately for typed translations
      if (!isVoice) {
        updateModeMessages("translate", (prev) => [
          ...prev,
          {
            id: leadId,
            role: "user",
            msgMode: "translate",
            tibetan: cleanText,
            isVoice: false,
            inputKind: /[\u0F00-\u0FFF]/.test(cleanText) ? "tibetan" : "english",
          },
        ]);
      }

      setIsTranslating(true);
      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");

        const formData = new FormData();
        if (isVoice && opts.blob) {
          const mt = opts.mimeType || "audio/webm";
          const ext = mt.includes("mp4") ? "mp4" : mt.includes("ogg") ? "ogg" : "webm";
          formData.append("audio", opts.blob, `translate.${ext}`);
        } else {
          formData.append("text", cleanText);
        }
        const recentHistory = (threadsRef.current.translate || [])
          .slice(-4)
          .map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            text:
              m.role === "assistant"
                ? `${m.english || ""} | ${m.tibetan || ""}`
                : m.tibetan || "",
          }));
        const directPairReq: DirectPairId | null = isDirectPairId(translatePartnerLang)
          ? translatePartnerLang
          : null;
        const normalizedDir =
          directPairReq === "en_zh"
            ? opts.direction === "bo_to_en" || opts.direction === "bo_to_partner"
              ? "en_to_zh"
              : opts.direction === "en_to_bo" || opts.direction === "partner_to_bo"
              ? "zh_to_en"
              : "auto"
            : directPairReq === "en_ne"
            ? opts.direction === "bo_to_en" || opts.direction === "bo_to_partner"
              ? "en_to_ne"
              : opts.direction === "en_to_bo" || opts.direction === "partner_to_bo"
              ? "ne_to_en"
              : "auto"
            : directPairReq === "ne_zh"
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
        const activeTargetLangForVoice: PartnerLang =
          translatePartnerLang === "auto"
            ? autoDetectedPartnerLang
            : isDirectPairId(translatePartnerLang)
            ? DIRECT_PAIRS_META[translatePartnerLang].langB
            : translatePartnerLang;
        const activePartnerVoice =
          activeTargetLangForVoice === "en"
            ? translateEnglishVoiceName
            : translatePartnerVoices[activeTargetLangForVoice] || "";
        formData.append("history", JSON.stringify(recentHistory));
        formData.append("direction", normalizedDir);
        formData.append("partner_lang", translatePartnerLang);
        formData.append("fallback_partner_lang", autoDetectedPartnerLang);
        formData.append("chinese_script", translateChineseScript);
        formData.append("dialect", dialect);
        formData.append("conversation_id", activeConvId);
        formData.append("lead_message_id", leadId);
        formData.append("assistant_message_id", plannedAssistantId);
        formData.append("include_audio", translateAutoSpeak ? "true" : "false");
        formData.append("voice_gender", translateVoiceGender);
        formData.append("tibetan_voice_name", translateVoiceName);
        formData.append("english_voice_name", translateEnglishVoiceName);
        formData.append("partner_voice_name", activePartnerVoice);
        formData.append("partner_voices_json", JSON.stringify(translatePartnerVoices));

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/translate`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        const data = await res.json();
        if (res.status === 429 || data?.code === "quota_exceeded") {
          setIsTranslating(false);
          setErrorBanner(
            formatTranslateNotice(translatePartnerLang, {
              bo: "དེ་རིང་གི་བེད་སྤྱོད་ཚད་གཞི་རྫོགས་སོང་། སང་ཉིན་བསྐྱར་དུ་ཚོད་ལྟ་གནང་རོགས།",
              en:
                data?.error ||
                "You have reached your daily AI Tutor usage limit. Please try again after 00:00 UTC.",
              zh: "今日使用额度已达上限，请明天再试。",
              ne: "आजको प्रयोग सीमा सकिएको छ। कृपया भोलि पुनः प्रयास गर्नुहोस्।",
            })
          );
          return;
        }
        if (!res.ok) {
          throw new Error(data?.error || "Could not translate right now. Please try again.");
        }

        if (data?.empty_speech || !data?.translation) {
          setIsTranslating(false);
          if (data?.debug?.reason === "silent_mic") {
            setSettingsOpen(true);
            setErrorBanner(
              formatTranslateNotice(translatePartnerLang, {
                bo: "སྐད་སྒྲ་གང་ཡང་ཐོས་མ་སོང་། སྒྲིག་འགོད་ནང་སྐད་ལེན་འདེམས་རོགས།",
                en: "No voice was detected. Open settings to select your active microphone.",
                zh: "未检测到声音，请在设置中选择麦克风。",
                ne: "कुनै आवाज सुनिएन। कृपया सेटिङमा सक्रिय माइक्रोफोन छान्नुहोस्।",
              })
            );
          } else {
            setErrorBanner(
              formatTranslateNotice(translatePartnerLang, {
                bo: "སྐད་ཆ་གསལ་པོ་ཐོས་མ་སོང་། སྐར་ཆ་ ༡–༣ རིང་གསལ་པོར་གསུངས་ནས་བསྐྱར་དུ་ཚོད་ལྟ་གནང་རོགས།",
                en: "No speech detected. Please speak clearly for 1–3 seconds and try again.",
                zh: "未检测到语音，请清晰说话 1–3 秒后重试。",
                ne: "बोली सुनिएन। कृपया १–३ सेकेन्ड स्पष्ट रूपमा बोलेर पुनः प्रयास गर्नुहोस्।",
              })
            );
          }
          return;
        }

        const tr = data.translation;
        const resolvedDirectPair: DirectPairId | null = isDirectPairId(tr.pair)
          ? tr.pair
          : directPairReq;
        const resolvedPartner: PartnerLang = resolvedDirectPair
          ? DIRECT_PAIRS_META[resolvedDirectPair].langB
          : isPartnerLang(tr.partner_lang)
          ? tr.partner_lang
          : autoDetectedPartnerLang;
        if (translatePartnerLang === "auto" && isPartnerLang(tr.partner_lang)) {
          setAutoDetectedPartnerLang(tr.partner_lang);
        }
        const dir: TranslateDir =
          typeof tr.direction === "string" && tr.direction.trim()
            ? tr.direction.trim()
            : resolvedDirectPair
            ? tr.target_lang === DIRECT_PAIRS_META[resolvedDirectPair].langB
              ? `${DIRECT_PAIRS_META[resolvedDirectPair].langA}_to_${DIRECT_PAIRS_META[resolvedDirectPair].langB}`
              : `${DIRECT_PAIRS_META[resolvedDirectPair].langB}_to_${DIRECT_PAIRS_META[resolvedDirectPair].langA}`
            : tr.target_lang === "bo"
            ? `${resolvedPartner}_to_bo`
            : `bo_to_${resolvedPartner}`;
        const assistantId: string = tr.id || plannedAssistantId;
        const spokenLang: "bo" | PartnerLang = resolvedDirectPair
          ? isPartnerLang(tr.spoken_lang)
            ? tr.spoken_lang
            : isPartnerLang(tr.target_lang)
            ? tr.target_lang
            : DIRECT_PAIRS_META[resolvedDirectPair].langB
          : tr.spoken_lang === "bo" || tr.target_lang === "bo"
          ? "bo"
          : isPartnerLang(tr.spoken_lang)
          ? tr.spoken_lang
          : resolvedPartner;
        const partnerText: string = resolvedDirectPair
          ? (tr.english || "").trim()
          : (tr.partner_text || tr.english || "").trim();
        const spokenText: string =
          (tr.spoken_text || "").trim() ||
          (resolvedDirectPair
            ? spokenLang === DIRECT_PAIRS_META[resolvedDirectPair].langB
              ? tr.tibetan || ""
              : partnerText
            : spokenLang === "bo"
            ? tr.tibetan || ""
            : partnerText);

        const assistantMsg: ChatMessage = {
          id: assistantId,
          role: "assistant",
          msgMode: "translate",
          translateDirection: dir,
          inputKind: dir,
          partnerLang: resolvedPartner,
          partnerPhonetic: (tr.partner_phonetic || (resolvedDirectPair ? tr.phonetic : "") || "").trim(),
          tibetan: tr.tibetan || "",
          phonetic: tr.phonetic || "",
          english: partnerText,
          words: Array.isArray(tr.words) ? tr.words : [],
        };

        updateModeMessages("translate", (prev) => {
          const next = [...prev];
          if (isVoice) {
            next.push({
              id: tr.lead_id || leadId,
              role: "user",
              msgMode: "translate",
              tibetan: tr.source_text || "",
              phonetic: tr.source_phonetic || "",
              isVoice: true,
              inputKind: "speech",
            });
          }
          next.push(assistantMsg);
          return next;
        });

        setIsTranslating(false);
        refreshConversations();

        if (translateAutoSpeak && spokenText) {
          const inlineB64: string = typeof tr.audio_base64 === "string" ? tr.audio_base64.trim() : "";
          const inlineMime: string =
            typeof tr.audio_mime === "string" && tr.audio_mime.trim()
              ? tr.audio_mime.trim()
              : "audio/mpeg";
          if (inlineB64) {
            try {
              const binStr = atob(inlineB64);
              const bytes = new Uint8Array(binStr.length);
              for (let i = 0; i < binStr.length; i++) {
                bytes[i] = binStr.charCodeAt(i);
              }
              const blob = new Blob([bytes], { type: inlineMime });
              const blobUrl = URL.createObjectURL(blob);
              const activeVoiceForLang =
                spokenLang === "bo"
                  ? translateVoiceName
                  : spokenLang === "en"
                  ? translateEnglishVoiceName
                  : translatePartnerVoices[spokenLang] || "";
              const cacheKey = `${spokenLang}:${dialect}:${translateVoiceGender}:${activeVoiceForLang}:${spokenText.trim()}`;
              ttsCacheRef.current.set(cacheKey, blobUrl);
              ttsBlobCacheRef.current.set(cacheKey, blob);
              stopPlayback();
              const myReqId = ++ttsReqIdRef.current;
              const playTag = `${assistantId}:${spokenLang}:norm`;
              await playAudioPayload(myReqId, blobUrl, blob, playTag, NORMAL_PLAYBACK_RATE, {
                isAutoPlay: true,
                msgId: assistantId,
                targetMode: "translate",
              });
            } catch {
              speakTibetan(assistantId, spokenText, {
                language: spokenLang,
                slow: false,
                isAutoPlay: true,
                msgId: assistantId,
                targetMode: "translate",
              });
            }
          } else {
            speakTibetan(assistantId, spokenText, {
              language: spokenLang,
              slow: false,
              isAutoPlay: true,
              msgId: assistantId,
              targetMode: "translate",
            });
          }
        }
      } catch (err: unknown) {
        setIsTranslating(false);
        setErrorBanner(
          formatTranslateNotice(translatePartnerLang, {
            bo: "སྐད་སྒྱུར་བྱེད་ཐུབ་མ་སོང་། བསྐྱར་དུ་ཚོད་ལྟ་གནང་རོགས།",
            en: err instanceof Error ? err.message : "Translation failed. Please try again.",
            zh: "翻译失败，请重试。",
            ne: "अनुवाद गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।",
          })
        );
      }
    },
    [
      isTranslating,
      getToken,
      dialect,
      translateAutoSpeak,
      translateVoiceGender,
      translateVoiceName,
      translateEnglishVoiceName,
      translatePartnerLang,
      autoDetectedPartnerLang,
      translateChineseScript,
      translatePartnerVoices,
      playAudioPayload,
      stopPlayback,
      speakTibetan,
      updateModeMessages,
      refreshConversations,
    ]
  );

  // ============================================================================
  // SPEECH RECOGNITION (STT) & RAW-AUDIO PRONUNCIATION EVALUATION
  // ============================================================================
  const transcribeAudioBlob = useCallback(
    async (blob: Blob, mimeType: string) => {
      setIsTranscribing(true);
      setErrorBanner(null);

      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");

        const ext = mimeType.includes("mp4")
          ? "mp4"
          : mimeType.includes("ogg")
          ? "ogg"
          : "webm";

        const lastAssistant = [...(threadsRef.current[mode] || [])]
          .reverse()
          .find((m) => m.role === "assistant");
        const contextHint = lastAssistant
          ? `${lastAssistant.tibetan} (${lastAssistant.english || ""})`
          : "";

        const formData = new FormData();
        formData.append("audio", blob, `recording.${ext}`);
        formData.append("language", "bo");
        formData.append("dialect", dialect);
        if (contextHint) formData.append("context_hint", contextHint);
        formData.append("conversation_id", convIdsRef.current[mode] || "");
        formData.append("mode", mode);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/stt`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        const data = await res.json();
        if (res.status === 429 || data?.code === "quota_exceeded") {
          setIsTranscribing(false);
          setErrorBanner(
            data?.error ||
              "You have reached your daily AI Tutor usage limit. Please try again after 00:00 UTC."
          );
          return;
        }
        if (!res.ok) {
          throw new Error(
            data?.error || "Could not recognize speech. Please try again or type below."
          );
        }

        const transcript = (data?.transcript || "").trim();
        setIsTranscribing(false);

        if (!transcript) {
          if (data?.debug?.reason === "silent_mic") {
            setSettingsOpen(true);
            setErrorBanner(
              "No voice was detected. Open Tutor settings to select your active microphone, or type below."
            );
          } else {
            setErrorBanner(
              "No speech detected. Try speaking clearly for 1–3 seconds, or type below."
            );
          }
          return;
        }

        if (autoSendVoice) {
          await sendTurn(transcript, "speech");
        } else {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      } catch (err: unknown) {
        setIsTranscribing(false);
        setErrorBanner(
          err instanceof Error
            ? err.message
            : "Could not recognize speech. You can type below instead."
        );
      }
    },
    [getToken, mode, dialect, autoSendVoice, sendTurn]
  );

  const sendVoiceChatTurn = useCallback(
    async (blob: Blob, mimeType: string) => {
      if (isSending || isTranscribing) return;

      const targetMode = mode;
      const modeHistory = threadsRef.current[targetMode] || [];
      setErrorBanner(null);
      setActiveGloss(null);

      const myChatId = ++chatReqIdRef.current;
      if (chatAbortRef.current) chatAbortRef.current.abort();
      const controller = new AbortController();
      chatAbortRef.current = controller;

      const leadMsgId = makeMessageId("u");
      const plannedAssistantId = makeMessageId("a");
      const activeConvId = convIdsRef.current[targetMode] || makeConversationId(targetMode);

      const historyPayload = modeHistory
        .filter((m) => m.role !== "context")
        .map((m) => ({
          role: m.role,
          text: m.role === "assistant" ? `${m.tibetan} (${m.english || ""})` : m.tibetan,
        }));

      const lessonSuggestionsShown = Object.values(threadsRef.current)
        .flat()
        .filter((m) => m.role === "assistant" && m.lessonSuggestion).length;

      setIsSending(true);
      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");

        const ext = mimeType.includes("mp4")
          ? "mp4"
          : mimeType.includes("ogg")
          ? "ogg"
          : "webm";

        const formData = new FormData();
        formData.append("audio", blob, `recording.${ext}`);
        formData.append("conversation_id", activeConvId);
        formData.append("lead_message_id", leadMsgId);
        formData.append("assistant_message_id", plannedAssistantId);
        formData.append("level", level);
        formData.append("mode", targetMode);
        formData.append("submode", tutorSubtab === "ask" ? "ask" : "");
        formData.append("dialect", dialect);
        formData.append(
          "settings",
          JSON.stringify({ gloss: showGloss, phonetics: showPhonetics, speed })
        );
        formData.append("history", JSON.stringify(historyPayload));
        formData.append("saved_words", JSON.stringify(Array.from(savedWordKeys).slice(0, 20)));
        formData.append("lesson_suggestions_shown", String(lessonSuggestionsShown));
        formData.append("include_audio", autoPlayTts ? "true" : "false");
        formData.append("voice_gender", voiceGender);
        formData.append("tibetan_voice_name", voiceName);
        formData.append("english_voice_name", englishVoiceName);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/chat-voice`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
          signal: controller.signal,
        });

        // Zero-downtime fallback if backend hasn't deployed /api/ai/chat-voice yet
        if (res.status === 404 || res.status === 405) {
          setIsSending(false);
          await transcribeAudioBlob(blob, mimeType);
          return;
        }

        const data = await res.json();
        if (myChatId !== chatReqIdRef.current) return;

        if (res.status === 429 || data?.code === "quota_exceeded") {
          setIsSending(false);
          setErrorBanner(
            data?.error ||
              "You have reached your daily AI Tutor usage limit. Please try again after 00:00 UTC."
          );
          return;
        }

        if (!res.ok) {
          throw new Error(
            data?.error || "The AI Tutor could not respond right now. Please try again."
          );
        }

        if (data?.empty_speech || !data?.reply) {
          setIsSending(false);
          if (data?.debug?.reason === "silent_mic") {
            setSettingsOpen(true);
            setErrorBanner(
              "No voice was detected. Open Tutor settings to select your active microphone, or type below."
            );
          } else {
            setErrorBanner(
              "No speech detected. Try speaking clearly for 1–3 seconds, or type below."
            );
          }
          return;
        }

        const reply = data.reply;
        const assistantId = reply.id || plannedAssistantId;
        const userTranscript = (data.user_transcript || "").trim();
        const replyStyle: "tibetan" | "explanation" =
          reply.reply_style === "explanation" || tutorSubtab === "ask"
            ? "explanation"
            : "tibetan";

        const userMsg: ChatMessage = {
          id: data.lead_id || leadMsgId,
          role: "user",
          msgMode: targetMode,
          tibetan: userTranscript,
          isVoice: true,
          inputKind: "speech",
        };
        const assistantMessage: ChatMessage = {
          id: assistantId,
          role: "assistant",
          msgMode: targetMode,
          replyStyle,
          tibetan: reply.tibetan || "",
          phonetic: reply.phonetic || "",
          english: reply.english || "",
          words: Array.isArray(reply.words) ? reply.words : [],
          feedback: reply.feedback || null,
          suggestedReplies: Array.isArray(reply.suggested_replies)
            ? reply.suggested_replies
            : [],
          lessonSuggestion: reply.lesson_suggestion || null,
        };

        updateModeMessages(targetMode, (prev) => [...prev, userMsg, assistantMessage]);
        setIsSending(false);
        refreshConversations();

        if (autoPlayTts) {
          const spokenLang: "en" | "bo" =
            reply.spoken_lang === "en" || replyStyle === "explanation" ? "en" : "bo";
          const spokenText: string =
            (reply.spoken_text || "").trim() ||
            (spokenLang === "en" ? assistantMessage.english : assistantMessage.tibetan);
          if (spokenText) {
            const inlineB64: string =
              typeof reply.audio_base64 === "string" ? reply.audio_base64.trim() : "";
            const inlineMime: string =
              typeof reply.audio_mime === "string" && reply.audio_mime.trim()
                ? reply.audio_mime.trim()
                : "audio/mpeg";
            if (inlineB64) {
              try {
                const binStr = atob(inlineB64);
                const bytes = new Uint8Array(binStr.length);
                for (let i = 0; i < binStr.length; i++) {
                  bytes[i] = binStr.charCodeAt(i);
                }
                const audioBlob = new Blob([bytes], { type: inlineMime });
                const blobUrl = URL.createObjectURL(audioBlob);
                const activeVoiceForLang =
                  spokenLang === "en" ? englishVoiceName : voiceName;
                const cacheKey = `${spokenLang}:${dialect}:${voiceGender}:${activeVoiceForLang}:${spokenText.trim()}`;
                ttsCacheRef.current.set(cacheKey, blobUrl);
                ttsBlobCacheRef.current.set(cacheKey, audioBlob);
                stopPlayback();
                const myReqId = ++ttsReqIdRef.current;
                const playTag = `${assistantId}:${spokenLang}:norm`;
                await playAudioPayload(myReqId, blobUrl, audioBlob, playTag, NORMAL_PLAYBACK_RATE, {
                  isAutoPlay: true,
                  msgId: assistantId,
                  targetMode,
                });
              } catch {
                speakTibetan(assistantId, spokenText, {
                  language: spokenLang,
                  slow: false,
                  isAutoPlay: true,
                  msgId: assistantId,
                  targetMode,
                });
              }
            } else {
              speakTibetan(assistantId, spokenText, {
                language: spokenLang,
                slow: false,
                isAutoPlay: true,
                msgId: assistantId,
                targetMode,
              });
            }
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        if (myChatId === chatReqIdRef.current) {
          setIsSending(false);
          setErrorBanner(
            err instanceof Error ? err.message : "Could not reach the AI Tutor."
          );
        }
      }
    },
    [
      isSending,
      isTranscribing,
      mode,
      getToken,
      level,
      tutorSubtab,
      dialect,
      showGloss,
      showPhonetics,
      speed,
      savedWordKeys,
      autoPlayTts,
      voiceGender,
      voiceName,
      englishVoiceName,
      transcribeAudioBlob,
      updateModeMessages,
      refreshConversations,
      stopPlayback,
      playAudioPayload,
      speakTibetan,
    ]
  );

  const evaluateRepeatAfterMe = useCallback(
    async (
      msgId: string,
      targetText: string,
      targetMode: ModeId,
      blob: Blob,
      mimeType: string
    ) => {
      setEvaluatingMsgId(msgId);
      setErrorBanner(null);

      try {
        const token = await getToken();
        if (!token) throw new Error("Authentication unavailable.");

        const ext = mimeType.includes("mp4")
          ? "mp4"
          : mimeType.includes("ogg")
          ? "ogg"
          : "webm";

        const formData = new FormData();
        formData.append("audio", blob, `repeat.${ext}`);
        formData.append("target_text", targetText);
        formData.append("level", level);
        formData.append("dialect", dialect);
        formData.append("mode", targetMode);
        formData.append("conversation_id", convIdsRef.current[targetMode] || "");
        formData.append("message_id", msgId);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ai/evaluate-reading`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          }
        );

        const data = await res.json();
        if (res.status === 429 || data?.code === "quota_exceeded") {
          setEvaluatingMsgId(null);
          setErrorBanner(
            data?.error ||
              "You have reached your daily AI Tutor usage limit. Please try again after 00:00 UTC."
          );
          return;
        }
        if (!res.ok) {
          throw new Error(
            data?.error || "Could not evaluate your speech right now. Please try again."
          );
        }

        const fb: SpeechFeedback | null = data?.feedback
          ? {
              status: data.feedback.status === "needs_work" ? "needs_work" : "good",
              message: data.feedback.message || "",
            }
          : null;
        const evalObj: ReadingEvaluation | null = data?.evaluation || null;

        updateModeMessages(targetMode, (prev) =>
          prev.map((m) =>
            m.id === msgId ? { ...m, feedback: fb, evaluation: evalObj } : m
          )
        );
        setEvaluatingMsgId(null);
      } catch (err: unknown) {
        setEvaluatingMsgId(null);
        setErrorBanner(
          err instanceof Error ? err.message : "Speech evaluation failed."
        );
      }
    },
    [getToken, level, dialect, updateModeMessages]
  );

  const startRecording = async (
    repeatTarget?: { msgId: string; text: string },
    translateDir?: TranslateRecordDir
  ) => {
    if (isRecording || isTranscribing || isTranslating || isSending || evaluatingMsgId) return;

    liveTranscriber.stopListening();
    setErrorBanner(null);
    stopPlayback();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setErrorBanner(
        mode === "translate" || Boolean(translateDir)
          ? formatTranslateNotice(translatePartnerLang, {
              bo: "བཤེར་ཆས་འདིའི་ནང་སྐད་ལེན་བེད་སྤྱོད་བྱེད་མི་ཐུབ།",
              en: "Microphone access is not supported on this browser.",
              zh: "当前浏览器不支持麦克风访问。",
              ne: "यो ब्राउजरमा माइक्रोफोन सुविधा उपलब्ध छैन।",
            })
          : "Microphone access is not supported on this browser. Please type below."
      );
      return;
    }

    let resolvedTarget = repeatTarget
      ? { ...repeatTarget, targetMode: mode }
      : null;

    try {
      const audioConstraints: MediaTrackConstraints = selectedMicId
        ? {
            deviceId: { exact: selectedMicId },
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          }
        : {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
      });
      mediaStreamRef.current = stream;
      recordTargetRef.current = resolvedTarget;
      translateRecordDirRef.current = translateDir ?? null;
      setRecordingForMsgId(resolvedTarget?.msgId ?? null);
      setTranslateRecordDir(translateDir ?? null);
      refreshMicrophones();

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteTimeDomainData(dataArr);
            let sum = 0;
            for (let i = 0; i < dataArr.length; i++) {
              const v = (dataArr[i] - 128) / 128;
              sum += v * v;
            }
            setMicLevel(Math.min(100, Math.round(Math.sqrt(sum / dataArr.length) * 420)));
            rafMeterRef.current = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {}

      const candidateTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const supportedMime =
        typeof MediaRecorder !== "undefined"
          ? candidateTypes.find((t) => MediaRecorder.isTypeSupported(t)) || ""
          : "";

      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      const activeMime = recorder.mimeType || supportedMime || "audio/webm";
      recordedChunksRef.current = [];
      cancelRecordRef.current = false;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const wasCancelled = cancelRecordRef.current;
        const chunks = recordedChunksRef.current;
        const targetSnap = recordTargetRef.current;
        const transDirSnap = translateRecordDirRef.current;
        cleanupRecorder();
        if (!wasCancelled && chunks.length > 0) {
          const blob = new Blob(chunks, { type: activeMime });
          if (transDirSnap) {
            sendTranslate({ blob, mimeType: activeMime, direction: transDirSnap });
          } else if (targetSnap) {
            evaluateRepeatAfterMe(
              targetSnap.msgId,
              targetSnap.text,
              targetSnap.targetMode,
              blob,
              activeMime
            );
          } else if (autoSendVoice) {
            sendVoiceChatTurn(blob, activeMime);
          } else {
            transcribeAudioBlob(blob, activeMime);
          }
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(1000);
      setIsRecording(true);
      setRecordSeconds(0);

      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err: unknown) {
      cleanupRecorder();
      const errName = err instanceof Error ? err.name : "";
      const isTrRec = mode === "translate" || Boolean(translateDir);
      if (isTrRec) {
        setErrorBanner(
          errName === "NotAllowedError"
            ? formatTranslateNotice(translatePartnerLang, {
                bo: "སྐད་ལེན་ཆོག་མཆན་མ་ཐོབ། བཤེར་ཆས་སྒྲིག་འགོད་ནང་སྐད་ལེན་ཆོག་མཆན་ཕྱེ་རོགས།",
                en: "Microphone permission was denied. Enable mic access in browser settings.",
                zh: "麦克风权限被拒绝，请在浏览器设置中开启麦克风。",
                ne: "माइक्रोफोन अनुमति अस्वीकार गरियो। कृपया ब्राउजर सेटिङमा माइक्रोफोन खोल्नुहोस्।",
              })
            : formatTranslateNotice(translatePartnerLang, {
                bo: "སྐད་ལེན་འགོ་འཛུགས་ཐུབ་མ་སོང་། སྒྲིག་འགོད་ནང་སྐད་ལེན་བདམས་ནས་ཚོད་ལྟ་གནང་རོགས།",
                en: "Could not start recording. Open settings to pick a valid microphone.",
                zh: "无法开始录音，请在设置中选择有效麦克风。",
                ne: "रेकर्डिङ सुरु गर्न सकिएन। सेटिङमा सही माइक्रोफोन छान्नुहोस्।",
              })
        );
      } else {
        setErrorBanner(
          errName === "NotAllowedError"
            ? "Microphone permission was denied. Enable mic access or type below."
            : "Could not start recording. Open Tutor settings to pick a valid microphone."
        );
      }
    }
  };

  const stopRecording = (cancel = false) => {
    if (
      !cancel &&
      ((translateRecordDirRef.current && translateAutoSpeak) ||
        (!translateRecordDirRef.current && autoPlayTts))
    ) {
      unlockPersistentAudio();
    }
    cancelRecordRef.current = cancel;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecorder();
    }
  };

  const handleUrlModeParam = useCallback(
    (targetMode: ModeId) => {
      urlModeOverrideRef.current = targetMode;
      liveTranscriber.stopListening();
      stopPlayback();
      setMode(targetMode);
      setActiveGloss(null);
      setErrorBanner(null);
      setCustomReadOpen(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [liveTranscriber.stopListening, stopPlayback]
  );

  // ============================================================================
  // GUARD & DERIVED VALUES
  // ============================================================================
  if (isChecking) return <div className="min-h-[60vh] bg-paper" />;
  if (!isDevUnlocked) return null;

  const activeDirectPair: DirectPairId | null = isDirectPairId(translatePartnerLang)
    ? translatePartnerLang
    : null;
  const isDirectMode = activeDirectPair !== null;
  const activeDirectMeta = activeDirectPair ? DIRECT_PAIRS_META[activeDirectPair] : null;
  const effectivePartnerLang: PartnerLang =
    translatePartnerLang === "auto"
      ? autoDetectedPartnerLang
      : isDirectPairId(translatePartnerLang)
      ? DIRECT_PAIRS_META[translatePartnerLang].langB
      : translatePartnerLang;
  const activePartnerCfg = PARTNER_LANGS[effectivePartnerLang] || PARTNER_LANGS.en;
  const activePartnerVoiceList =
    availablePartnerVoices[effectivePartnerLang] ||
    DEFAULT_PARTNER_VOICES[effectivePartnerLang] ||
    DEFAULT_ENGLISH_VOICES;
  const currentLevel = LEVEL_MAP[level];
  const currentMode = MODE_MAP[mode];
  const isRecommendedMode = currentLevel.recommendedModes.includes(mode);
  const starterCards =
    mode === "translate"
      ? activePartnerCfg.starterCards
      : TUTOR_STARTER_CARDS[tutorSubtab][currentLevel.tierIndex];
  const activeInputKindObj =
    INPUT_KIND_CYCLE.find((k) => k.id === inputKind) || INPUT_KIND_CYCLE[0];
  const learnerFirstName = user?.firstName || "Scholar";
  const hasActiveConversation =
    mode === "translate" && translatorSubMode === "live"
      ? liveTranscriber.utterances.length > 0
      : activeMessages.length > 0;
  const showFullDeeperGrid = (!isNative && !hasActiveConversation) || deeperExpanded;

  const activeDialectGroup = dialectGroupOf(dialect);
  const dialectVoices = availableVoices.filter((v) => v.dialect === activeDialectGroup);

  const modeConversations = savedConversations.filter(
    (c) => normalizeModeId(c.mode) === mode
  );
  const filteredHistory = modeConversations;

  const inputPlaceholder = activeInputKindObj.placeholder;

  const cycleInputKind = () => {
    const idx = INPUT_KIND_CYCLE.findIndex((k) => k.id === inputKind);
    setInputKind(INPUT_KIND_CYCLE[(idx + 1) % INPUT_KIND_CYCLE.length].id);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleStarterClick = (card: StarterCard) => {
    if (mode === "translate") {
      if (translateAutoSpeak) unlockPersistentAudio();
      sendTranslate({
        text: card.tibetan || card.english,
        direction: card.tibetan ? "bo_to_partner" : "partner_to_bo",
      });
      return;
    }
    if (autoPlayTts) unlockPersistentAudio();
    if (tutorSubtab === "ask") {
      sendTurn(card.english, "english", { submode: "ask" });
      return;
    }
    if (tutorSubtab === "scenes") {
      sendTurn(
        `Start a ${currentLevel.label} role-play scene: ${card.tibetan} (${card.english}). Open in character with the first line.`,
        "english",
        {
          submode: "scene",
          contextBanner: {
            tibetan: card.tibetan,
            english: `Scene · ${card.english}`,
          },
        }
      );
      return;
    }
    if (tutorSubtab === "read") {
      const isDrill = /drill|pronounce/i.test(card.english);
      sendTurn(
        isDrill
          ? `Give me a focused ${currentLevel.label} pronunciation practice phrase for: ${card.tibetan} (${card.english}), with a short tip on what sound to watch.`
          : `Provide a ${currentLevel.label} Tibetan reading passage for: ${card.tibetan} (${card.english}). Include every word in words[] for tap-to-gloss.`,
        "english",
        {
          submode: isDrill ? "pronounce" : "read",
          contextBanner: {
            tibetan: card.tibetan,
            english: `${isDrill ? "Pronunciation" : "Reading"} · ${card.english}`,
          },
        }
      );
      return;
    }
    sendTurn(card.tibetan || card.english, card.tibetan ? "tibetan" : "english", {
      phonetic: card.phonetic,
      english: card.english,
    });
  };

  return (
    <div
      className={`flex flex-col h-full bg-paper text-ink ${
        isNative ? "pt-safe" : ""
      }`}
    >
      <Suspense fallback={null}>
        <UrlModeSync onModeParam={handleUrlModeParam} />
      </Suspense>
      {/* ====================================================================
          1. TOP HEADER BAR (UNIFIED SINGLE ROW FOR TRANSLATOR, 2-ROW FOR TUTOR)
      ==================================================================== */}
      {mode === "translate" ? (
        <div className="shrink-0 relative z-20 px-2 sm:px-5 py-2 border-b border-border-subtle">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-1 sm:gap-2 min-w-0">
            {/* Left: Mobile Back button + Desktop-only compact title */}
            <div className="flex items-center gap-1.5 shrink-0 min-w-0">
              {isNative && (
                <Link
                  href="/dashboard"
                  aria-label="Back to Dashboard"
                  title="Back to Dashboard"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-surface border border-border-subtle hover:border-ink text-ink flex items-center justify-center shrink-0 transition-colors shadow-2xs"
                >
                  <ArrowLeft size={15} />
                </Link>
              )}
              <div className="hidden lg:flex items-center gap-1.5 shrink-0">
                <span
                  lang="bo"
                  className="font-tibetan text-base text-brand-dark leading-[1.6] whitespace-nowrap"
                >
                  སྐད་སྒྱུར།
                </span>
                <h1 className="font-serif font-semibold text-lg text-ink leading-tight whitespace-nowrap">
                  AI Translator
                </h1>
                {healthReady === true && (
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      ttsReady === false ? "bg-amber-400" : "bg-emerald-500"
                    }`}
                    title={
                      ttsReady === false
                        ? "Ready (Voice synthesis key not configured)"
                        : "AI & Voice Ready"
                    }
                  />
                )}
                {healthReady === false && (
                  <span
                    className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                    title="AI Unavailable"
                  />
                )}
              </div>
            </div>

            {/* Center: Mode Switcher (Live Text | Voice + AI) + Explicit Pair Selector */}
            <div className="flex items-center justify-center gap-1 sm:gap-1.5 min-w-0 flex-1">
              <div className="inline-flex items-center bg-surface border border-border-subtle rounded-full p-0.5 shadow-2xs shrink-0">
                <button
                  type="button"
                  onClick={() => handleTranslatorSubModeChange("live")}
                  className={`inline-flex items-center gap-1 px-2 sm:px-3 min-h-[34px] rounded-full text-[11px] sm:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    translatorSubMode === "live"
                      ? "bg-brand text-ink shadow-2xs"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Radio
                    size={12}
                    className={`shrink-0 ${
                      liveTranscriber.status === "listening" ? "animate-pulse text-emerald-700" : ""
                    }`}
                  />
                  <span className="sm:hidden">Live</span>
                  <span className="hidden sm:inline">Live Text</span>
                  {liveTranscriber.status === "listening" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleTranslatorSubModeChange("voice")}
                  className={`inline-flex items-center gap-1 px-2 sm:px-3 min-h-[34px] rounded-full text-[11px] sm:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    translatorSubMode === "voice"
                      ? "bg-ink text-white shadow-2xs"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Volume2 size={12} className="shrink-0" />
                  <span className="sm:hidden">Voice</span>
                  <span className="hidden sm:inline">Voice + AI</span>
                </button>
              </div>

              <div className="inline-flex items-center bg-surface border border-border-subtle rounded-full p-0.5 shadow-2xs min-w-0 max-w-full">
                <select
                  value={translatePartnerLang}
                  onChange={(e) => {
                    const nextLang = e.target.value;
                    if (isPartnerLangPref(nextLang)) {
                      setTranslatePartnerLang(nextLang);
                      setActiveGloss(null);
                    }
                  }}
                  aria-label="Choose translation language pair"
                  className="bg-transparent hover:bg-paper rounded-full pl-2 pr-1 py-1 text-[11px] sm:text-xs font-bold text-ink focus:outline-none cursor-pointer min-w-0 max-w-[125px] sm:max-w-[235px] truncate"
                >
                  <option value="auto">✨ Auto · བོད་སྐད། Tibetan – All 8</option>
                  {PARTNER_LANG_ORDER.map((pl) => {
                    const cfg = PARTNER_LANGS[pl];
                    const partnerLabel =
                      cfg.native !== cfg.name ? `${cfg.native} ${cfg.name}` : cfg.name;
                    return (
                      <option key={pl} value={pl}>
                        བོད་སྐད། Tibetan – {partnerLabel}
                      </option>
                    );
                  })}
                  <optgroup label="Direct (Ultra-Fast)">
                    <option value="en_zh">{DIRECT_PAIRS_META.en_zh.optionLabel}</option>
                    <option value="en_ne">{DIRECT_PAIRS_META.en_ne.optionLabel}</option>
                    <option value="ne_zh">{DIRECT_PAIRS_META.ne_zh.optionLabel}</option>
                  </optgroup>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setTranslateDirectionMode((prev) =>
                      prev === "auto"
                        ? "bo_to_partner"
                        : prev === "bo_to_partner" || prev === "bo_to_en"
                        ? "partner_to_bo"
                        : "auto"
                    )
                  }
                  title={
                    activeDirectPair === "en_zh"
                      ? "Cycle direction: Auto ↔ / EN → 中文 / 中文 → EN"
                      : activeDirectPair === "en_ne"
                      ? "Cycle direction: Auto ↔ / EN → नेपाली / नेपाली → EN"
                      : activeDirectPair === "ne_zh"
                      ? "Cycle direction: Auto ↔ / नेपाली → 中文 / 中文 → नेपाली"
                      : "Cycle direction: Auto ↔ / Tibetan → Partner / Partner → Tibetan"
                  }
                  aria-label="Cycle translation direction"
                  className="px-1.5 sm:px-2 min-h-[28px] rounded-full bg-brand-light hover:bg-brand text-ink text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center justify-center shrink-0"
                >
                  {translateDirectionMode === "bo_to_partner" ||
                  translateDirectionMode === "bo_to_en"
                    ? "→"
                    : translateDirectionMode === "partner_to_bo" ||
                      translateDirectionMode === "en_to_bo"
                    ? "←"
                    : "⇄"}
                </button>
              </div>
            </div>

            {/* Right: Auto-speak (Voice only) + History + New Session + Settings */}
            <div className="flex items-center gap-1 shrink-0">
              {translatorSubMode === "voice" && (
                <button
                  type="button"
                  onClick={() => setTranslateAutoSpeak((v) => !v)}
                  title={translateAutoSpeak ? "Turn auto-speak off" : "Turn auto-speak on"}
                  aria-label={translateAutoSpeak ? "Turn auto-speak off" : "Turn auto-speak on"}
                  className={`w-7 h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-full border inline-flex items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
                    translateAutoSpeak
                      ? "bg-brand-light border-brand/40 text-ink"
                      : "bg-surface border-border-subtle text-ink-muted"
                  }`}
                >
                  {translateAutoSpeak ? <Volume2 size={13} /> : <VolumeX size={13} />}
                  <span className="hidden md:inline">
                    {translateAutoSpeak ? "Auto-speak" : "Muted"}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  refreshConversations();
                  setHistoryDrawerOpen(true);
                }}
                title="Past conversations"
                aria-label="Past conversations"
                className="w-7 h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-full bg-surface border border-border-subtle hover:border-brand inline-flex items-center justify-center gap-1 text-xs font-semibold text-ink shadow-2xs transition-colors cursor-pointer shrink-0"
              >
                <History size={13} className="text-brand-dark shrink-0" />
                <span className="hidden md:inline">History</span>
                {modeConversations.length > 0 && (
                  <span className="hidden md:inline-block bg-paper border border-border-subtle text-ink-muted font-bold text-[10px] rounded-full px-1.5 py-0.5 leading-none">
                    {modeConversations.length}
                  </span>
                )}
              </button>

              {hasActiveConversation && (
                <button
                  type="button"
                  onClick={() => handleStartNewChat()}
                  title="New Translator session (current session stays saved in History)"
                  aria-label="New Translator session"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-surface border border-border-subtle hover:border-ink text-ink-light hover:text-ink flex items-center justify-center transition-colors shadow-2xs cursor-pointer shrink-0"
                >
                  <Plus size={14} />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  refreshMicrophones();
                  setSettingsOpen((v) => !v);
                }}
                title="Translator settings & voices"
                aria-label="Translator settings & voices"
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center transition-colors shadow-2xs cursor-pointer shrink-0 ${
                  settingsOpen
                    ? "bg-ink text-white border-ink"
                    : "bg-surface border-border-subtle text-ink hover:border-ink"
                }`}
              >
                <Settings size={14} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="shrink-0 relative z-20 px-3 sm:px-6 pb-2.5 border-b border-border-subtle">
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
              {/* Left: Mobile Back button + Tibetan/English Title + Ready status dot */}
              <div className="flex items-center gap-2 shrink-0 min-w-0">
                {isNative && (
                  <Link
                    href="/dashboard"
                    aria-label="Back to Dashboard"
                    title="Back to Dashboard"
                    className="w-8 h-8 rounded-full bg-surface border border-border-subtle hover:border-ink text-ink flex items-center justify-center shrink-0 transition-colors shadow-2xs"
                  >
                    <ArrowLeft size={16} />
                  </Link>
                )}
                <div className="flex flex-col justify-center shrink-0">
                  <span
                    lang="bo"
                    className="font-tibetan text-[13px] sm:text-base text-brand-dark leading-[1.8] whitespace-nowrap"
                  >
                    རིག་ནུས་དགེ་རྒན།
                  </span>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <h1 className="font-serif font-semibold text-base sm:text-2xl text-ink leading-tight whitespace-nowrap shrink-0">
                      AI Tutor
                    </h1>
                    {healthReady === true && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          ttsReady === false ? "bg-amber-400" : "bg-emerald-500"
                        }`}
                        title={
                          ttsReady === false
                            ? "Ready (Voice synthesis key not configured)"
                            : "AI & Voice Ready"
                        }
                      />
                    )}
                    {healthReady === false && (
                      <span
                        className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                        title="AI Unavailable"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Right: History + Saved + Level + New Chat + Settings Gear */}
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    refreshConversations();
                    setHistoryDrawerOpen(true);
                  }}
                  title="Past conversations"
                  className="inline-flex items-center gap-1 sm:gap-1.5 bg-surface border border-border-subtle hover:border-brand rounded-full px-1.5 sm:px-3 py-1 sm:py-1.5 min-h-[32px] text-xs font-semibold text-ink shadow-2xs transition-colors cursor-pointer"
                >
                  <History size={13} className="text-brand-dark shrink-0" />
                  <span className="hidden sm:inline">History</span>
                  {modeConversations.length > 0 && (
                    <span className="bg-paper border border-border-subtle text-ink-muted font-bold text-[10px] rounded-full px-1.5 py-0.5 leading-none">
                      {modeConversations.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSavedDrawerOpen(true)}
                  title="View your saved vocabulary"
                  className="inline-flex items-center gap-1 sm:gap-1.5 bg-surface border border-border-subtle hover:border-brand rounded-full px-1.5 sm:px-3 py-1 sm:py-1.5 min-h-[32px] text-xs font-semibold text-ink shadow-2xs transition-colors cursor-pointer"
                >
                  <Bookmark size={13} className="text-brand-dark shrink-0" />
                  <span className="hidden sm:inline">Saved</span>
                  <span className="bg-brand-light text-brand-dark font-bold text-[10px] rounded-full px-1.5 py-0.5 leading-none">
                    {savedWordItems.length}
                  </span>
                </button>

                <div className="relative inline-flex items-center gap-0.5 sm:gap-1.5 bg-surface border border-border-subtle hover:border-brand rounded-full pl-1 pr-1 sm:pr-2 py-1 min-h-[32px] shadow-2xs transition-colors">
                  <span className="bg-brand text-ink font-bold text-[11px] rounded-full px-1.5 sm:px-2 py-0.5 leading-none pointer-events-none">
                    {currentLevel.badge}
                  </span>
                  <ChevronDown size={13} className="text-ink-muted sm:hidden pointer-events-none" />
                  <select
                    value={level}
                    onChange={(e) => handleLevelChange(e.target.value as LevelId)}
                    aria-label="Select Tibetan proficiency level"
                    className="absolute inset-0 w-full h-full opacity-0 sm:static sm:w-auto sm:h-auto sm:opacity-100 bg-transparent text-xs sm:text-sm font-semibold text-ink focus:outline-none cursor-pointer sm:pr-0.5"
                  >
                    {LEVELS.map((lv) => (
                      <option key={lv.id} value={lv.id}>
                        {lv.label}
                      </option>
                    ))}
                  </select>
                </div>

                {hasActiveConversation && (
                  <button
                    type="button"
                    onClick={() => handleStartNewChat()}
                    title={`New ${currentMode.label} conversation (current chat stays saved in History)`}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface border border-border-subtle hover:border-ink text-ink-light hover:text-ink flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                  >
                    <Plus size={15} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    refreshMicrophones();
                    setSettingsOpen((v) => !v);
                  }}
                  title="Tutor settings & voices"
                  aria-label="Tutor settings & voices"
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition-colors shadow-2xs cursor-pointer ${
                    settingsOpen
                      ? "bg-ink text-white border-ink"
                      : "bg-surface border-border-subtle text-ink hover:border-ink"
                  }`}
                >
                  <Settings size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="shrink-0 px-3 sm:px-6 pt-2 pb-1">
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <div>
                <strong className="text-ink">{currentMode.label}:</strong>{" "}
                {currentMode.tierDescriptions[currentLevel.tierIndex]}.{" "}
                {isRecommendedMode && (
                  <span className="text-brand-dark font-bold ml-1">
                    ● Recommended for you
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    refreshMicrophones();
                    setSettingsOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border-subtle hover:border-brand text-[11px] font-bold text-ink transition-colors cursor-pointer"
                  title="Change Tutor voices"
                >
                  <Settings size={11} className="text-brand-dark" />
                  <span>
                    Voice:{" "}
                    {englishVoiceName || (voiceGender === "male" ? "Charon" : "Kore")}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCustomReadOpen((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-border-subtle hover:border-brand text-[11px] font-bold text-ink cursor-pointer"
                >
                  <FileText size={12} />
                  {customReadOpen ? "Close custom text" : "Paste Tibetan text"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Custom Reading Passage Input Drawer (Tutor Mode) */}
      {mode === "tutor" && customReadOpen && (
        <div className="shrink-0 px-3 sm:px-6 pt-2">
          <div className="max-w-4xl mx-auto bg-surface border border-border-strong rounded-2xl p-4 shadow-sm animate-in fade-in">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1.5">
              Paste any Tibetan passage — we&apos;ll add tap-to-gloss, phonetics &amp; audio
            </label>
            <textarea
              rows={2}
              value={customReadText}
              maxLength={8000}
              onChange={(e) => setCustomReadText(e.target.value)}
              placeholder="བཀྲ་ཤིས་བདེ་ལེགས། ..."
              className="w-full bg-paper/70 border border-border-subtle focus:border-brand rounded-xl p-3 font-tibetan text-2xl leading-[1.8] text-ink outline-none resize-y"
            />
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCustomReadOpen(false)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-ink-muted hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartCustomRead}
                disabled={!customReadText.trim() || isSending}
                className="px-4 py-1.5 rounded-full bg-ink hover:bg-ink-light text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Load &amp; Add Tap-to-Gloss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notices & Error Banners */}
      {(infoNotice || errorBanner) && (
        <div className="shrink-0 px-3 sm:px-6 pt-2 space-y-1.5">
          {infoNotice && (
            <div className="max-w-4xl mx-auto px-4 py-2 rounded-2xl bg-brand-light border border-brand/30 text-ink text-xs font-medium flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                {renderMultilineBilingualNotice(infoNotice)}
              </div>
              <button
                type="button"
                onClick={() => setInfoNotice(null)}
                className="text-ink-muted hover:text-ink shrink-0 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          )}
          {errorBanner && (
            <div className="max-w-4xl mx-auto px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0 flex-1">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  {renderMultilineBilingualNotice(errorBanner)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-rose-600 hover:text-rose-900 shrink-0 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          2. SCROLLABLE STAGE (LIVE TEXT PANEL OR VOICE-TO-VOICE / TUTOR STAGE)
      ==================================================================== */}
      {mode === "translate" && translatorSubMode === "live" ? (
        <LiveTranscriberPanel
          live={liveTranscriber}
          partnerLangPref={translatePartnerLang}
          activePartnerCfg={activePartnerCfg}
          directPair={activeDirectPair}
          directionMode={translateDirectionMode}
          playingKey={playingKey}
          loadingAudioKey={loadingAudioKey}
          onSpeakLine={handleSpeakLiveLine}
        />
      ) : (
      <>
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto">
          {loadingConvId ? (
            <div className="py-16 flex flex-col items-center justify-center text-ink-muted">
              <Loader2 size={26} className="animate-spin text-brand mb-3" />
              <p className="text-xs font-semibold">Loading conversation...</p>
            </div>
          ) : activeMessages.length === 0 ? (
            mode === "translate" ? (
              <div className="min-h-[42vh] flex flex-col items-center justify-center text-center px-4 py-8 animate-in fade-in">
                {activeDirectPair === "en_zh" ? (
                  <>
                    <div
                      lang="zh"
                      className="text-3xl sm:text-4xl font-semibold text-ink leading-snug mb-1.5"
                    >
                      智能语音翻译
                    </div>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-ink mb-2.5">
                      Voice + AI
                    </div>
                    <div
                      lang="zh"
                      className="text-sm sm:text-base text-ink-light mb-2 max-w-md leading-relaxed"
                    >
                      请说英语或中文 — 智能 AI 实时语音翻译、执行语音指令或回答问题。
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      Speak English or Chinese — intelligent AI translates, follows vocal commands, or answers questions.
                    </p>
                  </>
                ) : activeDirectPair === "en_ne" ? (
                  <>
                    <div
                      lang="ne"
                      className="text-3xl sm:text-4xl font-semibold text-ink leading-snug mb-1.5"
                    >
                      आवाज + AI अनुवादक
                    </div>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-ink mb-2.5">
                      Voice + AI
                    </div>
                    <div
                      lang="ne"
                      className="text-sm sm:text-base text-ink-light mb-2 max-w-md leading-relaxed"
                    >
                      नेपाली वा अंग्रेजी बोल्नुहोस् — स्मार्ट AI ले तुरुन्त अनुवाद गर्छ, आवाजको निर्देशन मान्छ वा प्रश्नहरूको जवाफ दिन्छ।
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      Speak English or Nepali — intelligent AI translates, follows vocal commands, or answers questions.
                    </p>
                  </>
                ) : activeDirectPair === "ne_zh" ? (
                  <>
                    <div
                      lang="ne"
                      className="text-2xl sm:text-4xl font-semibold text-ink leading-snug mb-1"
                    >
                      आवाज + AI अनुवादक
                    </div>
                    <div
                      lang="zh"
                      className="text-xl sm:text-2xl font-semibold text-ink leading-snug mb-0.5"
                    >
                      智能语音翻译
                    </div>
                    <div className="font-serif text-xs sm:text-sm font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
                      Voice + AI
                    </div>
                    <div
                      lang="ne"
                      className="text-sm sm:text-base text-ink-light mb-1.5 max-w-md leading-relaxed"
                    >
                      नेपाली वा चिनियाँ बोल्नुहोस् — स्मार्ट AI ले अनुवाद गर्छ, आवाजको निर्देशन मान्छ वा प्रश्नहरूको जवाफ दिन्छ।
                    </div>
                    <div
                      lang="zh"
                      className="text-sm sm:text-base text-ink-light mb-1.5 max-w-md leading-relaxed"
                    >
                      请说尼泊尔语或中文 — 智能 AI 实时语音翻译、执行语音指令或回答问题。
                    </div>
                    <p className="text-[11px] sm:text-xs text-ink-muted max-w-md leading-relaxed">
                      Speak Nepali or Chinese — intelligent AI translates, follows vocal commands, or answers questions.
                    </p>
                  </>
                ) : (
                  <>
                    <div
                      lang="bo"
                      className="font-tibetan text-3xl sm:text-[42px] text-ink leading-[1.85] mb-1"
                    >
                      སྐད་ཐོག་སྐད་སྒྱུར།
                    </div>
                    <div className="font-serif text-xl sm:text-2xl font-semibold text-ink mb-2.5">
                      {activePartnerCfg.voiceTitle}
                    </div>
                    <div
                      lang="bo"
                      className="font-tibetan text-base sm:text-lg text-ink-light leading-[1.9] max-w-md mb-2"
                    >
                      {translatePartnerLang === "auto"
                        ? "བོད་སྐད་དམ་སྐད་ཡིག་བརྒྱད་པོ་གང་རུང་ཤོད་དང་། རིག་ནུས་ཀྱིས་སྐད་སྒྱུར་དང་ངག་ཐོག་བཀའ་མངགས། དྲི་བར་ལན་འདེབས་བཅས་བྱེད་ཐུབ།"
                        : activePartnerCfg.heroTibetan}
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-md leading-relaxed">
                      {activePartnerCfg.heroSubtitle}
                    </p>
                  </>
                )}
              </div>
            ) : (
            <div className="py-3 sm:py-5 animate-in fade-in">
              {/* Greeting Hero (Tutor) */}
              <div className="mb-5">
                <div className="text-xs sm:text-sm text-ink-muted mb-1">
                  Welcome back, {learnerFirstName}
                </div>
                <div
                  lang="bo"
                  className="font-tibetan text-3xl sm:text-[42px] text-ink leading-[1.8]"
                >
                  {currentMode.greetingTib}
                </div>
                <div className="text-base sm:text-lg text-ink-muted">
                  {currentMode.label} &middot; {currentMode.greetingPho}
                </div>
              </div>

              {/* Unified Sub-Tab Pills for Tutor */}
              <div className="inline-flex flex-wrap items-center gap-1 bg-surface border border-border-subtle rounded-full p-1 mb-4">
                {(
                  [
                    { id: "chat", label: "Chat" },
                    { id: "scenes", label: "Scenes" },
                    { id: "read", label: "Read & Drills" },
                    { id: "ask", label: "Questions" },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setTutorSubtab(st.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      tutorSubtab === st.id
                        ? "bg-ink text-white"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Starter Cards Grid (Tutor) */}
              <div className="text-[11px] font-bold uppercase tracking-widest text-ink-muted mb-2.5">
                {tutorSubtab === "scenes"
                  ? "Choose a scene"
                  : tutorSubtab === "read"
                  ? "Pick a drill or passage"
                  : tutorSubtab === "ask"
                  ? "Popular questions"
                  : currentMode.cardsLabel}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {starterCards.map((card, idx) => {
                  const cardPlayKey = `starter_${mode}_${tutorSubtab}_${level}_${idx}`;
                  const isCardPlaying = playingKey === `${cardPlayKey}:bo:norm`;
                  const isCardLoading = loadingAudioKey === `${cardPlayKey}:bo:norm`;
                  const isQuestionCard = tutorSubtab === "ask";

                  return (
                    <div
                      key={`${mode}_${tutorSubtab}_${level}_${idx}`}
                      onClick={() => handleStarterClick(card)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleStarterClick(card);
                        }
                      }}
                      className={`group bg-surface border border-border-subtle hover:border-brand rounded-[18px] p-4 shadow-sm hover:-translate-y-0.5 transition-all flex flex-col gap-1.5 min-h-[132px] cursor-pointer text-left ${
                        isQuestionCard ? "justify-center" : ""
                      }`}
                    >
                      {!isQuestionCard && card.tibetan && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakTibetan(cardPlayKey, card.tibetan, {
                              slow: false,
                              targetMode: mode,
                            });
                          }}
                          title={isCardPlaying ? "Stop audio" : "Listen to phrase"}
                          className={`self-end w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            isCardPlaying
                              ? "bg-brand text-ink"
                              : "bg-brand-light text-ink hover:bg-brand"
                          }`}
                        >
                          {isCardLoading ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : isCardPlaying ? (
                            <Square size={11} fill="currentColor" />
                          ) : (
                            <Play size={12} fill="currentColor" className="ml-0.5" />
                          )}
                        </button>
                      )}

                      {card.tibetan && (
                        <div className="font-tibetan text-[21px] leading-[1.75] text-ink">
                          {card.tibetan}
                        </div>
                      )}

                      {showPhonetics && card.phonetic && (
                        <div className="text-xs sm:text-sm text-ink-light">
                          {card.phonetic}
                        </div>
                      )}

                      {(isQuestionCard || showGloss) && (
                        <div
                          className={
                            isQuestionCard
                              ? "text-[15px] font-medium text-ink leading-snug"
                              : "text-xs sm:text-[13px] text-ink-muted mt-auto pt-1"
                          }
                        >
                          {card.english}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            )
          ) : (
            <div className="space-y-5 pb-4">
              {activeMessages.map((msg, idx) => {
                const isLatestAssistant =
                  msg.role === "assistant" && idx === activeMessages.length - 1;

                if (msg.role === "context") {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-brand-light/70 border border-brand/30 rounded-full px-4 py-1.5 text-xs text-ink">
                        {msg.tibetan && (
                          <span className="font-tibetan text-base leading-[1.5] text-ink">
                            {msg.tibetan}
                          </span>
                        )}
                        {msg.english && (
                          <span className="font-semibold text-ink-light">
                            {msg.english}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }

                if (msg.role === "user") {
                  const hasTib = /[\u0F00-\u0FFF]/.test(msg.tibetan);
                  const hasLat = /[A-Za-z]/.test(msg.tibetan);
                  const pureTib = hasTib && !hasLat;
                  return (
                    <div key={msg.id} className="flex flex-col items-end gap-1">
                      <div className="max-w-[88%] sm:max-w-[75%] bg-ink text-white rounded-[20px] rounded-tr-[4px] px-4 py-3 shadow-sm">
                        <div
                          className={
                            pureTib
                              ? "font-tibetan text-[22px] sm:text-[24px] leading-[1.8] text-white"
                              : "text-sm sm:text-base text-white leading-relaxed"
                          }
                        >
                          {msg.tibetan}
                        </div>
                        {showPhonetics && msg.phonetic && (
                          <div className="text-xs sm:text-sm text-white/80 mt-0.5">
                            {msg.phonetic}
                          </div>
                        )}
                        {showGloss && msg.english && pureTib && (
                          <div className="text-xs text-white/75 mt-0.5">
                            {msg.english}
                          </div>
                        )}
                      </div>
                      {msg.isVoice && (
                        <span className="text-[10px] font-semibold text-ink-muted pr-1">
                          Spoken
                        </span>
                      )}
                    </div>
                  );
                }

                const trDirInfo = parseTranslateDirection(
                  msg.translateDirection || String(msg.inputKind || "")
                );
                const cardPartnerLang: PartnerLang = msg.partnerLang || trDirInfo.partnerLang;
                const cardPartnerCfg = PARTNER_LANGS[cardPartnerLang] || PARTNER_LANGS.en;
                const normKey = `${msg.id}:bo:norm`;
                const slowKey = `${msg.id}:bo:slow`;
                const enPlayKey = `${msg.id}:en:norm`;
                const partnerPlayKey = `${msg.id}:${cardPartnerLang}:norm`;
                const isPlayingNorm = playingKey === normKey;
                const isPlayingSlow = playingKey === slowKey;
                const isPlayingEn = playingKey === enPlayKey;
                const isPlayingPartner = playingKey === partnerPlayKey;
                const isLoadingNorm = loadingAudioKey === normKey;
                const isLoadingSlow = loadingAudioKey === slowKey;
                const isLoadingEn = loadingAudioKey === enPlayKey;
                const isLoadingPartner = loadingAudioKey === partnerPlayKey;
                const isRecordingThis =
                  isRecording && recordingForMsgId === msg.id;
                const isEvaluatingThis = evaluatingMsgId === msg.id;
                const msgModeResolved = msg.msgMode ?? mode;
                const isAskReply = msg.replyStyle === "explanation";
                const isTranslateReply = msgModeResolved === "translate";
                const trIsEnglishPrimary = trDirInfo.isPartnerPrimary;
                const trIsChat = trDirInfo.isChat;

                const bubbleWords = msg.words || [];
                const allSaved =
                  bubbleWords.length > 0 &&
                  bubbleWords.every((w) =>
                    savedWordKeys.has(normalizeWordKey(w.tibetan))
                  );
                const selectedWordForThisMsg =
                  activeGloss && activeGloss.msgId === msg.id
                    ? activeGloss.word
                    : null;
                const selectedWordNorm = selectedWordForThisMsg
                  ? normalizeWordKey(selectedWordForThisMsg.tibetan)
                  : null;
                const isEvalExpanded = Boolean(expandedEvalMsgIds[msg.id]);

                const renderTapToGlossCard = () =>
                  selectedWordForThisMsg ? (
                    <div className="mt-2.5 mb-2 p-3 rounded-xl bg-brand-light/70 border border-brand/40 flex flex-wrap items-center justify-between gap-2.5 animate-in fade-in duration-150">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="font-tibetan text-xl leading-[1.6] text-ink">
                            {selectedWordForThisMsg.tibetan}
                          </span>
                          {selectedWordForThisMsg.phonetic && (
                            <span className="text-xs font-semibold text-ink-light italic">
                              {selectedWordForThisMsg.phonetic}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-ink mt-0.5">
                          {selectedWordForThisMsg.meaning}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            speakTibetan(
                              `word_${msg.id}_${selectedWordNorm}`,
                              selectedWordForThisMsg.tibetan,
                              { targetMode: msg.msgMode ?? mode }
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 min-h-[36px] sm:min-h-0 rounded-full bg-surface border border-border-subtle hover:border-ink text-[11px] font-bold text-ink cursor-pointer"
                        >
                          <Volume2 size={12} /> Hear
                        </button>

                        {selectedWordNorm && savedWordKeys.has(selectedWordNorm) ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 min-h-[36px] sm:min-h-0 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                            <Check size={12} /> Saved
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={savingWordKey === selectedWordNorm}
                            onClick={() =>
                              saveWordsToVocabulary(
                                [selectedWordForThisMsg],
                                msg.id,
                                selectedWordNorm || undefined
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 min-h-[36px] sm:min-h-0 rounded-full bg-ink text-white hover:bg-ink-light text-[11px] font-bold disabled:opacity-50 cursor-pointer"
                          >
                            {savingWordKey === selectedWordNorm ? (
                              <Loader2 size={11} className="animate-spin" />
                            ) : (
                              <Bookmark size={11} />
                            )}
                            Save word
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setActiveGloss(null)}
                          aria-label="Close word gloss"
                          className="p-1 text-ink-muted hover:text-ink cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>
                  ) : null;

                const renderActionPills = (includeRepeatAfterMe: boolean) =>
                  msg.tibetan ? (
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3.5">
                      <button
                        type="button"
                        disabled={isLoadingNorm}
                        onClick={() =>
                          speakTibetan(msg.id, msg.tibetan, {
                            slow: false,
                            msgId: msg.id,
                            targetMode: msg.msgMode ?? mode,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                          isPlayingNorm
                            ? "bg-brand text-ink border-brand"
                            : "bg-paper border-border-subtle text-ink hover:border-ink"
                        }`}
                      >
                        {isLoadingNorm ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : isPlayingNorm ? (
                          <Square size={10} fill="currentColor" />
                        ) : (
                          <Play size={11} fill="currentColor" />
                        )}
                        <span>{isPlayingNorm ? "Stop" : "Play"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isLoadingSlow}
                        onClick={() =>
                          speakTibetan(msg.id, msg.tibetan, {
                            slow: true,
                            msgId: msg.id,
                            targetMode: msg.msgMode ?? mode,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                          isPlayingSlow
                            ? "bg-brand text-ink border-brand"
                            : "bg-paper border-border-subtle text-ink hover:border-ink"
                        }`}
                      >
                        {isLoadingSlow ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : isPlayingSlow ? (
                          <Square size={10} fill="currentColor" />
                        ) : (
                          <Turtle size={13} />
                        )}
                        <span>
                          {isPlayingSlow ? "Stop" : `Slow · ${SLOW_PLAYBACK_RATE}×`}
                        </span>
                      </button>

                      {includeRepeatAfterMe && msg.english && (
                        <button
                          type="button"
                          disabled={isLoadingEn}
                          onClick={() =>
                            speakTibetan(msg.id, msg.english || "", {
                              language: "en",
                              msgId: msg.id,
                              targetMode: msg.msgMode ?? mode,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                            isPlayingEn
                              ? "bg-brand text-ink border-brand"
                              : "bg-paper border-border-subtle text-ink hover:border-ink"
                          }`}
                        >
                          {isLoadingEn ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : isPlayingEn ? (
                            <Square size={10} fill="currentColor" />
                          ) : (
                            <Volume2 size={13} />
                          )}
                          <span>{isPlayingEn ? "Stop" : "Play English"}</span>
                        </button>
                      )}

                      {includeRepeatAfterMe &&
                        (isRecordingThis ? (
                          <button
                            type="button"
                            onClick={() => stopRecording(false)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full bg-rose-600 text-white text-xs font-bold animate-pulse cursor-pointer"
                          >
                            <Square size={10} fill="currentColor" />
                            <span>Stop &amp; Check ({formatTimer(recordSeconds)})</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={
                              isRecording ||
                              isTranscribing ||
                              isSending ||
                              Boolean(evaluatingMsgId)
                            }
                            onClick={() =>
                              startRecording({
                                msgId: msg.id,
                                text: msg.tibetan,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full bg-[#FDECEA] border border-[#F3C2BC] text-[#B3261E] hover:bg-[#fbdad6] text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer"
                          >
                            {isEvaluatingThis ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-[#B3261E]" />
                            )}
                            <span>
                              {isEvaluatingThis ? "Checking..." : "Repeat after me"}
                            </span>
                          </button>
                        ))}

                      {bubbleWords.length > 0 && (
                        <button
                          type="button"
                          disabled={allSaved || savingMsgId === msg.id}
                          onClick={() => saveWordsToVocabulary(bubbleWords, msg.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                            allSaved
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default"
                              : "bg-paper border-border-subtle text-ink hover:border-ink"
                          }`}
                        >
                          {savingMsgId === msg.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : allSaved ? (
                            <BookmarkCheck size={13} />
                          ) : (
                            <Bookmark size={13} />
                          )}
                          <span>{allSaved ? "Saved" : "Save to vocabulary"}</span>
                        </button>
                      )}
                    </div>
                  ) : null;

                return (
                  <div key={msg.id} className="flex items-start sm:gap-3">
                    <div className="hidden sm:flex w-9 h-9 rounded-full bg-ink text-paper font-serif font-bold text-sm items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      L
                    </div>

                    <div className="flex-1 min-w-0 max-w-[660px]">
                      <div className="bg-surface border border-border-subtle rounded-[20px] rounded-tl-[4px] p-3.5 sm:p-5 shadow-sm">
                        <div className="flex sm:hidden items-center gap-1.5 mb-1.5">
                          <span className="w-5 h-5 rounded-full bg-ink text-paper font-serif font-bold text-[10px] inline-flex items-center justify-center shrink-0">
                            L
                          </span>
                          <span className="text-[11px] font-semibold text-ink-muted">
                            Gen-la
                          </span>
                        </div>
                        {isTranslateReply ? (
                          trDirInfo.pairMode === "direct" ? (
                            (() => {
                              const dLangA = trDirInfo.langA;
                              const dLangB = trDirInfo.langB;
                              const cfgA = PARTNER_LANGS[dLangA] || PARTNER_LANGS.en;
                              const cfgB = PARTNER_LANGS[dLangB] || PARTNER_LANGS.zh;
                              const textA = msg.english || "";
                              const textB = msg.tibetan || "";
                              const isPrimaryB = trDirInfo.primaryDirectLang === dLangB;
                              const primaryCfg = isPrimaryB ? cfgB : cfgA;
                              const pinyinStr = (msg.phonetic || msg.partnerPhonetic || "").trim();
                              const isZhA = dLangA === "zh";
                              const isZhB = dLangB === "zh";
                              const showNeZhSub = trDirInfo.directPair === "ne_zh";
                              const playKeyA = `${msg.id}:${dLangA}:norm`;
                              const playKeyB = `${msg.id}:${dLangB}:norm`;
                              const isPlayingA = playingKey === playKeyA;
                              const isLoadingA = loadingAudioKey === playKeyA;
                              const isPlayingB = playingKey === playKeyB;
                              const isLoadingB = loadingAudioKey === playKeyB;

                              return (
                                <>
                                  <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-1">
                                    {trIsChat
                                      ? `AI Reply · ${primaryCfg.native}`
                                      : `${primaryCfg.native} Translation`}
                                  </div>
                                  {isPrimaryB ? (
                                    <>
                                      {textB && (
                                        <div className="text-xl sm:text-2xl font-medium text-ink leading-snug">
                                          {textB}
                                        </div>
                                      )}
                                      {showPhonetics && isZhB && pinyinStr && (
                                        <div className="text-xs sm:text-sm text-ink-light mt-0.5 italic">
                                          {pinyinStr}
                                        </div>
                                      )}
                                      {textA && (
                                        <div className="mt-3 pt-2.5 border-t border-border-subtle">
                                          <div className="text-sm sm:text-base text-ink-muted leading-snug">
                                            {textA}
                                          </div>
                                          {showPhonetics && isZhA && pinyinStr && (
                                            <div className="text-xs sm:text-sm text-ink-light mt-0.5 italic">
                                              {pinyinStr}
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      {textA && (
                                        <div className="text-lg sm:text-xl font-medium text-ink leading-snug">
                                          {textA}
                                        </div>
                                      )}
                                      {showPhonetics && isZhA && pinyinStr && (
                                        <div className="text-xs sm:text-sm text-ink-light mt-0.5 italic">
                                          {pinyinStr}
                                        </div>
                                      )}
                                      {textB && (
                                        <div className="mt-3 pt-2.5 border-t border-border-subtle">
                                          <div className="text-base sm:text-lg text-ink leading-snug">
                                            {textB}
                                          </div>
                                          {showPhonetics && isZhB && pinyinStr && (
                                            <div className="text-xs sm:text-sm text-ink-light mt-0.5 italic">
                                              {pinyinStr}
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </>
                                  )}

                                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3.5">
                                    {textA && (
                                      <button
                                        type="button"
                                        disabled={isLoadingA}
                                        onClick={() =>
                                          speakTibetan(msg.id, textA, {
                                            language: dLangA,
                                            msgId: msg.id,
                                            targetMode: "translate",
                                          })
                                        }
                                        className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                          isPlayingA
                                            ? "bg-brand text-ink border-brand"
                                            : !isPrimaryB
                                            ? "bg-brand-light border-brand/50 text-ink hover:bg-brand"
                                            : "bg-paper border-border-subtle text-ink hover:border-ink"
                                        }`}
                                      >
                                        {isLoadingA ? (
                                          <Loader2 size={12} className="animate-spin" />
                                        ) : isPlayingA ? (
                                          <Square size={10} fill="currentColor" />
                                        ) : (
                                          <Volume2 size={13} />
                                        )}
                                        <span>
                                          {isPlayingA
                                            ? "Stop"
                                            : showNeZhSub
                                            ? `${cfgA.playLabel} (${cfgA.name})`
                                            : `Play ${cfgA.playLabel}`}
                                        </span>
                                      </button>
                                    )}

                                    {textB && (
                                      <button
                                        type="button"
                                        disabled={isLoadingB}
                                        onClick={() =>
                                          speakTibetan(msg.id, textB, {
                                            language: dLangB,
                                            msgId: msg.id,
                                            targetMode: "translate",
                                          })
                                        }
                                        className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                          isPlayingB
                                            ? "bg-brand text-ink border-brand"
                                            : isPrimaryB
                                            ? "bg-ink text-white border-ink hover:bg-ink-light"
                                            : "bg-paper border-border-subtle text-ink hover:border-ink"
                                        }`}
                                      >
                                        {isLoadingB ? (
                                          <Loader2 size={12} className="animate-spin" />
                                        ) : isPlayingB ? (
                                          <Square size={10} fill="currentColor" />
                                        ) : (
                                          <Volume2 size={13} />
                                        )}
                                        <span>
                                          {isPlayingB
                                            ? "Stop"
                                            : showNeZhSub
                                            ? `${cfgB.playLabel} (${cfgB.name})`
                                            : `Play ${cfgB.playLabel}`}
                                        </span>
                                      </button>
                                    )}
                                  </div>
                                </>
                              );
                            })()
                          ) : (
                          <>
                            {trIsEnglishPrimary ? (
                              <>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-1">
                                  {trIsChat
                                    ? `AI Reply · ${cardPartnerCfg.native}`
                                    : `${cardPartnerCfg.native} Translation`}
                                </div>
                                {msg.english && (
                                  <div className="text-lg sm:text-xl font-medium text-ink leading-snug">
                                    {msg.english}
                                  </div>
                                )}
                                {showPhonetics && msg.partnerPhonetic && (
                                  <div className="text-xs sm:text-sm text-ink-light mt-0.5 italic">
                                    {msg.partnerPhonetic}
                                  </div>
                                )}
                                {msg.tibetan && (
                                  <div className="mt-3 pt-2.5 border-t border-border-subtle">
                                    <div className="font-tibetan text-[21px] sm:text-[23px] leading-[1.8] text-ink">
                                      {renderInteractiveTibetan(
                                        msg.tibetan,
                                        bubbleWords,
                                        selectedWordNorm,
                                        (word) =>
                                          setActiveGloss((prev) =>
                                            prev &&
                                            prev.msgId === msg.id &&
                                            normalizeWordKey(prev.word.tibetan) ===
                                              normalizeWordKey(word.tibetan)
                                              ? null
                                              : { msgId: msg.id, word }
                                          )
                                      )}
                                    </div>
                                    {renderTapToGlossCard()}
                                    {showPhonetics && msg.phonetic && (
                                      <div className="text-xs sm:text-sm text-ink-light mt-0.5">
                                        {msg.phonetic}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-1">
                                  <span className="font-tibetan text-[13px] font-normal mr-1">
                                    བོད་སྐད།
                                  </span>
                                  · {trIsChat ? "AI Reply" : "Tibetan Translation"}
                                </div>
                                {msg.tibetan && (
                                  <div className="font-tibetan text-[26px] sm:text-[28px] leading-[1.9] text-ink">
                                    {renderInteractiveTibetan(
                                      msg.tibetan,
                                      bubbleWords,
                                      selectedWordNorm,
                                      (word) =>
                                        setActiveGloss((prev) =>
                                          prev &&
                                          prev.msgId === msg.id &&
                                          normalizeWordKey(prev.word.tibetan) ===
                                            normalizeWordKey(word.tibetan)
                                            ? null
                                            : { msgId: msg.id, word }
                                        )
                                    )}
                                  </div>
                                )}
                                {renderTapToGlossCard()}
                                {showPhonetics && msg.phonetic && (
                                  <div className="text-sm sm:text-[15px] text-ink-light mt-1">
                                    {msg.phonetic}
                                  </div>
                                )}
                                {msg.english && (
                                  <div className="text-xs sm:text-sm text-ink-muted mt-1">
                                    {msg.english}
                                  </div>
                                )}
                                {showPhonetics && msg.partnerPhonetic && (
                                  <div className="text-[11px] sm:text-xs text-ink-light mt-0.5 italic">
                                    {msg.partnerPhonetic}
                                  </div>
                                )}
                              </>
                            )}

                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3.5">
                              {msg.english && (
                                <button
                                  type="button"
                                  disabled={isLoadingPartner}
                                  onClick={() =>
                                    speakTibetan(msg.id, msg.english || "", {
                                      language: cardPartnerLang,
                                      msgId: msg.id,
                                      targetMode: "translate",
                                    })
                                  }
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                    isPlayingPartner
                                      ? "bg-brand text-ink border-brand"
                                      : trIsEnglishPrimary
                                      ? "bg-brand-light border-brand/50 text-ink hover:bg-brand"
                                      : "bg-paper border-border-subtle text-ink hover:border-ink"
                                  }`}
                                >
                                  {isLoadingPartner ? (
                                    <Loader2 size={12} className="animate-spin" />
                                  ) : isPlayingPartner ? (
                                    <Square size={10} fill="currentColor" />
                                  ) : (
                                    <Volume2 size={13} />
                                  )}
                                  <span>
                                    {isPlayingPartner ? "Stop" : `Play ${cardPartnerCfg.playLabel}`}
                                  </span>
                                </button>
                              )}

                              {msg.tibetan && (
                                <>
                                  <button
                                    type="button"
                                    disabled={isLoadingNorm}
                                    onClick={() =>
                                      speakTibetan(msg.id, msg.tibetan, {
                                        language: "bo",
                                        slow: false,
                                        msgId: msg.id,
                                        targetMode: "translate",
                                      })
                                    }
                                    className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                      isPlayingNorm
                                        ? "bg-brand text-ink border-brand"
                                        : !trIsEnglishPrimary
                                        ? "bg-ink text-white border-ink hover:bg-ink-light"
                                        : "bg-paper border-border-subtle text-ink hover:border-ink"
                                    }`}
                                  >
                                    {isLoadingNorm ? (
                                      <Loader2 size={12} className="animate-spin" />
                                    ) : isPlayingNorm ? (
                                      <Square size={10} fill="currentColor" />
                                    ) : (
                                      <Play size={11} fill="currentColor" />
                                    )}
                                    <span className="font-tibetan text-[15px] leading-none font-normal">
                                      {isPlayingNorm ? "མཚམས།" : "བོད་སྐད།"}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isLoadingSlow}
                                    onClick={() =>
                                      speakTibetan(msg.id, msg.tibetan, {
                                        language: "bo",
                                        slow: true,
                                        msgId: msg.id,
                                        targetMode: "translate",
                                      })
                                    }
                                    className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                      isPlayingSlow
                                        ? "bg-brand text-ink border-brand"
                                        : "bg-paper border-border-subtle text-ink hover:border-ink"
                                    }`}
                                  >
                                    {isLoadingSlow ? (
                                      <Loader2 size={12} className="animate-spin" />
                                    ) : isPlayingSlow ? (
                                      <Square size={10} fill="currentColor" />
                                    ) : (
                                      <Turtle size={13} />
                                    )}
                                    <span>
                                      {isPlayingSlow ? "Stop" : `དལ་པོ། · ${SLOW_PLAYBACK_RATE}×`}
                                    </span>
                                  </button>
                                </>
                              )}

                              {bubbleWords.length > 0 && (
                                <button
                                  type="button"
                                  disabled={allSaved || savingMsgId === msg.id}
                                  onClick={() => saveWordsToVocabulary(bubbleWords, msg.id)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                    allSaved
                                      ? "bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default"
                                      : "bg-paper border-border-subtle text-ink hover:border-ink"
                                  }`}
                                >
                                  {savingMsgId === msg.id ? (
                                    <Loader2 size={12} className="animate-spin" />
                                  ) : allSaved ? (
                                    <BookmarkCheck size={13} />
                                  ) : (
                                    <Bookmark size={13} />
                                  )}
                                  <span>{allSaved ? "Saved" : "Save"}</span>
                                </button>
                              )}
                            </div>
                          </>
                          )
                        ) : isAskReply ? (
                          <>
                            {msg.english && (
                              <>
                                <div className="text-sm sm:text-[15px] text-ink leading-relaxed whitespace-pre-line">
                                  {msg.english}
                                </div>
                                <div className="mt-2.5 flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isLoadingEn}
                                    onClick={() =>
                                      speakTibetan(msg.id, msg.english || "", {
                                        language: "en",
                                        msgId: msg.id,
                                        targetMode: msg.msgMode ?? mode,
                                      })
                                    }
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] sm:min-h-[30px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                      isPlayingEn
                                        ? "bg-brand text-ink border-brand"
                                        : "bg-brand-light border-brand/40 text-ink hover:bg-brand"
                                    }`}
                                  >
                                    {isLoadingEn ? (
                                      <Loader2 size={12} className="animate-spin" />
                                    ) : isPlayingEn ? (
                                      <Square size={10} fill="currentColor" />
                                    ) : (
                                      <Volume2 size={13} />
                                    )}
                                    <span>{isPlayingEn ? "Stop" : "Play English"}</span>
                                  </button>
                                </div>
                              </>
                            )}

                            {msg.tibetan && (
                              <div className="mt-3.5 bg-paper/80 border border-border-subtle rounded-2xl p-3.5 sm:p-4">
                                <div className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                                  Tibetan Example
                                </div>
                                <div className="font-tibetan text-[23px] sm:text-[25px] leading-[1.9] text-ink">
                                  {renderInteractiveTibetan(
                                    msg.tibetan,
                                    bubbleWords,
                                    selectedWordNorm,
                                    (word) =>
                                      setActiveGloss((prev) =>
                                        prev &&
                                        prev.msgId === msg.id &&
                                        normalizeWordKey(prev.word.tibetan) ===
                                          normalizeWordKey(word.tibetan)
                                          ? null
                                          : { msgId: msg.id, word }
                                      )
                                  )}
                                </div>
                                {renderTapToGlossCard()}
                                {showPhonetics && msg.phonetic && (
                                  <div className="text-xs sm:text-sm text-ink-light mt-1">
                                    {msg.phonetic}
                                  </div>
                                )}
                                {renderActionPills(false)}
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            {msg.tibetan && (
                              <div className="font-tibetan text-[25px] sm:text-[27px] leading-[1.9] text-ink">
                                {renderInteractiveTibetan(
                                  msg.tibetan,
                                  bubbleWords,
                                  selectedWordNorm,
                                  (word) =>
                                    setActiveGloss((prev) =>
                                      prev &&
                                      prev.msgId === msg.id &&
                                      normalizeWordKey(prev.word.tibetan) ===
                                        normalizeWordKey(word.tibetan)
                                        ? null
                                        : { msgId: msg.id, word }
                                    )
                                )}
                              </div>
                            )}

                            {renderTapToGlossCard()}

                            {showPhonetics && msg.phonetic && (
                              <div className="text-sm sm:text-[15px] text-ink-light mt-1">
                                {msg.phonetic}
                              </div>
                            )}

                            {showGloss && msg.english && (
                              <div className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">
                                {msg.english}
                              </div>
                            )}

                            {renderActionPills(true)}
                          </>
                        )}

                        {msg.needsTapToPlay && (
                          <div className="mt-2 text-[11px] font-semibold text-brand-dark">
                            Tap Play to hear this reply.
                          </div>
                        )}

                        {msg.feedback && msg.feedback.message && (
                          <div
                            className={`mt-3 rounded-xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm border ${
                              msg.feedback.status === "good"
                                ? "bg-[#E8F5EE] border-emerald-200 text-[#1E6B43]"
                                : "bg-amber-50 border-amber-200 text-amber-900"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 leading-relaxed">
                                {msg.feedback.status === "good" ? (
                                  <CheckCircle2
                                    size={15}
                                    className="shrink-0 mt-0.5"
                                  />
                                ) : (
                                  <AlertCircle
                                    size={15}
                                    className="shrink-0 mt-0.5"
                                  />
                                )}
                                <span>{msg.feedback.message}</span>
                              </div>

                              {msg.evaluation && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedEvalMsgIds((prev) => ({
                                      ...prev,
                                      [msg.id]: !prev[msg.id],
                                    }))
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-bold underline underline-offset-2 shrink-0 cursor-pointer"
                                >
                                  <Award size={12} />
                                  <span>{msg.evaluation.overall_score}/100</span>
                                  {isEvalExpanded ? (
                                    <ChevronUp size={12} />
                                  ) : (
                                    <ChevronDown size={12} />
                                  )}
                                </button>
                              )}
                            </div>

                            {msg.evaluation && isEvalExpanded && (
                              <div className="mt-3 pt-2.5 border-t border-current/15 space-y-2 text-xs text-ink">
                                {msg.evaluation.what_was_heard && (
                                  <div>
                                    <span className="font-bold">Heard: </span>
                                    <span>{msg.evaluation.what_was_heard}</span>
                                  </div>
                                )}
                                {msg.evaluation.word_evaluations.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {msg.evaluation.word_evaluations.map(
                                      (w, wIdx) => (
                                        <button
                                          key={wIdx}
                                          type="button"
                                          onClick={() =>
                                            speakTibetan(
                                              `eval_${msg.id}_${wIdx}`,
                                              w.target,
                                              { targetMode: msg.msgMode ?? mode }
                                            )
                                          }
                                          title={`${w.expected_phonetic} · ${w.tip}`}
                                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                                            w.status === "correct"
                                              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                                              : w.status === "missed"
                                              ? "bg-rose-50 border-rose-200 text-rose-900"
                                              : "bg-amber-50 border-amber-300 text-amber-900"
                                          }`}
                                        >
                                          <span className="font-tibetan text-base leading-[1.5]">
                                            {w.target}
                                          </span>
                                          <Volume2 size={11} className="opacity-60" />
                                        </button>
                                      )
                                    )}
                                  </div>
                                )}
                                {msg.evaluation.next_focus && (
                                  <div className="text-[11px] text-ink-light pt-0.5">
                                    <strong className="text-ink">Next focus:</strong>{" "}
                                    {msg.evaluation.next_focus}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {msg.lessonSuggestion && (
                          <div className="mt-3 flex flex-wrap sm:flex-nowrap items-center gap-2.5 bg-brand-light rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] text-ink">
                            <GraduationCap
                              size={16}
                              className="text-ink shrink-0"
                            />
                            <span className="leading-snug">
                              Want to learn this properly?{" "}
                              <strong>{msg.lessonSuggestion.title}</strong> in{" "}
                              {msg.lessonSuggestion.course}.
                            </span>
                            <Link
                              href={msg.lessonSuggestion.url}
                              className="-ml-3 sm:ml-auto font-bold text-ink hover:text-brand-dark whitespace-nowrap inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 py-2 sm:py-0 px-3 sm:px-0 rounded-lg hover:bg-brand/10 sm:hover:bg-transparent transition-colors"
                            >
                              Open lesson <ChevronRight size={14} />
                            </Link>
                          </div>
                        )}
                      </div>

                      {isLatestAssistant &&
                        msg.suggestedReplies &&
                        msg.suggestedReplies.length > 0 &&
                        !isSending && (
                          <div className="flex flex-wrap gap-2 mt-2.5">
                            {msg.suggestedReplies.map((chip, cIdx) => (
                              <button
                                key={cIdx}
                                type="button"
                                onClick={() =>
                                  sendTurn(
                                    chip,
                                    /[\u0F00-\u0FFF]/.test(chip)
                                      ? "tibetan"
                                      : "english"
                                  )
                                }
                                className="inline-flex items-center px-3.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-full bg-surface border border-border-subtle hover:border-brand text-xs font-medium text-ink shadow-2xs transition-colors cursor-pointer"
                              >
                                <span
                                  className={
                                    /[\u0F00-\u0FFF]/.test(chip)
                                      ? "font-tibetan text-base leading-[1.6]"
                                      : ""
                                  }
                                >
                                  {chip}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}

              {(isTranscribing || isTranslating || isSending) && (
                <div className="flex items-center gap-2 text-xs font-bold text-ink-muted pl-1 sm:pl-12">
                  <Loader2 size={14} className="animate-spin text-brand-dark" />
                  <span>
                    {isTranslating
                      ? activeDirectPair === "en_zh"
                        ? "翻译中... · Translating..."
                        : activeDirectPair === "en_ne"
                        ? "अनुवाद हुँदैछ... · Translating..."
                        : activeDirectPair === "ne_zh"
                        ? "अनुवाद हुँदैछ... · 翻译中... · Translating..."
                        : `སྒྱུར་བཞིན་པ... · ${activePartnerCfg.translatingLabel}`
                      : isTranscribing
                      ? "Listening to your speech..."
                      : "Gen-la is thinking..."}
                  </span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          3. BOTTOM INPUT BAR + AUTO-COLLAPSING "GO DEEPER WITH LOPLAO" ROW
      ==================================================================== */}
      <footer className="shrink-0 px-3 sm:px-6 pt-2 pb-3 md:pb-2.5 bg-paper border-t border-border-subtle/70">
        <div className="max-w-4xl mx-auto">
          {isRecording ? (
            <div className="bg-surface border-2 border-brand rounded-full px-3 sm:px-3.5 py-2 flex items-center justify-between gap-2 sm:gap-3 shadow-sm">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-ink truncate">
                  {isDirectMode && translateRecordDir !== null ? (
                    activeDirectPair === "en_zh" ? (
                      `正在听 · Listening · ${formatTimer(recordSeconds)}`
                    ) : activeDirectPair === "en_ne" ? (
                      `सुन्दैछु · Listening · ${formatTimer(recordSeconds)}`
                    ) : (
                      `सुन्दैछु · 正在听 · Listening · ${formatTimer(recordSeconds)}`
                    )
                  ) : translateRecordDir === "en_to_bo" ||
                    translateRecordDir === "partner_to_bo" ? (
                    `${activePartnerCfg.listeningLabel} (${activePartnerCfg.native})… ${formatTimer(recordSeconds)}`
                  ) : translateRecordDir !== null ? (
                    <>
                      <span className="font-tibetan text-base font-normal mr-1.5">
                        ཉན་བཞིན་པ...
                      </span>
                      <span className="text-xs font-semibold text-ink-muted">
                        {activePartnerCfg.listeningLabel} · {formatTimer(recordSeconds)}
                      </span>
                    </>
                  ) : recordingForMsgId ? (
                    `Checking pronunciation… ${formatTimer(recordSeconds)}`
                  ) : (
                    `Listening… ${formatTimer(recordSeconds)}`
                  )}
                </span>
                <div className="hidden sm:flex items-center gap-1 h-4">
                  {[10, 22, 36, 50, 66, 82].map((thresh, idx) => (
                    <span
                      key={idx}
                      className={`w-1.5 rounded-full transition-all duration-75 ${
                        micLevel >= thresh
                          ? "bg-emerald-500 h-4"
                          : "bg-border-subtle h-1.5"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => stopRecording(true)}
                  className="px-2 sm:px-2.5 py-1.5 rounded-full text-xs font-bold text-ink-muted hover:text-ink cursor-pointer"
                >
                  {translateRecordDir !== null &&
                  !isDirectMode &&
                  translateRecordDir !== "en_to_bo" ? (
                    <span className="font-tibetan text-sm font-normal">འདོར།</span>
                  ) : (
                    "Cancel"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => stopRecording(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                >
                  <Square size={11} fill="currentColor" />
                  <span>
                    {translateRecordDir !== null ? (
                      isDirectMode ? (
                        <span>
                          {activeDirectPair === "en_zh"
                            ? "发送 · Send"
                            : activeDirectPair === "en_ne"
                            ? "पठाउनुहोस् · Send"
                            : "पठाउनुहोस् · 发送 · Send"}
                        </span>
                      ) : (
                        <>
                          <span className="font-tibetan text-[15px] font-normal mr-1">སྒྱུར།</span>
                          <span>Send</span>
                        </>
                      )
                    ) : recordingForMsgId ? (
                      "Check"
                    ) : (
                      "Send"
                    )}
                  </span>
                </button>
              </div>
            </div>
          ) : mode === "translate" ? (
            <div className="space-y-2">
              {translateKeyboardOpen && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inputText.trim() || isTranslating) return;
                    if (translateAutoSpeak) unlockPersistentAudio();
                    sendTranslate({
                      text: inputText.trim(),
                      direction: translateDirectionMode,
                    });
                  }}
                  className="flex items-center gap-1.5 bg-surface border border-border-subtle focus-within:border-brand rounded-full p-1 pl-3 shadow-sm"
                >
                  <input
                    type="text"
                    autoFocus
                    value={inputText}
                    maxLength={8000}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      activeDirectPair === "en_zh"
                        ? "输入英语或中文… · Type English or Chinese…"
                        : activeDirectPair === "en_ne"
                        ? "नेपाली वा अंग्रेजी लेख्नुहोस्… · Type English or Nepali…"
                        : activeDirectPair === "ne_zh"
                        ? "नेपाली वा 中文… · Type Nepali or Chinese…"
                        : activePartnerCfg.placeholder
                    }
                    className="flex-1 min-w-0 bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isTranslating}
                    title="Translate text"
                    className="w-10 h-10 rounded-full bg-ink hover:bg-ink-light text-white flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer"
                  >
                    {isTranslating ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Send size={15} />
                    )}
                  </button>
                </form>
              )}

              <div className="flex items-stretch gap-2 w-full min-w-0">
                <button
                  type="button"
                  disabled={isTranslating || isTranscribing || isSending || Boolean(evaluatingMsgId)}
                  onClick={() => startRecording(undefined, translateDirectionMode)}
                  className="flex-1 min-w-0 min-h-[56px] px-4 py-2 rounded-full bg-brand hover:bg-brand-dark text-ink shadow-sm flex items-center justify-center gap-3 transition-transform active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <Mic size={22} className="shrink-0" />
                  <span className="flex flex-col items-start min-w-0 leading-tight">
                    <span className="flex items-center gap-1.5 sm:gap-2 max-w-full">
                      {activeDirectPair === "en_zh" ? (
                        <>
                          <span className="text-sm sm:text-base font-bold shrink-0">请说话</span>
                          <span className="text-ink/45 shrink-0">·</span>
                          <span className="text-sm sm:text-base font-bold shrink-0">Speak</span>
                        </>
                      ) : activeDirectPair === "en_ne" ? (
                        <>
                          <span className="text-sm sm:text-base font-bold shrink-0">बोल्नुहोस्</span>
                          <span className="text-ink/45 shrink-0">·</span>
                          <span className="text-sm sm:text-base font-bold shrink-0">Speak</span>
                        </>
                      ) : activeDirectPair === "ne_zh" ? (
                        <>
                          <span className="text-sm sm:text-base font-bold shrink-0">बोल्नुहोस्</span>
                          <span className="text-ink/45 shrink-0">·</span>
                          <span className="text-sm sm:text-base font-bold shrink-0">请说话</span>
                        </>
                      ) : (
                        <>
                          <span
                            lang="bo"
                            className="font-tibetan text-[20px] sm:text-[22px] font-normal leading-[1.3] truncate"
                          >
                            བོད་སྐད་ཤོད།
                          </span>
                          <span className="text-ink/45 shrink-0">·</span>
                          <span className="text-sm sm:text-base font-bold shrink-0">
                            {translatePartnerLang === "auto" ? "Auto" : activePartnerCfg.speakLabel}
                          </span>
                        </>
                      )}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-ink/75 truncate max-w-full">
                      {activeDirectPair === "en_zh"
                        ? translateDirectionMode === "bo_to_en" ||
                          translateDirectionMode === "bo_to_partner"
                          ? "English → 中文"
                          : translateDirectionMode === "en_to_bo" ||
                            translateDirectionMode === "partner_to_bo"
                          ? "中文 → English"
                          : "Auto · English ↔ 中文"
                        : activeDirectPair === "en_ne"
                        ? translateDirectionMode === "bo_to_en" ||
                          translateDirectionMode === "bo_to_partner"
                          ? "English → नेपाली"
                          : translateDirectionMode === "en_to_bo" ||
                            translateDirectionMode === "partner_to_bo"
                          ? "नेपाली → English"
                          : "Auto · English ↔ नेपाली"
                        : activeDirectPair === "ne_zh"
                        ? translateDirectionMode === "bo_to_en" ||
                          translateDirectionMode === "bo_to_partner"
                          ? "Speak · नेपाली → 中文 (NE → ZH)"
                          : translateDirectionMode === "en_to_bo" ||
                            translateDirectionMode === "partner_to_bo"
                          ? "Speak · 中文 → नेपाली (ZH → NE)"
                          : "Speak · Auto · नेपाली ↔ 中文 (NE ↔ ZH)"
                        : translatePartnerLang === "auto"
                        ? `Auto (All 8) · Active: ${activePartnerCfg.native}`
                        : translateDirectionMode === "bo_to_en" ||
                          translateDirectionMode === "bo_to_partner"
                        ? `Tibetan → ${activePartnerCfg.native}`
                        : translateDirectionMode === "en_to_bo" ||
                          translateDirectionMode === "partner_to_bo"
                        ? `${activePartnerCfg.native} → Tibetan`
                        : `Auto · Tibetan ↔ ${activePartnerCfg.native}`}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTranslateKeyboardOpen((v) => !v)}
                  title={translateKeyboardOpen ? "Hide keyboard input" : "Type to translate"}
                  aria-label={translateKeyboardOpen ? "Hide keyboard input" : "Type to translate"}
                  className={`w-12 sm:w-14 shrink-0 min-h-[56px] rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    translateKeyboardOpen
                      ? "bg-brand-light border-brand text-ink"
                      : "bg-surface border-border-subtle text-ink-muted hover:text-ink hover:border-ink"
                  }`}
                >
                  <Keyboard size={19} />
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (autoPlayTts) unlockPersistentAudio();
                sendTurn();
              }}
              className="flex items-center gap-1 sm:gap-2 bg-surface border border-border-subtle focus-within:border-brand rounded-full p-1 sm:p-1.5 shadow-sm transition-colors"
            >
              <button
                type="button"
                onClick={() => startRecording()}
                disabled={isTranscribing || isSending || Boolean(evaluatingMsgId)}
                title="Tap to speak in Tibetan or English"
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-brand hover:bg-brand-dark text-ink flex items-center justify-center shrink-0 transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <Mic size={20} />
              </button>

              <input
                type="text"
                value={inputText}
                maxLength={8000}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={inputPlaceholder}
                className="flex-1 min-w-0 bg-transparent px-1.5 sm:px-2 py-2 text-sm sm:text-[15px] text-ink placeholder:text-ink-muted focus:outline-none"
              />

              <button
                type="button"
                onClick={cycleInputKind}
                title="Switch input mode (Tibetan / Phonetic / English)"
                aria-label={`Input mode: ${activeInputKindObj.label}`}
                className="inline-flex items-center justify-center px-2 sm:px-3 py-1.5 min-h-[36px] sm:min-h-0 rounded-full bg-brand-light hover:bg-brand/30 text-ink text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <span className="sm:hidden">{activeInputKindObj.shortLabel}</span>
                <span className="hidden sm:inline">{activeInputKindObj.label}</span>
                <span className="ml-0.5">▾</span>
              </button>

              <button
                type="submit"
                disabled={!inputText.trim() || isSending || isTranscribing}
                title="Send"
                className="w-10 h-10 rounded-full bg-ink hover:bg-ink-light text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 disabled:opacity-40 cursor-pointer"
              >
                {isSending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </form>
          )}

          {/* Contextual Hint Line & "Go deeper with Loplao" (Tutor mode only — keep Translate ultra-clean!) */}
          {mode === "tutor" && (
            <>
              <div className="text-center text-[11px] leading-snug text-ink-muted mt-1.5 mb-1 md:mb-0 px-4 sm:px-0">
                {currentMode.hint}
              </div>

              <div className="hidden md:block mt-2 pt-2 border-t border-border-subtle">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted shrink-0">
                  Go deeper with Loplao
                </span>
                {!showFullDeeperGrid && (
                  <div className="hidden sm:flex items-center gap-1.5 text-[11px] truncate">
                    <Link
                      href="/dashboard/lessons"
                      className="px-2.5 py-0.5 rounded-full bg-ink text-white font-semibold hover:bg-ink-light transition-colors"
                    >
                      {currentLevel.courseName}
                    </Link>
                    <Link
                      href="/dashboard/practice"
                      className="px-2.5 py-0.5 rounded-full bg-brand-light text-ink font-semibold hover:bg-brand/40 transition-colors"
                    >
                      Vocabulary &amp; flashcards
                    </Link>
                    <Link
                      href="/oxford-visitorship"
                      className="px-2.5 py-0.5 rounded-full bg-brand-light text-ink font-semibold hover:bg-brand/40 transition-colors"
                    >
                      Culture &amp; Buddhism
                    </Link>
                  </div>
                )}
              </div>

              {(isNative || hasActiveConversation) && (
                <button
                  type="button"
                  onClick={() => setDeeperExpanded((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-muted hover:text-ink shrink-0 cursor-pointer"
                >
                  {showFullDeeperGrid ? "Compact" : "Expand"}
                  {showFullDeeperGrid ? (
                    <ChevronDown size={13} />
                  ) : (
                    <ChevronUp size={13} />
                  )}
                </button>
              )}
            </div>

            {showFullDeeperGrid && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
                <Link
                  href="/dashboard/lessons"
                  className="flex items-center gap-2.5 bg-ink hover:bg-ink-light text-white rounded-xl px-3 py-2 transition-colors"
                >
                  <GraduationCap size={18} className="text-brand shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-tight truncate">
                      {currentLevel.courseName}
                    </div>
                    <div className="text-[11px] text-white/75 truncate hidden sm:block">
                      Structured lessons in Loplao
                    </div>
                  </div>
                  <ChevronRight
                    size={14}
                    className="ml-auto text-white/70 shrink-0"
                  />
                </Link>

                <Link
                  href="/dashboard/practice"
                  className="flex items-center gap-2.5 bg-brand-light border border-transparent hover:border-brand text-ink rounded-xl px-3 py-2 transition-colors"
                >
                  <Bookmark size={17} className="text-brand-dark shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-tight truncate">
                      Vocabulary &amp; flashcards
                    </div>
                    <div className="text-[11px] text-ink-muted truncate hidden sm:block">
                      Review words you saved
                    </div>
                  </div>
                  <ChevronRight
                    size={14}
                    className="ml-auto text-ink-muted shrink-0"
                  />
                </Link>

                <Link
                  href="/oxford-visitorship"
                  className="flex items-center gap-2.5 bg-brand-light border border-transparent hover:border-brand text-ink rounded-xl px-3 py-2 transition-colors"
                >
                  <Mountain size={17} className="text-brand-dark shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-tight truncate">
                      Culture &amp; Buddhism
                    </div>
                    <div className="text-[11px] text-ink-muted truncate hidden sm:block">
                      Scholars, heritage &amp; visits
                    </div>
                  </div>
                  <ChevronRight
                    size={14}
                    className="ml-auto text-ink-muted shrink-0"
                  />
                </Link>
              </div>
            )}
          </div>
            </>
          )}
        </div>
      </footer>
      </>
      )}

      {/* ====================================================================
          4. CONVERSATION HISTORY SLIDE-OVER DRAWER (SYNCED WITH SUPABASE)
      ==================================================================== */}
      {historyDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setHistoryDrawerOpen(false)}
        >
          <aside
            className="w-full max-w-md bg-paper h-full shadow-2xl border-l border-border-subtle flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-surface border-b border-border-subtle flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl text-ink">
                  {mode === "translate" ? "Translation History" : "Tutor History"}
                </h2>
                <p className="text-xs text-ink-muted">
                  Synced across Desktop &amp; Mobile ({modeConversations.length} saved)
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStartNewChat()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-ink hover:bg-ink-light text-white text-xs font-bold cursor-pointer"
                >
                  <Plus size={13} /> New {mode === "translate" ? "Session" : "Chat"}
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryDrawerOpen(false)}
                  aria-label="Close conversation history"
                  className="w-8 h-8 rounded-full bg-paper border border-border-subtle flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
              {filteredHistory.length === 0 ? (
                <div className="py-12 text-center">
                  <History size={28} className="text-ink-muted/50 mx-auto mb-3" />
                  <p className="font-serif text-lg text-ink mb-1">
                    No saved conversations yet
                  </p>
                  <p className="text-xs text-ink-muted max-w-xs mx-auto leading-relaxed">
                    Every conversation with Gen-la is automatically saved here so you can resume
                    anytime across devices.
                  </p>
                </div>
              ) : (
                filteredHistory.map((conv) => {
                  const convNormMode = normalizeModeId(conv.mode);
                  const isActiveConv =
                    mode === convNormMode &&
                    (convNormMode === "translate" && translatorSubMode === "live"
                      ? liveTranscriber.sessionConvId === conv.id
                      : convIdsByMode[convNormMode] === conv.id);
                  const isEditing = editingConvId === conv.id;
                  const isLoadingThis = loadingConvId === conv.id;
                  const modeLabel = MODE_MAP[convNormMode]?.label || conv.mode || "Chat";
                  const levelBadge =
                    LEVEL_MAP[conv.level as LevelId]?.badge || "";

                  return (
                    <div
                      key={conv.id}
                      className={`bg-surface rounded-2xl p-3.5 border transition-colors shadow-2xs ${
                        isActiveConv
                          ? "border-brand bg-brand-light/30"
                          : "border-border-subtle hover:border-brand/60"
                      }`}
                    >
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleRenameConversation(conv.id);
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            autoFocus
                            maxLength={120}
                            value={editingConvTitle}
                            onChange={(e) => setEditingConvTitle(e.target.value)}
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-paper border border-ink text-xs text-ink focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1.5 rounded-lg bg-ink text-white text-[11px] font-bold cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingConvId(null)}
                            className="p-1 text-ink-muted hover:text-ink cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              loadConversationById(conv.id, { closeDrawer: true })
                            }
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5 flex-wrap mb-1">
                              <span className="px-2 py-0.5 rounded-full bg-brand-light text-ink text-[10px] font-bold uppercase tracking-wider">
                                {modeLabel}
                              </span>
                              {levelBadge && (
                                <span className="px-1.5 py-0.5 rounded-full bg-paper border border-border-subtle text-ink-muted text-[9px] font-bold">
                                  {levelBadge}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-[10px] text-ink-muted">
                                <Clock size={10} />
                                {formatConvDate(conv.last_message_at)}
                              </span>
                            </div>

                            <div className="text-sm font-medium text-ink leading-snug line-clamp-2">
                              {conv.title || `${modeLabel} Session`}
                            </div>

                            <div className="text-[11px] text-ink-muted mt-1 flex items-center gap-2">
                              <span>{conv.message_count} msgs</span>
                              {isActiveConv && (
                                <span className="text-brand-dark font-bold">● Open</span>
                              )}
                              {isLoadingThis && (
                                <Loader2 size={11} className="animate-spin text-brand-dark" />
                              )}
                            </div>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingConvId(conv.id);
                                setEditingConvTitle(conv.title || "");
                              }}
                              title="Rename conversation"
                              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-paper cursor-pointer"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={deletingConvId === conv.id}
                              onClick={() => handleDeleteConversation(conv)}
                              title="Delete conversation"
                              className="p-1.5 rounded-lg text-ink-muted hover:text-rose-700 hover:bg-rose-50 cursor-pointer disabled:opacity-40"
                            >
                              {deletingConvId === conv.id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Trash2 size={13} />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ====================================================================
          5. SAVED VOCABULARY SLIDE-OVER DRAWER (SYNCED WITH user_learned_words)
      ==================================================================== */}
      {savedDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setSavedDrawerOpen(false)}
        >
          <aside
            className="w-full max-w-md bg-paper h-full shadow-2xl border-l border-border-subtle flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-surface border-b border-border-subtle flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl text-ink">Saved Vocabulary</h2>
                <p className="text-xs text-ink-muted">
                  {savedWordItems.length} unique Tibetan{" "}
                  {savedWordItems.length === 1 ? "word" : "words"} synced to your Loplao profile
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(false)}
                aria-label="Close saved vocabulary"
                className="w-8 h-8 rounded-full bg-paper border border-border-subtle flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
              {savedWordItems.length === 0 ? (
                <div className="py-12 text-center">
                  <Bookmark size={28} className="text-ink-muted/50 mx-auto mb-3" />
                  <p className="font-serif text-lg text-ink mb-1">
                    No saved words yet
                  </p>
                  <p className="text-xs text-ink-muted max-w-xs mx-auto leading-relaxed">
                    Tap any dotted-underlined Tibetan word or click{" "}
                    <strong>Save to vocabulary</strong> on a tutor reply to build your list.
                  </p>
                </div>
              ) : (
                savedWordItems.map((item, idx) => {
                  const key = `saved_${idx}_${item.word_key}`;
                  const isPlaying = playingKey === `${key}:bo:norm`;
                  const isLoading = loadingAudioKey === `${key}:bo:norm`;
                  return (
                    <div
                      key={`${item.word_key}_${idx}`}
                      className="bg-surface border border-border-subtle rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="min-w-0">
                        <div className="font-tibetan text-2xl leading-[1.7] text-ink">
                          {item.tibetan}
                        </div>
                        {item.pronunciation && (
                          <div className="text-xs font-semibold text-ink-light italic">
                            {item.pronunciation}
                          </div>
                        )}
                        {item.english && (
                          <div className="text-xs text-ink-muted mt-0.5">
                            {item.english}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => speakTibetan(key, item.tibetan, { slow: false })}
                        title="Listen"
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isPlaying
                            ? "bg-brand text-ink"
                            : "bg-paper border border-border-subtle text-ink hover:border-ink"
                        }`}
                      >
                        {isLoading ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : isPlaying ? (
                          <Square size={11} fill="currentColor" />
                        ) : (
                          <Volume2 size={15} />
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 bg-surface border-t border-border-subtle">
              <Link
                href="/dashboard/practice"
                onClick={() => setSavedDrawerOpen(false)}
                className="w-full bg-ink hover:bg-ink-light text-white font-bold text-xs py-3 rounded-full flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open Flashcards &amp; Practice</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* ====================================================================
          6. TUTOR SETTINGS & VOICES SLIDE-OVER DRAWER (z-[60] ABOVE MOBILE NAV)
      ==================================================================== */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-[60] flex justify-end bg-ink/40 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setSettingsOpen(false)}
        >
          <aside
            className="w-full max-w-sm bg-paper h-full shadow-2xl border-l border-border-subtle flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-surface border-b border-border-subtle flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-serif text-xl text-ink">Voices &amp; Settings</h2>
                <p className="text-xs text-ink-muted">
                  Synced across Desktop &amp; Mobile
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
                className="w-9 h-9 rounded-full bg-paper border border-border-subtle flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 pb-[calc(2rem+env(safe-area-inset-bottom))] space-y-1">
              {mode === "translate" && (
                <>
                  {/* TRANSLATE VOICES (DEFAULT: MALE) */}
                  <div className="text-[11px] font-bold uppercase tracking-widest text-brand-dark mb-1.5">
                    Translate Voices · Default Male
                  </div>

                  <div className="bg-surface border border-border-subtle rounded-2xl px-4 py-1 mb-5">
                    <div className="flex items-center justify-between py-3 border-b border-border-subtle text-sm">
                      <span className="text-ink font-medium">Translator voice</span>
                      <select
                        value={translateVoiceGender}
                        onChange={(e) => {
                          const nextGender = e.target.value === "female" ? "female" : "male";
                          setTranslateVoiceGender(nextGender);
                          setTranslateVoiceName("");
                          setTranslateEnglishVoiceName("");
                        }}
                        className="bg-paper border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                      >
                        <option value="male">Male (Default)</option>
                        <option value="female">Female</option>
                      </select>
                    </div>

                    {activeDirectMeta ? (
                      <>
                        {[activeDirectMeta.langA, activeDirectMeta.langB].map((dLang) => {
                          const dCfg = PARTNER_LANGS[dLang] || PARTNER_LANGS.en;
                          const dVoices =
                            availablePartnerVoices[dLang] ||
                            DEFAULT_PARTNER_VOICES[dLang] ||
                            DEFAULT_ENGLISH_VOICES;
                          return (
                            <div key={dLang} className="py-3 border-b border-border-subtle">
                              <label className="block text-[11px] font-semibold text-ink-muted mb-1.5">
                                {dCfg.name} speaker (Neural Voice)
                              </label>
                              {dLang === "en" ? (
                                <select
                                  value={translateEnglishVoiceName}
                                  onChange={(e) => setTranslateEnglishVoiceName(e.target.value)}
                                  className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                                >
                                  <option value="">
                                    Auto ({translateVoiceGender === "male" ? "Male — Charon" : "Female — Kore"})
                                  </option>
                                  {availableEnglishVoices.map((v) => (
                                    <option key={v.id} value={v.id}>
                                      {v.label}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <select
                                  value={translatePartnerVoices[dLang] || ""}
                                  onChange={(e) =>
                                    setTranslatePartnerVoices((prev) => ({
                                      ...prev,
                                      [dLang]: e.target.value,
                                    }))
                                  }
                                  className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                                >
                                  <option value="">
                                    Auto ({translateVoiceGender === "male" ? "Male" : "Female"} Default)
                                  </option>
                                  {dVoices.map((v) => (
                                    <option key={v.id} value={v.id}>
                                      {v.label}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          );
                        })}
                        {(activeDirectMeta.langA === "zh" || activeDirectMeta.langB === "zh") && (
                          <div className="flex items-center justify-between py-3 text-sm">
                            <span className="text-ink font-medium">Chinese script</span>
                            <select
                              value={translateChineseScript}
                              onChange={(e) =>
                                setTranslateChineseScript(
                                  e.target.value === "traditional" ? "traditional" : "simplified"
                                )
                              }
                              className="bg-paper border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                            >
                              <option value="simplified">Simplified (简体中文)</option>
                              <option value="traditional">Traditional (繁體中文)</option>
                            </select>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="py-3 border-b border-border-subtle">
                          <label className="block text-[11px] font-semibold text-ink-muted mb-1.5">
                            {activePartnerCfg.name} speaker (Neural Voice)
                          </label>
                          {effectivePartnerLang === "en" ? (
                            <select
                              value={translateEnglishVoiceName}
                              onChange={(e) => setTranslateEnglishVoiceName(e.target.value)}
                              className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                            >
                              <option value="">
                                Auto ({translateVoiceGender === "male" ? "Male — Charon" : "Female — Kore"})
                              </option>
                              {availableEnglishVoices.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <select
                              value={translatePartnerVoices[effectivePartnerLang] || ""}
                              onChange={(e) =>
                                setTranslatePartnerVoices((prev) => ({
                                  ...prev,
                                  [effectivePartnerLang]: e.target.value,
                                }))
                              }
                              className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                            >
                              <option value="">
                                Auto ({translateVoiceGender === "male" ? "Male" : "Female"} Default)
                              </option>
                              {activePartnerVoiceList.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        {effectivePartnerLang === "zh" && (
                          <div className="flex items-center justify-between py-3 border-b border-border-subtle text-sm">
                            <span className="text-ink font-medium">Chinese script</span>
                            <select
                              value={translateChineseScript}
                              onChange={(e) =>
                                setTranslateChineseScript(
                                  e.target.value === "traditional" ? "traditional" : "simplified"
                                )
                              }
                              className="bg-paper border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                            >
                              <option value="simplified">Simplified (简体中文)</option>
                              <option value="traditional">Traditional (繁體中文)</option>
                            </select>
                          </div>
                        )}

                        {dialectVoices.length > 0 && (
                          <div className="py-3 border-b border-border-subtle">
                            <label className="block text-[11px] font-semibold text-ink-muted mb-1.5">
                              Tibetan speaker ({activeDialectGroup.toUpperCase()} · Monlam)
                            </label>
                            <select
                              value={translateVoiceName}
                              onChange={(e) => setTranslateVoiceName(e.target.value)}
                              className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                            >
                              <option value="">
                                Auto ({translateVoiceGender === "male" ? "Male" : "Female"} Default)
                              </option>
                              {dialectVoices.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="flex items-center justify-between py-3 text-sm">
                          <span className="text-ink font-medium">Dialect</span>
                          <select
                            value={dialect}
                            onChange={(e) => handleDialectChange(e.target.value as DialectId)}
                            className="bg-paper border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                          >
                            {DIALECT_OPTIONS.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}

              {mode === "tutor" && (
                <>
                  {/* TUTOR VOICES (DEFAULT: FEMALE) */}
                  <div className="text-[11px] font-bold uppercase tracking-widest text-brand-dark mb-1.5">
                    Tutor Voices · Default Female
                  </div>

                  <div className="bg-surface border border-border-subtle rounded-2xl px-4 py-1 mb-5">
                    <div className="flex items-center justify-between py-3 border-b border-border-subtle text-sm">
                      <span className="text-ink font-medium">Tutor voice</span>
                      <select
                        value={voiceGender}
                        onChange={(e) => {
                          const nextGender = e.target.value === "male" ? "male" : "female";
                          setVoiceGender(nextGender);
                          setVoiceName("");
                          setEnglishVoiceName("");
                        }}
                        className="bg-paper border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                      >
                        <option value="female">Female (Default)</option>
                        <option value="male">Male</option>
                      </select>
                    </div>

                    <div className="py-3 border-b border-border-subtle">
                      <label className="block text-[11px] font-semibold text-ink-muted mb-1.5">
                        English speaker (Neural Voice)
                      </label>
                      <select
                        value={englishVoiceName}
                        onChange={(e) => setEnglishVoiceName(e.target.value)}
                        className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                      >
                        <option value="">
                          Auto ({voiceGender === "male" ? "Male — Charon" : "Female — Kore"})
                        </option>
                        {availableEnglishVoices.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {dialectVoices.length > 0 && (
                      <div className="py-3 border-b border-border-subtle">
                        <label className="block text-[11px] font-semibold text-ink-muted mb-1.5">
                          Tibetan speaker ({activeDialectGroup.toUpperCase()} · Monlam)
                        </label>
                        <select
                          value={voiceName}
                          onChange={(e) => setVoiceName(e.target.value)}
                          className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                        >
                          <option value="">
                            Auto ({voiceGender === "male" ? "Male" : "Female"} Default)
                          </option>
                          {dialectVoices.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="flex items-center justify-between py-3 text-sm">
                      <span className="text-ink font-medium">Dialect</span>
                      <select
                        value={dialect}
                        onChange={(e) => handleDialectChange(e.target.value as DialectId)}
                        className="bg-paper border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                      >
                        {DIALECT_OPTIONS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* PLAYBACK & DISPLAY SECTION */}
              <div className="text-[11px] font-bold uppercase tracking-widest text-ink-muted mb-1.5">
                Playback &amp; Display
              </div>

              <div className="bg-surface border border-border-subtle rounded-2xl px-4 py-1 mb-5">
                {/* Auto-speak translations (Translator only) */}
                {mode === "translate" && (
                  <div className="flex items-center justify-between py-3 border-b border-border-subtle text-sm">
                    <span className="text-ink">Auto-speak translations</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={translateAutoSpeak}
                      onClick={() => setTranslateAutoSpeak((v) => !v)}
                      className={`w-10 h-[22px] rounded-full transition-colors relative cursor-pointer ${
                        translateAutoSpeak ? "bg-brand" : "bg-border-subtle"
                      }`}
                    >
                      <span
                        className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-xs transition-all ${
                          translateAutoSpeak ? "left-[21px]" : "left-[3px]"
                        }`}
                      />
                    </button>
                  </div>
                )}

                {mode === "tutor" && (
                  <>
                    {/* Auto-speak replies */}
                    <div className="flex items-center justify-between py-3 border-b border-border-subtle text-sm">
                      <span className="text-ink">Auto-speak tutor replies</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoPlayTts}
                        onClick={() => setAutoPlayTts((v) => !v)}
                        className={`w-10 h-[22px] rounded-full transition-colors relative cursor-pointer ${
                          autoPlayTts ? "bg-brand" : "bg-border-subtle"
                        }`}
                      >
                        <span
                          className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-xs transition-all ${
                            autoPlayTts ? "left-[21px]" : "left-[3px]"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Gloss toggle */}
                    <div className="flex items-center justify-between py-3 border-b border-border-subtle text-sm">
                      <span className="text-ink">Gloss (English meaning)</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={showGloss}
                        onClick={() => setShowGloss((v) => !v)}
                        className={`w-10 h-[22px] rounded-full transition-colors relative cursor-pointer ${
                          showGloss ? "bg-brand" : "bg-border-subtle"
                        }`}
                      >
                        <span
                          className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-xs transition-all ${
                            showGloss ? "left-[21px]" : "left-[3px]"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Phonetics toggle */}
                    <div className="flex items-center justify-between py-3 border-b border-border-subtle text-sm">
                      <span className="text-ink">Phonetics</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={showPhonetics}
                        onClick={() => setShowPhonetics((v) => !v)}
                        className={`w-10 h-[22px] rounded-full transition-colors relative cursor-pointer ${
                          showPhonetics ? "bg-brand" : "bg-border-subtle"
                        }`}
                      >
                        <span
                          className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-xs transition-all ${
                            showPhonetics ? "left-[21px]" : "left-[3px]"
                          }`}
                        />
                      </button>
                    </div>
                  </>
                )}

                {/* Speaking speed */}
                <div
                  className={`flex items-center justify-between py-3 text-sm ${
                    mode === "tutor" ? "border-b border-border-subtle" : ""
                  }`}
                >
                  <span className="text-ink">Speaking speed</span>
                  <select
                    value={speed}
                    onChange={(e) => setSpeed(e.target.value as SpeedId)}
                    className="bg-paper border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:border-brand cursor-pointer"
                  >
                    {SPEED_OPTIONS.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Auto-send voice (Tutor only) */}
                {mode === "tutor" && (
                  <div className="flex items-center justify-between py-3 text-sm">
                    <span className="text-ink">Auto-send voice</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoSendVoice}
                      onClick={() => setAutoSendVoice((v) => !v)}
                      className={`w-10 h-[22px] rounded-full transition-colors relative cursor-pointer ${
                        autoSendVoice ? "bg-brand" : "bg-border-subtle"
                      }`}
                    >
                      <span
                        className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-xs transition-all ${
                          autoSendVoice ? "left-[21px]" : "left-[3px]"
                        }`}
                      />
                    </button>
                  </div>
                )}
              </div>

              {/* MICROPHONE SECTION */}
              <div className="text-[11px] font-bold uppercase tracking-widest text-ink-muted mb-1.5">
                Audio Input
              </div>

              <div className="bg-surface border border-border-subtle rounded-2xl p-4">
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Microphone
                </label>
                <select
                  value={selectedMicId}
                  onChange={(e) => setSelectedMicId(e.target.value)}
                  className="w-full bg-paper border border-border-subtle rounded-lg px-3 py-2 text-xs text-ink focus:outline-none focus:border-brand cursor-pointer"
                >
                  <option value="">System Default Mic</option>
                  {audioDevices.map((d) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-4 bg-surface border-t border-border-subtle shrink-0">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="w-full bg-ink hover:bg-ink-light text-white font-bold text-xs py-3 rounded-full cursor-pointer"
              >
                Done
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

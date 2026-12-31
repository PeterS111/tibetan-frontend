// app/components/admin/OwnerAiAndDevTabs.tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@clerk/clerk-react";
import {
  RefreshCw,
  Download,
  Search,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Plus,
  Trash2,
  Coins,
  Cpu,
  Volume2,
  Activity,
  Database,
  CheckCircle2,
  Clock,
  Users,
  Play,
  Square,
  Wrench,
  ChevronDown,
  ChevronUp,
  Turtle,
} from "lucide-react";
import {
  applyAudioPlaybackRate,
  bindPlaybackRateGuards,
} from "@/app/lib/audioPlayback";

interface AiPricingRates {
  gemini_input_per_1m_usd: number;
  gemini_audio_input_per_1m_usd?: number;
  gemini_cached_per_1m_usd: number;
  gemini_output_per_1m_usd: number;
  monlam_tts_per_1k_chars_usd: number;
  monlam_tts_per_min_usd?: number;
  usd_to_gbp: number;
}

interface AiUsageSummary {
  days: number;
  since_date: string;
  total_requests: number;
  chat_requests: number;
  stt_requests: number;
  eval_requests: number;
  tts_live_requests: number;
  tts_cache_hits: number;
  tts_local_hits: number;
  tts_error_requests: number;
  tts_rate_limited_requests?: number;
  tts_live_chars: number;
  tts_total_chars: number;
  tts_cache_hit_rate_pct: number;
  input_tokens: number;
  text_input_tokens?: number;
  audio_input_tokens?: number;
  cached_input_tokens: number;
  output_tokens: number;
  thought_tokens: number;
  total_tokens: number;
  audio_seconds: number;
  stt_eval_audio_seconds?: number;
  tts_audio_seconds?: number;
  total_cost_usd: number;
  total_cost_gbp: number;
  gemini_cost_usd: number;
  gemini_cost_gbp?: number;
  tts_cost_usd: number;
  tts_cost_gbp?: number;
  unique_users: number;
  unique_conversations: number;
  gemini_configured?: boolean;
  monlam_configured?: boolean;
  tts_mode?: string;
  daily_token_limit?: number;
}

interface DailyUserRow {
  usage_date: string;
  user_id: string;
  user_email: string;
  request_count: number;
  chat_count: number;
  stt_count: number;
  eval_count: number;
  tts_live_count: number;
  tts_cache_hits: number;
  input_tokens: number;
  audio_input_tokens?: number;
  cached_input_tokens: number;
  output_tokens: number;
  thought_tokens: number;
  total_tokens: number;
  audio_seconds: number;
  tts_audio_seconds?: number;
  tts_live_chars: number;
  cost_usd: number;
  cost_gbp: number;
}

interface ConversationRow {
  conversation_id: string;
  user_id: string;
  user_email: string;
  mode: string;
  started_at: string;
  last_activity_at: string;
  request_count: number;
  chat_count: number;
  stt_count: number;
  eval_count: number;
  tts_live_count: number;
  tts_cache_hits: number;
  input_tokens: number;
  audio_input_tokens?: number;
  cached_input_tokens: number;
  output_tokens: number;
  thought_tokens: number;
  total_tokens: number;
  tts_live_chars: number;
  tts_audio_seconds?: number;
  cost_usd: number;
  cost_gbp: number;
}

interface RequestRow {
  id: number;
  created_at: string;
  user_email: string;
  conversation_id: string;
  endpoint: string;
  mode: string;
  level: string;
  dialect: string;
  input_tokens: number;
  audio_input_tokens?: number;
  cached_input_tokens: number;
  output_tokens: number;
  thought_tokens: number;
  total_tokens: number;
  audio_seconds: number;
  tts_chars: number;
  tts_source: string;
  latency_ms: number;
  status: string;
  error_code: string;
  finish_reason?: string;
  model_version?: string;
  upstream_request_id?: string;
  cost_usd: number;
  cost_gbp: number;
}

interface TtsCacheStats {
  cached_clips: number;
  total_hits: number;
  total_kb: number;
  total_audio_seconds?: number;
}

interface VoiceOption {
  id: string;
  label: string;
  dialect: string;
}

interface AiUsagePayload {
  pricing: AiPricingRates;
  summary: AiUsageSummary;
  daily_by_user: DailyUserRow[];
  by_conversation: ConversationRow[];
  recent_requests: RequestRow[];
  tts_cache_stats: TtsCacheStats;
  available_voices?: VoiceOption[];
}

interface TtsTestResult {
  ok: boolean;
  source?: string;
  endpoint_used?: string;
  http_status?: number;
  voice_name?: string;
  char_count?: number;
  latency_ms?: number;
  upstream_latency_ms?: number | null;
  monlam_latency_ms?: number | null;
  byte_size?: number;
  audio_seconds?: number;
  mime_type?: string;
  reported_cost_usd?: number | null;
  effective_cost_usd?: number;
  inferred_usd_per_1k_chars?: number | null;
  inferred_usd_per_min?: number | null;
  service_request_id?: string;
  raw_json_keys?: string[];
  response_headers?: Record<string, string>;
  audio_base64?: string;
  error_code?: string;
  error_detail?: string;
}

interface AllowlistRow {
  email: string;
  note: string;
  is_owner: boolean;
  added_by: string;
  created_at: string;
}

const FALLBACK_VOICES: VoiceOption[] = [
  { id: "lhasa_female", label: "Lhasa Female (Default)", dialect: "lhasa" },
  { id: "lhasa_male", label: "Lhasa Male (Default)", dialect: "lhasa" },
  { id: "amdo_female", label: "Amdo Female (Default)", dialect: "amdo" },
  { id: "amdo_male", label: "Amdo Male (Default)", dialect: "amdo" },
  { id: "kham_female", label: "Kham Female (Default)", dialect: "kham" },
  { id: "kham_male", label: "Kham Male (Default)", dialect: "kham" },
];

function fmtUsd(val: number): string {
  const n = Number(val) || 0;
  if (n > 0 && n < 0.01) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(2)}`;
}

function fmtGbp(val: number): string {
  const n = Number(val) || 0;
  if (n > 0 && n < 0.01) return `£${n.toFixed(4)}`;
  return `£${n.toFixed(2)}`;
}

function fmtInt(val: number): string {
  return (Number(val) || 0).toLocaleString("en-GB");
}

function fmtSecs(val: number | undefined): string {
  const n = Number(val) || 0;
  if (n <= 0) return "0s";
  if (n < 60) return `${n.toFixed(n < 10 ? 1 : 0)}s`;
  const m = Math.floor(n / 60);
  const s = Math.round(n % 60);
  return `${m}m ${s}s`;
}

function fmtTimeShort(iso: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function csvCell(v: unknown): string {
  const s = String(v ?? "").replace(/\r?\n/g, " ");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

// ============================================================================
// TAB 2: AI USAGE, COST METERING & LIVE MONLAM DIAGNOSTICS
// ============================================================================
export function OwnerAiUsageTab({
  vaultToken,
  onUnauthorized,
}: {
  vaultToken: string;
  onUnauthorized: (notice?: string) => void;
}) {
  const { getToken } = useAuth();

  const [days, setDays] = useState<number>(30);
  const [emailFilter, setEmailFilter] = useState<string>("");
  const [activeSubView, setActiveSubView] = useState<"daily" | "conversations" | "requests">("daily");
  const [data, setData] = useState<AiUsagePayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live Monlam TTS Diagnostic state
  const [diagOpen, setDiagOpen] = useState<boolean>(false);
  const [diagText, setDiagText] = useState<string>("བཀྲ་ཤིས་བདེ་ལེགས།");
  const [diagVoice, setDiagVoice] = useState<string>("lhasa_female");
  const [diagMode, setDiagMode] = useState<"sync" | "stream">("sync");
  const [diagBypassCache, setDiagBypassCache] = useState<boolean>(true);
  const [diagRunning, setDiagRunning] = useState<boolean>(false);
  const [diagResult, setDiagResult] = useState<TtsTestResult | null>(null);
  const [diagShowDetails, setDiagShowDetails] = useState<boolean>(false);
  const [diagPlayingMode, setDiagPlayingMode] = useState<"normal" | "slow" | null>(null);
  const diagAudioRef = useRef<HTMLAudioElement | null>(null);
  const diagRateGuardCleanupRef = useRef<(() => void) | null>(null);

  const stopDiagAudio = useCallback(() => {
    if (diagRateGuardCleanupRef.current) {
      diagRateGuardCleanupRef.current();
      diagRateGuardCleanupRef.current = null;
    }
    if (diagAudioRef.current) {
      diagAudioRef.current.onended = null;
      diagAudioRef.current.onerror = null;
      try {
        diagAudioRef.current.pause();
        diagAudioRef.current.currentTime = 0;
      } catch {}
      diagAudioRef.current = null;
    }
    setDiagPlayingMode(null);
  }, []);

  useEffect(() => {
    return () => stopDiagAudio();
  }, [stopDiagAudio]);

  const loadUsage = useCallback(
    async (isRefresh = false) => {
      if (!vaultToken) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMsg(null);

      try {
        const clerkToken = await getToken();
        if (!clerkToken) throw new Error("Authentication unavailable.");

        const qs = new URLSearchParams({ days: String(days) });
        if (emailFilter.trim()) qs.set("user_email", emailFilter.trim());

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/ai-usage?${qs.toString()}`,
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

        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Could not load AI usage analytics.");
        setData(json);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Could not load AI usage analytics.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [vaultToken, days, emailFilter, getToken, onUnauthorized]
  );

  useEffect(() => {
    loadUsage(false);
  }, [loadUsage]);

  const handleRunMonlamTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaultToken || diagRunning) return;
    stopDiagAudio();
    setDiagRunning(true);
    setDiagResult(null);

    try {
      const clerkToken = await getToken();
      if (!clerkToken) throw new Error("Authentication unavailable.");

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/ai/test-tts`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${clerkToken}`,
          "X-Payments-Token": vaultToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: diagText.trim() || "བཀྲ་ཤིས་བདེ་ལེགས།",
          voice_name: diagVoice,
          mode: diagMode,
          bypass_cache: diagBypassCache,
        }),
      });

      if (res.status === 401) {
        onUnauthorized("Your Owner Vault session expired. Please unlock again.");
        return;
      }

      const json: TtsTestResult = await res.json();
      setDiagResult(json);
      loadUsage(true);
    } catch (err: unknown) {
      setDiagResult({
        ok: false,
        error_code: "network_error",
        error_detail: err instanceof Error ? err.message : "Request failed.",
      });
    } finally {
      setDiagRunning(false);
    }
  };

  const handlePlayDiagAudio = async (playMode: "normal" | "slow" = "normal") => {
    if (!diagResult?.audio_base64) return;
    if (diagPlayingMode === playMode) {
      stopDiagAudio();
      return;
    }
    stopDiagAudio();
    const targetRate = playMode === "slow" ? 0.8 : 1.0;
    const mime = diagResult.mime_type || "audio/mpeg";
    const audio = new Audio();
    applyAudioPlaybackRate(audio, targetRate);
    audio.src = `data:${mime};base64,${diagResult.audio_base64}`;
    applyAudioPlaybackRate(audio, targetRate);
    diagAudioRef.current = audio;
    diagRateGuardCleanupRef.current = bindPlaybackRateGuards(audio, () => targetRate);
    audio.onended = () => stopDiagAudio();
    audio.onerror = () => stopDiagAudio();
    try {
      setDiagPlayingMode(playMode);
      await audio.play();
      applyAudioPlaybackRate(audio, targetRate);
    } catch {
      stopDiagAudio();
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    let headers: string[] = [];
    let rows: unknown[][] = [];
    const filename = `loplao-ai-usage-${activeSubView}-${days}d.csv`;

    if (activeSubView === "daily") {
      headers = [
        "Date (UTC)",
        "User Email",
        "Total Requests",
        "Chat",
        "STT",
        "Pronunciation Eval",
        "TTS Live Calls",
        "TTS Cache/Local Hits",
        "TTS Live Chars",
        "TTS Audio Seconds",
        "Input Tokens (Total Non-Cached)",
        "Audio Input Tokens",
        "Cached Tokens",
        "Output Tokens",
        "Thought Tokens",
        "Total Tokens",
        "Total Audio Seconds",
        "Cost (USD)",
        "Cost (GBP)",
      ];
      rows = data.daily_by_user.map((d) => [
        d.usage_date,
        d.user_email,
        d.request_count,
        d.chat_count,
        d.stt_count,
        d.eval_count,
        d.tts_live_count,
        d.tts_cache_hits,
        d.tts_live_chars,
        d.tts_audio_seconds ?? 0,
        d.input_tokens,
        d.audio_input_tokens ?? 0,
        d.cached_input_tokens,
        d.output_tokens,
        d.thought_tokens,
        d.total_tokens,
        d.audio_seconds,
        d.cost_usd.toFixed(6),
        d.cost_gbp.toFixed(6),
      ]);
    } else if (activeSubView === "conversations") {
      headers = [
        "Conversation ID",
        "User Email",
        "Mode",
        "Started At",
        "Last Activity",
        "Requests",
        "Chat",
        "STT",
        "Eval",
        "TTS Live",
        "TTS Cache Hits",
        "TTS Live Chars",
        "TTS Audio Seconds",
        "Audio Input Tokens",
        "Total Tokens",
        "Cost (USD)",
        "Cost (GBP)",
      ];
      rows = data.by_conversation.map((c) => [
        c.conversation_id,
        c.user_email,
        c.mode,
        c.started_at,
        c.last_activity_at,
        c.request_count,
        c.chat_count,
        c.stt_count,
        c.eval_count,
        c.tts_live_count,
        c.tts_cache_hits,
        c.tts_live_chars,
        c.tts_audio_seconds ?? 0,
        c.audio_input_tokens ?? 0,
        c.total_tokens,
        c.cost_usd.toFixed(6),
        c.cost_gbp.toFixed(6),
      ]);
    } else {
      headers = [
        "Timestamp",
        "User Email",
        "Conversation ID",
        "Endpoint",
        "Mode",
        "Level",
        "Dialect",
        "Input Tokens",
        "Audio Input Tokens",
        "Cached Tokens",
        "Output Tokens",
        "Thought Tokens",
        "Total Tokens",
        "Audio Seconds",
        "TTS Chars",
        "TTS Source",
        "Latency (ms)",
        "Status",
        "Error Code",
        "Finish Reason",
        "Model Version",
        "Upstream Request ID",
        "Cost (USD)",
        "Cost (GBP)",
      ];
      rows = data.recent_requests.map((r) => [
        r.created_at,
        r.user_email,
        r.conversation_id,
        r.endpoint,
        r.mode,
        r.level,
        r.dialect,
        r.input_tokens,
        r.audio_input_tokens ?? 0,
        r.cached_input_tokens,
        r.output_tokens,
        r.thought_tokens,
        r.total_tokens,
        r.audio_seconds,
        r.tts_chars,
        r.tts_source,
        r.latency_ms,
        r.status,
        r.error_code,
        r.finish_reason ?? "",
        r.model_version ?? "",
        r.upstream_request_id ?? "",
        r.cost_usd.toFixed(6),
        r.cost_gbp.toFixed(6),
      ]);
    }

    const csv = [headers, ...rows].map((line) => line.map(csvCell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-ink-muted">
        <Loader2 size={30} className="animate-spin text-brand mb-3" />
        <p className="text-sm font-medium">Loading AI token &amp; cost metering...</p>
      </div>
    );
  }

  const s = data?.summary;
  const p = data?.pricing;
  const cacheStats = data?.tts_cache_stats;
  const voices =
    data?.available_voices && data.available_voices.length > 0
      ? data.available_voices
      : FALLBACK_VOICES;
  const fx = p?.usd_to_gbp ?? 0.79;
  const geminiGbp = s?.gemini_cost_gbp ?? (s?.gemini_cost_usd ?? 0) * fx;
  const ttsGbp = s?.tts_cost_gbp ?? (s?.tts_cost_usd ?? 0) * fx;
  const textInTok = s?.text_input_tokens ?? Math.max(0, (s?.input_tokens ?? 0) - (s?.audio_input_tokens ?? 0));
  const audioInTok = s?.audio_input_tokens ?? 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Controls Bar */}
      <div className="bg-surface border border-border-subtle rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={emailFilter}
              onChange={(e) => setEmailFilter(e.target.value)}
              placeholder="Filter by developer email..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
          </div>

          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="px-3.5 py-2 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-xs sm:text-sm font-semibold text-ink focus:outline-none cursor-pointer"
          >
            <option value={1}>Today (UTC)</option>
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
            <option value={365}>Last 365 Days</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDiagOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
              diagOpen
                ? "bg-brand text-ink border-brand"
                : "bg-brand-light/70 border-brand/40 text-ink hover:border-ink"
            }`}
          >
            <Wrench size={13} />
            Test Monlam TTS
          </button>

          <button
            type="button"
            onClick={() => loadUsage(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-paper border border-border-strong hover:border-ink text-xs font-bold text-ink cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink hover:bg-ink-light text-white text-xs font-bold cursor-pointer disabled:opacity-40"
          >
            <Download size={13} />
            Export CSV
          </button>
        </div>
      </div>

      {/* LIVE MONLAM TTS DIAGNOSTIC PANEL */}
      {diagOpen && (
        <div className="bg-surface border-2 border-brand/50 rounded-2xl p-5 shadow-sm space-y-4 animate-in fade-in duration-150">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-0.5">
                Owner Live Diagnostic
              </div>
              <h3 className="font-serif text-xl text-ink">Test Monlam Tibetan TTS &amp; Verify Real Cost</h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Use <strong>Sync JSON</strong> to see Monlam&apos;s exact reported USD cost and auto-computed{" "}
                <code>$/1K chars</code> rate, or test <strong>WAV Stream</strong> for low-latency production playback.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <span
                className={`px-2.5 py-1 rounded-full border ${
                  s?.monlam_configured
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                {s?.monlam_configured ? "MONLAM_API_KEY Set" : "MONLAM_API_KEY Missing"}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-paper border border-border-subtle text-ink-muted">
                Live Mode: {s?.tts_mode === "sync_json" ? "Sync JSON" : "WAV Stream"}
              </span>
            </div>
          </div>

          <form onSubmit={handleRunMonlamTest} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                Tibetan Phrase
              </label>
              <input
                type="text"
                value={diagText}
                maxLength={500}
                onChange={(e) => setDiagText(e.target.value)}
                placeholder="བཀྲ་ཤིས་བདེ་ལེགས།"
                className="w-full px-3.5 py-2 rounded-xl bg-paper/70 border border-border-strong focus:border-ink font-tibetan text-xl leading-[1.6] text-ink focus:outline-none"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                Tibetan Voice ({voices.length} Official Voices)
              </label>
              <select
                value={diagVoice}
                onChange={(e) => setDiagVoice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-xs font-semibold text-ink focus:outline-none cursor-pointer"
              >
                {voices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
                Endpoint Mode
              </label>
              <select
                value={diagMode}
                onChange={(e) => setDiagMode(e.target.value === "stream" ? "stream" : "sync")}
                className="w-full px-3 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-xs font-semibold text-ink focus:outline-none cursor-pointer"
              >
                <option value="sync">Sync JSON (Shows Exact Cost)</option>
                <option value="stream">WAV Stream (Production)</option>
              </select>
            </div>

            <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-ink-light cursor-pointer">
                <input
                  type="checkbox"
                  checked={diagBypassCache}
                  onChange={(e) => setDiagBypassCache(e.target.checked)}
                  className="accent-ink"
                />
                <span>Bypass local &amp; Supabase cache (force 1 live Monlam API call)</span>
              </label>

              <button
                type="submit"
                disabled={diagRunning || !diagText.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink hover:bg-ink-light text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {diagRunning ? <Loader2 size={14} className="animate-spin" /> : <Volume2 size={14} />}
                {diagRunning ? "Testing Monlam..." : "Run Live TTS Test"}
              </button>
            </div>
          </form>

          {diagResult && (
            <div
              className={`rounded-2xl p-4 border text-xs space-y-3 ${
                diagResult.ok
                  ? "bg-emerald-50/70 border-emerald-200 text-ink"
                  : "bg-rose-50 border-rose-200 text-rose-900"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  {diagResult.ok ? (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle size={16} className="text-rose-600 shrink-0" />
                  )}
                  <span>
                    {diagResult.ok
                      ? `Success · HTTP ${diagResult.http_status ?? 200} (${diagResult.endpoint_used})`
                      : `Failed · ${diagResult.error_code || "error"} (HTTP ${diagResult.http_status ?? "—"})`}
                  </span>
                </div>

                {diagResult.ok && diagResult.audio_base64 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayDiagAudio("normal")}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                        diagPlayingMode === "normal"
                          ? "bg-brand text-ink"
                          : "bg-ink text-white hover:bg-ink-light"
                      }`}
                    >
                      {diagPlayingMode === "normal" ? (
                        <Square size={11} fill="currentColor" />
                      ) : (
                        <Play size={11} fill="currentColor" />
                      )}
                      {diagPlayingMode === "normal" ? "Stop" : "Play Normal (1×)"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePlayDiagAudio("slow")}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
                        diagPlayingMode === "slow"
                          ? "border-brand bg-brand text-ink"
                          : "border-border-subtle bg-surface text-ink hover:border-ink"
                      }`}
                    >
                      {diagPlayingMode === "slow" ? (
                        <Square size={11} fill="currentColor" />
                      ) : (
                        <Turtle size={13} />
                      )}
                      {diagPlayingMode === "slow" ? "Stop" : "Play Slow (0.8×)"}
                    </button>
                  </div>
                )}
              </div>

              {diagResult.ok ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-surface rounded-xl p-2.5 border border-border-subtle">
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold">
                        Latency &amp; Clip
                      </div>
                      <div className="font-mono font-bold text-ink mt-0.5">
                        {diagResult.latency_ms}ms · {fmtSecs(diagResult.audio_seconds)}
                      </div>
                      <div className="text-[10px] text-ink-muted">
                        {Math.round((diagResult.byte_size ?? 0) / 1024)} KB ({diagResult.mime_type})
                      </div>
                    </div>

                    <div className="bg-surface rounded-xl p-2.5 border border-border-subtle">
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold">
                        Monlam Reported Cost
                      </div>
                      <div className="font-mono font-bold text-ink mt-0.5">
                        {diagResult.reported_cost_usd != null
                          ? `$${diagResult.reported_cost_usd.toFixed(6)}`
                          : "Not returned (stream)"}
                      </div>
                      <div className="text-[10px] text-ink-muted">
                        {diagResult.char_count} chars · {diagResult.voice_name}
                      </div>
                    </div>

                    <div className="bg-surface rounded-xl p-2.5 border border-border-subtle">
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold">
                        Inferred Rate / 1K Chars
                      </div>
                      <div className="font-mono font-bold text-emerald-700 mt-0.5">
                        {diagResult.inferred_usd_per_1k_chars != null
                          ? `$${diagResult.inferred_usd_per_1k_chars.toFixed(4)} / 1K`
                          : "Run Sync JSON mode"}
                      </div>
                      {diagResult.inferred_usd_per_min != null && (
                        <div className="text-[10px] text-ink-muted">
                          ~${diagResult.inferred_usd_per_min.toFixed(4)} / min
                        </div>
                      )}
                    </div>

                    <div className="bg-surface rounded-xl p-2.5 border border-border-subtle">
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold">
                        Monlam Request ID
                      </div>
                      <div className="font-mono text-[11px] font-bold text-ink mt-0.5 truncate" title={diagResult.service_request_id || ""}>
                        {diagResult.service_request_id || "—"}
                      </div>
                      <div className="text-[10px] text-ink-muted">Source: {diagResult.source}</div>
                    </div>
                  </div>

                  {diagResult.inferred_usd_per_1k_chars != null &&
                    diagResult.inferred_usd_per_1k_chars > 0 && (
                      <div className="bg-surface border border-emerald-200 rounded-xl px-3 py-2 text-[11px] text-ink">
                        <strong>Tip:</strong> Set{" "}
                        <code className="bg-paper px-1.5 py-0.5 rounded font-mono">
                          MONLAM_TTS_COST_PER_1K_CHARS_USD={diagResult.inferred_usd_per_1k_chars.toFixed(6)}
                        </code>{" "}
                        in Render (or set{" "}
                        <code className="bg-paper px-1.5 py-0.5 rounded font-mono">MONLAM_TTS_PREFER_SYNC=true</code>
                        ) so every future &amp; historical live TTS call meters to the exact cent.
                      </div>
                    )}

                  {diagResult.reported_cost_usd === 0 && (
                    <div className="bg-surface border border-emerald-200 rounded-xl px-3 py-2 text-[11px] text-ink">
                      <strong>Free Allowance Active:</strong> Monlam reported{" "}
                      <code className="bg-paper px-1.5 py-0.5 rounded font-mono">$0.00</code> (covered by
                      your monthly free allowance). Once paid wallet credits are drawn, re-run Sync JSON to
                      inspect your exact <code className="bg-paper px-1 py-0.5 rounded font-mono">$/1K chars</code> rate.
                    </div>
                  )}
                </>
              ) : (
                <div className="font-mono text-[11px] bg-white/80 rounded-xl p-3 border border-rose-200 break-words">
                  {diagResult.error_detail || "No error detail returned."}
                </div>
              )}

              <button
                type="button"
                onClick={() => setDiagShowDetails((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-muted hover:text-ink cursor-pointer"
              >
                {diagShowDetails ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                {diagShowDetails ? "Hide raw headers & JSON keys" : "Show raw headers & JSON keys"}
              </button>

              {diagShowDetails && (
                <pre className="bg-ink text-paper rounded-xl p-3 text-[10px] font-mono overflow-x-auto max-h-44">
                  {JSON.stringify(
                    {
                      raw_json_keys: diagResult.raw_json_keys,
                      response_headers: diagResult.response_headers,
                    },
                    null,
                    2
                  )}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-2.5 text-sm text-rose-800">
          <AlertCircle size={17} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      {s && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-ink text-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand">
                Total Est. Cost ({s.days}d)
              </span>
              <Coins size={16} className="text-brand" />
            </div>
            <div className="font-serif text-3xl mb-1">{fmtGbp(s.total_cost_gbp)}</div>
            <div className="text-[11px] text-white/80 leading-snug">
              {fmtUsd(s.total_cost_usd)} · Gemini {fmtGbp(geminiGbp)} ({fmtUsd(s.gemini_cost_usd)}) ·
              Voice {fmtGbp(ttsGbp)} ({fmtUsd(s.tts_cost_usd)})
            </div>
          </div>

          <div className="bg-surface border border-border-subtle rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-700">
                Total AI Tokens
              </span>
              <Cpu size={16} className="text-sky-600" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl text-ink mb-1">
              {fmtInt(s.total_tokens)}
            </div>
            <div className="text-[11px] text-ink-muted leading-snug">
              Text: {fmtInt(textInTok)} · Audio: {fmtInt(audioInTok)} · Cached:{" "}
              {fmtInt(s.cached_input_tokens)} · Out+Think: {fmtInt(s.output_tokens + s.thought_tokens)}
            </div>
          </div>

          <div className="bg-surface border border-border-subtle rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                TTS Cache Hit Rate
              </span>
              <Volume2 size={16} className="text-emerald-600" />
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-serif text-2xl sm:text-3xl text-ink">
                {s.tts_cache_hit_rate_pct}%
              </span>
              {s.tts_error_requests > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-bold">
                  {s.tts_error_requests} err
                  {(s.tts_rate_limited_requests ?? 0) > 0
                    ? ` (${s.tts_rate_limited_requests} 429)`
                    : ""}
                </span>
              )}
            </div>
            <div className="text-[11px] text-ink-muted leading-snug">
              Live: {fmtInt(s.tts_live_requests)} ({fmtInt(s.tts_live_chars)} ch) · Free:{" "}
              {fmtInt(s.tts_cache_hits + s.tts_local_hits)} · Audio: {fmtSecs(s.tts_audio_seconds)}
            </div>
          </div>

          <div className="bg-surface border border-border-subtle rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-dark">
                Requests &amp; Audio
              </span>
              <Activity size={16} className="text-brand-dark" />
            </div>
            <div className="font-serif text-2xl sm:text-3xl text-ink mb-1">
              {fmtInt(s.total_requests)}
            </div>
            <div className="text-[11px] text-ink-muted leading-snug">
              {s.unique_users} user(s) · {s.unique_conversations} conv(s) · Mic{" "}
              {fmtSecs(s.stt_eval_audio_seconds ?? s.audio_seconds)} · TTS{" "}
              {fmtSecs(s.tts_audio_seconds)}
            </div>
          </div>
        </div>
      )}

      {/* Pricing Basis & Cache Health Banner */}
      {p && cacheStats && (
        <div className="bg-brand-light/55 border border-brand/35 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <strong className="uppercase tracking-wider text-[10px] text-brand-dark">
              Active Cost Formula:
            </strong>
            <span>Text In ${p.gemini_input_per_1m_usd}/1M</span>
            <span>·</span>
            <span>Audio In ${p.gemini_audio_input_per_1m_usd ?? p.gemini_input_per_1m_usd}/1M</span>
            <span>·</span>
            <span>Cached ${p.gemini_cached_per_1m_usd}/1M</span>
            <span>·</span>
            <span>Out+Think ${p.gemini_output_per_1m_usd}/1M</span>
            <span>·</span>
            <span>
              Monlam{" "}
              {p.monlam_tts_per_1k_chars_usd > 0
                ? `$${p.monlam_tts_per_1k_chars_usd}/1K ch`
                : (p.monlam_tts_per_min_usd ?? 0) > 0
                ? `$${p.monlam_tts_per_min_usd}/min`
                : "$0 fallback (click Test Monlam TTS to inspect exact rate)"}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 font-semibold text-ink-light">
            <Database size={13} className="text-brand-dark" />
            <span>
              Global TTS Cache: {fmtInt(cacheStats.cached_clips)} clips ({cacheStats.total_kb} KB ·{" "}
              {fmtSecs(cacheStats.total_audio_seconds)} · {fmtInt(cacheStats.total_hits)} saves)
            </span>
          </div>
        </div>
      )}

      {/* Sub-View Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "daily", label: `Daily by User (${data?.daily_by_user.length ?? 0})` },
            { id: "conversations", label: `By Conversation (${data?.by_conversation.length ?? 0})` },
            { id: "requests", label: `Every Request (${data?.recent_requests.length ?? 0})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubView(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              activeSubView === tab.id
                ? "bg-ink text-white shadow-2xs"
                : "bg-surface border border-border-subtle text-ink-light hover:border-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TABLE 1: DAILY USAGE & COST PER USER */}
      {activeSubView === "daily" && (
        <div className="bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-paper border-b border-border-subtle text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Date (UTC)</th>
                  <th className="px-4 py-3">Developer</th>
                  <th className="px-4 py-3">Calls (Chat / STT / Eval)</th>
                  <th className="px-4 py-3">TTS (Live / Free / Chars / Audio)</th>
                  <th className="px-4 py-3">Tokens (In / Audio / Cached / Out+Think)</th>
                  <th className="px-4 py-3 text-right">Daily Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {(!data || data.daily_by_user.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                      No AI usage recorded yet for this window. Start a session in AI Translator or AI Tutor and hit Refresh.
                    </td>
                  </tr>
                )}
                {data?.daily_by_user.map((row) => (
                  <tr key={`${row.usage_date}_${row.user_id}`} className="hover:bg-paper/50">
                    <td className="px-4 py-3 font-mono font-bold text-ink whitespace-nowrap">
                      {row.usage_date}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">{row.user_email}</td>
                    <td className="px-4 py-3 text-ink-light whitespace-nowrap">
                      {row.chat_count} / {row.stt_count} / {row.eval_count}
                      {row.audio_seconds > 0 && (
                        <span className="text-[11px] text-ink-muted ml-1">
                          ({fmtSecs(row.audio_seconds)})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-light whitespace-nowrap">
                      <span className="font-semibold text-ink">{row.tts_live_count}</span> live ·{" "}
                      <span className="text-emerald-700 font-semibold">{row.tts_cache_hits}</span> free ·{" "}
                      {fmtInt(row.tts_live_chars)} ch
                      {(row.tts_audio_seconds ?? 0) > 0 && (
                        <span className="text-ink-muted"> · {fmtSecs(row.tts_audio_seconds)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-light whitespace-nowrap font-mono text-[11px]">
                      {fmtInt(row.input_tokens)} / {fmtInt(row.audio_input_tokens ?? 0)} /{" "}
                      {fmtInt(row.cached_input_tokens)} / {fmtInt(row.output_tokens + row.thought_tokens)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="font-bold text-ink">{fmtGbp(row.cost_gbp)}</div>
                      <div className="text-[10px] text-ink-muted">{fmtUsd(row.cost_usd)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TABLE 2: PER-CONVERSATION TOTAL COST */}
      {activeSubView === "conversations" && (
        <div className="bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-paper border-b border-border-subtle text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-4 py-3">Developer</th>
                  <th className="px-4 py-3">Mode &amp; Conv ID</th>
                  <th className="px-4 py-3">Turns (Chat / STT / Eval)</th>
                  <th className="px-4 py-3">TTS (Live / Free / Audio)</th>
                  <th className="px-4 py-3">Total Tokens</th>
                  <th className="px-4 py-3 text-right">Conversation Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {(!data || data.by_conversation.length === 0) && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                      No conversations recorded yet for this window.
                    </td>
                  </tr>
                )}
                {data?.by_conversation.map((c) => (
                  <tr key={c.conversation_id} className="hover:bg-paper/50">
                    <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                      {fmtTimeShort(c.last_activity_at)}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">{c.user_email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-brand-light text-ink text-[10px] font-bold uppercase tracking-wider mr-1.5">
                        {c.mode || "chat"}
                      </span>
                      <span className="font-mono text-[10px] text-ink-muted">
                        {c.conversation_id.slice(0, 22)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-light whitespace-nowrap">
                      {c.chat_count} / {c.stt_count} / {c.eval_count}
                    </td>
                    <td className="px-4 py-3 text-ink-light whitespace-nowrap">
                      {c.tts_live_count} live ({fmtInt(c.tts_live_chars)} ch) ·{" "}
                      <span className="text-emerald-700 font-semibold">{c.tts_cache_hits}</span> free
                      {(c.tts_audio_seconds ?? 0) > 0 && (
                        <span className="text-ink-muted"> · {fmtSecs(c.tts_audio_seconds)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink">
                      {fmtInt(c.total_tokens)}
                      {(c.audio_input_tokens ?? 0) > 0 && (
                        <span className="text-[10px] text-ink-muted ml-1">
                          ({fmtInt(c.audio_input_tokens ?? 0)} aud)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="font-bold text-ink">{fmtGbp(c.cost_gbp)}</div>
                      <div className="text-[10px] text-ink-muted">{fmtUsd(c.cost_usd)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TABLE 3: EVERY INDIVIDUAL REQUEST */}
      {activeSubView === "requests" && (
        <div className="bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-paper border-b border-border-subtle text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Developer</th>
                  <th className="px-4 py-3">Endpoint &amp; Mode</th>
                  <th className="px-4 py-3">Tokens / Chars &amp; Audio</th>
                  <th className="px-4 py-3">Latency &amp; Status</th>
                  <th className="px-4 py-3 text-right">Request Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {(!data || data.recent_requests.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                      No requests logged yet for this window.
                    </td>
                  </tr>
                )}
                {data?.recent_requests.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-paper/50"
                    title={
                      [
                        r.model_version ? `Model: ${r.model_version}` : "",
                        r.upstream_request_id ? `Req ID: ${r.upstream_request_id}` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ") || undefined
                    }
                  >
                    <td className="px-4 py-2.5 text-ink-muted whitespace-nowrap">
                      {fmtTimeShort(r.created_at)}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-ink max-w-[170px] truncate">
                      {r.user_email}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mr-1.5 ${
                          r.endpoint === "tts"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : r.endpoint === "chat"
                            ? "bg-sky-50 text-sky-800 border border-sky-200"
                            : r.endpoint === "live_transcribe"
                            ? "bg-violet-50 text-violet-800 border border-violet-200"
                            : "bg-brand-light text-ink border border-brand/30"
                        }`}
                      >
                        {r.endpoint === "live_transcribe" ? "Live Text" : r.endpoint}
                      </span>
                      {r.mode && <span className="text-[11px] text-ink-muted">{r.mode}</span>}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-ink-light whitespace-nowrap">
                      {r.endpoint === "tts" ? (
                        <span>
                          {fmtInt(r.tts_chars)} ch
                          {r.audio_seconds > 0 ? ` · ${fmtSecs(r.audio_seconds)}` : ""} ·{" "}
                          <strong
                            className={
                              r.tts_source === "monlam_live" ? "text-amber-700" : "text-emerald-700"
                            }
                          >
                            {r.tts_source === "monlam_live"
                              ? "Live API"
                              : r.tts_source === "local_wav"
                              ? "Local WAV (Free)"
                              : "Cache (Free)"}
                          </strong>
                        </span>
                      ) : (
                        <span>
                          In {fmtInt(r.input_tokens)}
                          {(r.audio_input_tokens ?? 0) > 0
                            ? ` (${fmtInt(r.audio_input_tokens ?? 0)} aud)`
                            : ""}{" "}
                          · Ca {fmtInt(r.cached_input_tokens)} · Out{" "}
                          {fmtInt(r.output_tokens + r.thought_tokens)}
                          {r.audio_seconds > 0 ? ` · ${fmtSecs(r.audio_seconds)}` : ""}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted mr-2">
                        <Clock size={11} /> {r.latency_ms}ms
                      </span>
                      {r.status === "ok" ? (
                        <span className="text-[10px] font-bold text-emerald-700">OK</span>
                      ) : (
                        <span className="text-[10px] font-bold text-rose-700">
                          {r.status} {r.error_code ? `(${r.error_code})` : ""}
                        </span>
                      )}
                      {r.finish_reason && r.finish_reason !== "STOP" && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-bold">
                          {r.finish_reason}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <div className="font-bold text-ink">{fmtGbp(r.cost_gbp)}</div>
                      <div className="text-[10px] text-ink-muted">{fmtUsd(r.cost_usd)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TAB 3: DEVELOPER ACCESS ALLOWLIST (EMAIL-BASED, ZERO REDEPLOYS)
// ============================================================================
export function OwnerDevAllowlistTab({
  vaultToken,
  onUnauthorized,
}: {
  vaultToken: string;
  onUnauthorized: (notice?: string) => void;
}) {
  const { getToken } = useAuth();

  const [emails, setEmails] = useState<AllowlistRow[]>([]);
  const [clerkSecretConfigured, setClerkSecretConfigured] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [newEmail, setNewEmail] = useState<string>("");
  const [newNote, setNewNote] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [removingEmail, setRemovingEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadAllowlist = useCallback(async () => {
    if (!vaultToken) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const clerkToken = await getToken();
      if (!clerkToken) throw new Error("Authentication unavailable.");

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/dev-allowlist`, {
        headers: {
          Authorization: `Bearer ${clerkToken}`,
          "X-Payments-Token": vaultToken,
        },
      });
      if (res.status === 401) {
        onUnauthorized("Your Owner Vault session expired. Please unlock again.");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not load Developer Allowlist.");
      setEmails(Array.isArray(data?.emails) ? data.emails : []);
      setClerkSecretConfigured(Boolean(data?.clerk_secret_configured));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load Developer Allowlist.");
    } finally {
      setLoading(false);
    }
  }, [vaultToken, getToken, onUnauthorized]);

  useEffect(() => {
    loadAllowlist();
  }, [loadAllowlist]);

  const handleAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newEmail.trim().toLowerCase();
    if (!clean || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const clerkToken = await getToken();
      if (!clerkToken) throw new Error("Authentication unavailable.");

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/dev-allowlist`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${clerkToken}`,
          "X-Payments-Token": vaultToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: clean, note: newNote.trim() }),
      });
      if (res.status === 401) {
        onUnauthorized("Your Owner Vault session expired. Please unlock again.");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not add email.");

      setNewEmail("");
      setNewNote("");
      setSuccessMsg(`${clean} now has automatic Developer Access (AI Translator, AI Tutor & unlocked lessons).`);
      await loadAllowlist();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not add email.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveEmail = async (email: string) => {
    if (removingEmail) return;
    setRemovingEmail(email);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const clerkToken = await getToken();
      if (!clerkToken) throw new Error("Authentication unavailable.");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/dev-allowlist?email=${encodeURIComponent(
          email
        )}`,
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
      if (!res.ok) throw new Error(data?.error || "Could not remove email.");

      setSuccessMsg(`Removed ${email} from Developer Access.`);
      await loadAllowlist();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not remove email.");
    } finally {
      setRemovingEmail(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Verification Security Status */}
      <div
        className={`rounded-2xl p-4 border flex items-start gap-3 text-xs leading-relaxed ${
          clerkSecretConfigured
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-amber-50 border-amber-200 text-amber-900"
        }`}
      >
        {clerkSecretConfigured ? (
          <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
        ) : (
          <AlertCircle size={17} className="text-amber-600 shrink-0 mt-0.5" />
        )}
        <div>
          <strong className="block mb-0.5">
            {clerkSecretConfigured
              ? "Clerk Verified Email Protection Active"
              : "CLERK_SECRET_KEY Not Detected on Backend"}
          </strong>
          <span>
            {clerkSecretConfigured
              ? "Approved emails below automatically unlock AI Translator, AI Tutor, and all lessons upon signing in — and NEVER grant access to this Owner Vault."
              : "Add CLERK_SECRET_KEY to Render Environment Variables so the backend verifies Clerk emails directly."}
          </span>
        </div>
      </div>

      {/* Add New Developer Form */}
      <form
        onSubmit={handleAddEmail}
        className="bg-surface border border-border-subtle rounded-2xl p-5 shadow-2xs space-y-4"
      >
        <div>
          <h3 className="font-serif text-xl text-ink mb-1">Add Approved Developer Email</h3>
          <p className="text-xs text-ink-muted">
            Works immediately with zero redeploys — even if this person hasn&apos;t created a Loplao account yet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="tester@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-strong focus:border-ink text-sm text-ink focus:outline-none"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted mb-1">
              Note (Optional)
            </label>
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="e.g. Tibetan teacher / Beta tester"
              className="w-full px-3.5 py-2.5 rounded-xl bg-paper/70 border border-border-subtle focus:border-ink text-sm text-ink focus:outline-none"
            />
          </div>
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={submitting || !newEmail.trim()}
              className="w-full py-2.5 px-4 rounded-xl bg-ink hover:bg-ink-light text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Approve
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
            {successMsg}
          </div>
        )}
      </form>

      {/* Approved Emails List */}
      <div className="bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 bg-paper border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-ink">
            <Users size={15} className="text-brand-dark" />
            <span>Approved Developer Accounts ({emails.length})</span>
          </div>
          <button
            type="button"
            onClick={loadAllowlist}
            className="text-xs font-bold text-ink-muted hover:text-ink inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw size={12} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 size={24} className="animate-spin text-brand" />
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {emails.map((row) => (
              <div
                key={row.email}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-ink">{row.email}</span>
                    {row.is_owner ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-light text-brand-dark border border-brand/40 text-[10px] font-bold uppercase tracking-wider">
                        <ShieldCheck size={11} /> Owner · Protected
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                        Developer
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-ink-muted mt-0.5">
                    {row.note || "Approved Developer"}
                    {row.added_by && row.added_by !== "system" ? ` · Added by ${row.added_by}` : ""}
                  </div>
                </div>

                {!row.is_owner && (
                  <button
                    type="button"
                    disabled={removingEmail === row.email}
                    onClick={() => handleRemoveEmail(row.email)}
                    className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {removingEmail === row.email ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Trash2 size={12} />
                    )}
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { Header } from "./components/Header";
import { IntakePanel } from "./components/IntakePanel";
import { ModelInfoStrip } from "./components/ModelInfoStrip";
import { RecentHistory } from "./components/RecentHistory";
import { RoutingSlip, type SlipStatus } from "./components/RoutingSlip";
import { ApiError, checkReady, getModelInfo, predict } from "./lib/api";
import { CATEGORIES, DISPLAY_LABELS } from "./lib/categories";
import { MAX_CHARS } from "./lib/constants";
import { useHistory, usePrefersReducedMotion, useTheme } from "./lib/hooks";
import type { ModelInfo, PredictResponse } from "./lib/types";

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const reducedMotion = usePrefersReducedMotion();

  const [text, setText] = useState("");
  const [status, setStatus] = useState<SlipStatus>("idle");
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState<boolean | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [copied, setCopied] = useState(false);

  const [history, pushHistory, clearHistory] = useHistory();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const copyTimer = useRef<number | undefined>(undefined);

  // Probe readiness + load model metadata once on mount.
  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      const ok = await checkReady(ctrl.signal);
      setReady(ok);
      if (ok) {
        try {
          setModelInfo(await getModelInfo(ctrl.signal));
        } catch {
          /* metadata is non-critical */
        }
      }
    })();
    return () => ctrl.abort();
  }, []);

  // Keyboard: "/" focuses the complaint field (unless already typing).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = document.activeElement;
      const typing = el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const analyze = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_CHARS) return;

    setStatus("loading");
    setError(null);
    try {
      const res = await predict(trimmed);
      setResult(res);
      setStatus("success");
      pushHistory({
        label: res.label,
        display_label: res.display_label,
        confidence: res.confidence,
        at: Date.now(),
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.status === 503
            ? "The model service is starting or unavailable. Make sure the inference service is running, then try again."
            : err.message,
        );
      } else {
        setError("RouteMind can't reach the model service. Make sure it's running, then try again.");
      }
      setStatus("error");
      // Re-probe readiness so the header reflects reality.
      setReady(await checkReady());
    }
  }, [text, pushHistory]);

  const clear = useCallback(() => {
    setText("");
    setResult(null);
    setStatus("idle");
    setError(null);
    inputRef.current?.focus();
  }, []);

  const loadExample = useCallback((example: string) => {
    setText(example);
    setStatus("idle");
    setResult(null);
    setError(null);
    inputRef.current?.focus();
  }, []);

  const buildExport = useCallback(() => {
    if (!result) return null;
    return {
      predicted_category: result.display_label,
      internal_label: result.label,
      confidence: Number(result.confidence.toFixed(4)),
      suggested_department: CATEGORIES[result.label].department,
      probabilities: Object.fromEntries(
        Object.entries(result.probabilities).map(([k, v]) => [k, Number(v.toFixed(4))]),
      ),
      model: result.model,
      model_version: result.model_version,
      inference_ms: result.inference_ms,
      generated_at: new Date().toISOString(),
    };
  }, [result]);

  const copyResult = useCallback(async () => {
    const data = buildExport();
    if (!data) return;
    const text =
      `RouteMind — ${data.predicted_category} (${(data.confidence * 100).toFixed(1)}% confidence)\n` +
      `Suggested department: ${data.suggested_department}\n` +
      Object.entries(result!.probabilities)
        .map(([k, v]) => `  ${CATEGORIES[k as keyof typeof CATEGORIES].key}: ${(v * 100).toFixed(2)}%`)
        .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked; ignore */
    }
  }, [buildExport, result]);

  const exportJson = useCallback(() => {
    const data = buildExport();
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `routemind-${data.internal_label}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [buildExport]);

  return (
    <div className="min-h-full">
      <Header theme={theme} onToggleTheme={toggleTheme} ready={ready} />

      <main className="mx-auto max-w-6xl px-5 pb-16 pt-6 sm:px-8 sm:pt-9">
        <Intro />

        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <IntakePanel
            ref={inputRef}
            value={text}
            onChange={setText}
            onAnalyze={analyze}
            onClear={clear}
            onLoadExample={loadExample}
            loading={status === "loading"}
            ready={ready}
          />
          <RoutingSlip
            status={status}
            result={result}
            displayLabels={modelInfo?.display_labels ?? DISPLAY_LABELS}
            errorMessage={error}
            reducedMotion={reducedMotion}
            copied={copied}
            onCopy={copyResult}
            onExport={exportJson}
            onRetry={analyze}
          />
        </div>

        <RecentHistory items={history} onClear={clearHistory} />
        <ModelInfoStrip info={modelInfo} />
      </main>
    </div>
  );
}

function Intro() {
  return (
    <div className="max-w-2xl">
      <div className="rm-eyebrow" style={{ color: "var(--rm-signal-ink)" }}>
        On-device complaint intelligence
      </div>
      <h1
        className="mt-3 text-[2rem] leading-[1.08] tracking-[-0.02em] sm:text-[2.7rem]"
        style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
      >
        Route every complaint to the right category.
      </h1>
      <p className="mt-3 text-[1.02rem] leading-relaxed" style={{ color: "var(--rm-ink-2)" }}>
        RouteMind reads a consumer complaint and dispatches it to one of five departments —
        with a confidence score and the full breakdown across every category. Fast, explainable,
        and processed entirely on this machine.
      </p>
    </div>
  );
}

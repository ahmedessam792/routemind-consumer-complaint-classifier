import { useCallback, useEffect, useRef, useState } from "react";
import { TopBar } from "./components/TopBar";
import { Intake } from "./components/Intake";
import { RoutingRail, type RailStatus } from "./components/RoutingRail";
import { ModelNote } from "./components/ModelNote";
import { RecentTrail } from "./components/RecentTrail";
import { ApiError, checkReady, getModelInfo, predict } from "./lib/api";
import { CATEGORIES, DISPLAY_LABELS } from "./lib/categories";
import { MAX_CHARS } from "./lib/constants";
import { useHistory, usePrefersReducedMotion, useTheme } from "./lib/hooks";
import type { ModelInfo, PredictResponse } from "./lib/types";

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const reducedMotion = usePrefersReducedMotion();

  const [text, setText] = useState("");
  const [status, setStatus] = useState<RailStatus>("idle");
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

  // "/" focuses the complaint field (unless already typing).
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

  const route = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_CHARS) return;

    setStatus("loading");
    setError(null);
    setResult(null);
    // Hold the scanning beat briefly so the routing motion reads on fast CPUs.
    const minBeat = reducedMotion ? 0 : 480;
    const started = performance.now();
    try {
      const res = await predict(trimmed);
      const elapsed = performance.now() - started;
      if (elapsed < minBeat) await new Promise((r) => setTimeout(r, minBeat - elapsed));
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
            ? "The model service is starting or unavailable. Make sure it is running, then try again."
            : err.message,
        );
      } else {
        setError("RouteMind can't reach the model service. Make sure it is running, then try again.");
      }
      setStatus("error");
      setReady(await checkReady());
    }
  }, [text, pushHistory, reducedMotion]);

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
    if (!data || !result) return;
    const out =
      `RouteMind route: ${data.predicted_category} (${(data.confidence * 100).toFixed(1)}% confidence)\n` +
      `Destination: ${data.suggested_department}\n` +
      Object.entries(result.probabilities)
        .map(([k, v]) => `  ${k}: ${(v * 100).toFixed(2)}%`)
        .join("\n");
    try {
      await navigator.clipboard.writeText(out);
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

  const displayLabels = modelInfo?.display_labels ?? DISPLAY_LABELS;

  return (
    <div className="flex min-h-full flex-col">
      <TopBar theme={theme} onToggleTheme={toggleTheme} ready={ready} />

      <main className="flex flex-1 flex-col px-6 pb-6 sm:px-10">
        <div className="grid flex-1 items-stretch gap-10 py-8 lg:grid-cols-[minmax(0,34%)_minmax(0,1fr)] lg:gap-14 lg:py-0">
          <Intake
            ref={inputRef}
            value={text}
            onChange={setText}
            onRoute={route}
            onClear={clear}
            onLoadExample={loadExample}
            loading={status === "loading"}
            ready={ready}
          />
          {/* Full-bleed right region — extends to the viewport edges, not a card. */}
          <div className="flex lg:-mr-10">
            <RoutingRail
              status={status}
              result={result}
              displayLabels={displayLabels}
              errorMessage={error}
              reducedMotion={reducedMotion}
              copied={copied}
              onCopy={copyResult}
              onExport={exportJson}
              onRetry={route}
            />
          </div>
        </div>

        <footer
          className="flex flex-wrap items-center justify-between gap-4 border-t pt-4"
          style={{ borderColor: "var(--rm-hairline)" }}
        >
          <ModelNote info={modelInfo} />
          <RecentTrail items={history} onClear={clearHistory} />
        </footer>
      </main>
    </div>
  );
}

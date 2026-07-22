import { useMemo } from "react";
import { CATEGORIES, CATEGORY_ORDER, accent } from "../lib/categories";
import { useCountUp } from "../lib/hooks";
import type { CategoryKey, PredictResponse } from "../lib/types";
import { RoutingLadder } from "./RoutingLadder";
import { AlertIcon, ArrowIcon, CheckIcon, CopyIcon, DownloadIcon, RouteIcon } from "./icons";

export type SlipStatus = "idle" | "loading" | "error" | "success";

interface RoutingSlipProps {
  status: SlipStatus;
  result: PredictResponse | null;
  displayLabels: Record<CategoryKey, string> | null;
  errorMessage: string | null;
  reducedMotion: boolean;
  copied: boolean;
  onCopy: () => void;
  onExport: () => void;
  onRetry: () => void;
}

export function RoutingSlip(props: RoutingSlipProps) {
  const { status } = props;
  return (
    <section className="rm-panel relative flex min-h-[420px] flex-col p-5 sm:p-6" aria-labelledby="slip-h" aria-live="polite">
      <div className="flex items-center justify-between">
        <h2 id="slip-h" className="rm-eyebrow">
          Routing slip
        </h2>
        {status === "success" && props.result && (
          <span className="rm-eyebrow" style={{ color: "var(--rm-muted)" }}>
            {props.result.model} · v{props.result.model_version}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        {status === "idle" && <EmptyState />}
        {status === "loading" && <LoadingState />}
        {status === "error" && <ErrorState message={props.errorMessage} onRetry={props.onRetry} />}
        {status === "success" && props.result && props.displayLabels && (
          <SuccessState {...props} result={props.result} displayLabels={props.displayLabels} />
        )}
      </div>
    </section>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
      <span
        className="grid h-14 w-14 place-items-center rounded-full border"
        style={{ borderColor: "var(--rm-hairline)", color: "var(--rm-muted)" }}
      >
        <RouteIcon size={24} />
      </span>
      <p className="mt-4 text-[1.05rem]" style={{ fontFamily: "var(--font-display)", color: "var(--rm-ink)" }}>
        Awaiting intake
      </p>
      <p className="mt-1.5 max-w-xs text-[0.875rem]" style={{ color: "var(--rm-muted)" }}>
        Analyze a complaint and its routing destination, confidence, and full category
        breakdown appear here.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-1 flex-col justify-center py-6">
      <div className="flex items-center gap-3">
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--rm-signal)] border-t-transparent" />
        <span className="rm-eyebrow" style={{ color: "var(--rm-ink-2)" }}>
          Scanning narrative · matching route
        </span>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {CATEGORY_ORDER.map((k, i) => (
          <div key={k}>
            <div className="mb-1 h-3 w-28 rounded" style={{ background: "var(--rm-hairline)" }} />
            <div className="relative h-2.5 w-full overflow-hidden rounded-full" style={{ background: "var(--rm-hairline)" }}>
              <div
                className="absolute inset-y-0 w-1/3 rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent, ${accent(k)}, transparent)`,
                  opacity: 0.5,
                  animation: `rm-sweep 1.1s var(--rm-ease) ${i * 0.12}s infinite`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
      <span
        className="grid h-14 w-14 place-items-center rounded-full border"
        style={{ borderColor: "var(--cat-debt_collection)", color: "var(--cat-debt_collection)" }}
      >
        <AlertIcon size={24} />
      </span>
      <p className="mt-4 text-[1.05rem]" style={{ fontFamily: "var(--font-display)", color: "var(--rm-ink)" }}>
        Couldn't route this complaint
      </p>
      <p className="mt-1.5 max-w-sm text-[0.875rem]" style={{ color: "var(--rm-ink-2)" }}>
        {message || "RouteMind can't reach the model service. Make sure the inference service is running, then try again."}
      </p>
      <button className="rm-btn rm-btn-ghost mt-5" onClick={onRetry}>
        <ArrowIcon size={15} /> Try again
      </button>
    </div>
  );
}

function SuccessState({
  result,
  displayLabels,
  reducedMotion,
  copied,
  onCopy,
  onExport,
}: RoutingSlipProps & { result: PredictResponse; displayLabels: Record<CategoryKey, string> }) {
  const top = result.label;
  const meta = CATEGORIES[top];
  const acc = accent(top);

  const ranked = useMemo(
    () =>
      CATEGORY_ORDER.map((k) => ({ key: k, p: result.probabilities[k] })).sort(
        (a, b) => b.p - a.p,
      ),
    [result],
  );
  const runnerUp = ranked[1];
  const deltaPts = (result.confidence - runnerUp.p) * 100;

  const shownConfidence = useCountUp(result.confidence * 100, 750, !reducedMotion);

  return (
    <div className={reducedMotion ? "" : "rm-rise"}>
      {/* Routed-to stamp */}
      <div
        className={`relative overflow-hidden rounded-[12px] border p-4 ${reducedMotion ? "" : "rm-stamp"}`}
        style={{
          borderColor: acc,
          background: "color-mix(in oklab, " + acc + " 8%, var(--rm-surface))",
        }}
      >
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 w-1"
          style={{ background: acc }}
        />
        <div className="rm-eyebrow" style={{ color: acc }}>
          Routed to
        </div>
        <div className="mt-1 flex items-end justify-between gap-3">
          <div
            className="text-[1.7rem] leading-none tracking-[-0.01em]"
            style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--rm-ink)" }}
          >
            {displayLabels[top]}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-[0.85rem]" style={{ color: "var(--rm-ink-2)" }}>
          <ArrowIcon size={14} className="opacity-70" />
          <span>{meta.department}</span>
        </div>
      </div>

      {/* Confidence readout */}
      <div className="mt-4 flex items-stretch gap-4">
        <div className="flex-1">
          <div className="rm-eyebrow">Confidence</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className="tabular-nums"
              style={{ fontFamily: "var(--font-mono)", fontSize: "2.4rem", fontWeight: 500, color: "var(--rm-ink)", lineHeight: 1 }}
            >
              {shownConfidence.toFixed(1)}
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "1.1rem", color: "var(--rm-muted)" }}>%</span>
          </div>
        </div>
        <div className="flex-1 border-l pl-4" style={{ borderColor: "var(--rm-hairline)" }}>
          <div className="rm-eyebrow">Lead over runner-up</div>
          <div className="mt-1 text-[0.9rem]" style={{ color: "var(--rm-ink-2)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--rm-ink)" }}>
              +{deltaPts.toFixed(1)} pts
            </span>{" "}
            over {displayLabels[runnerUp.key]}
          </div>
          <div className="mt-0.5 text-[0.78rem]" style={{ color: "var(--rm-muted)" }}>
            inference {result.inference_ms.toFixed(0)} ms
          </div>
        </div>
      </div>

      {result.warning && (
        <div
          className="mt-3 rounded-[8px] border px-3 py-2 text-[0.8rem]"
          style={{ borderColor: "var(--rm-hairline)", color: "var(--rm-ink-2)", background: "var(--rm-elevated)" }}
        >
          {result.warning}
        </div>
      )}

      {/* Category explanation */}
      <p className="mt-4 text-[0.9rem] leading-relaxed" style={{ color: "var(--rm-ink-2)" }}>
        {meta.blurb}
      </p>

      {/* Ladder */}
      <div className="mt-5 border-t pt-5" style={{ borderColor: "var(--rm-hairline)" }}>
        <RoutingLadder
          probabilities={result.probabilities}
          displayLabels={displayLabels}
          topLabel={top}
          animate={!reducedMotion}
        />
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button className="rm-btn rm-btn-ghost" onClick={onCopy}>
          {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
          {copied ? "Copied" : "Copy result"}
        </button>
        <button className="rm-btn rm-btn-ghost" onClick={onExport}>
          <DownloadIcon size={15} /> Export JSON
        </button>
      </div>
    </div>
  );
}

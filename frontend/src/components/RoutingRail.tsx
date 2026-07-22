import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_ORDER, accent } from "../lib/categories";
import { useCountUp } from "../lib/hooks";
import type { CategoryKey, PredictResponse } from "../lib/types";
import { AlertIcon, ArrowIcon, CheckIcon, CopyIcon, DownloadIcon } from "./icons";

export type RailStatus = "idle" | "loading" | "error" | "success";

interface RoutingRailProps {
  status: RailStatus;
  result: PredictResponse | null;
  displayLabels: Record<CategoryKey, string>;
  errorMessage: string | null;
  reducedMotion: boolean;
  copied: boolean;
  onCopy: () => void;
  onExport: () => void;
  onRetry: () => void;
}

interface Pt {
  x: number;
  y: number;
}

export function RoutingRail({
  status,
  result,
  displayLabels,
  errorMessage,
  reducedMotion,
  copied,
  onCopy,
  onExport,
  onRetry,
}: RoutingRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const originRef = useRef<HTMLSpanElement>(null);
  const junctionRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const terminusRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const winner = result?.label ?? null;
  const winnerIndex = winner ? CATEGORY_ORDER.indexOf(winner) : -1;

  const [node, setNode] = useState<Pt>({ x: 26, y: 24 });
  const [tick, setTick] = useState(0); // forces re-measure on resize

  const center = (el: HTMLElement | null): Pt | null => {
    const rail = railRef.current;
    if (!el || !rail) return null;
    const r = el.getBoundingClientRect();
    const rr = rail.getBoundingClientRect();
    return { x: r.left - rr.left + r.width / 2, y: r.top - rr.top + r.height / 2 };
  };

  // Position the traveling signal node for the current phase.
  useLayoutEffect(() => {
    let target: Pt | null = null;
    if (status === "success" && winnerIndex >= 0) {
      target = center(terminusRefs.current[winnerIndex]);
    } else if (status === "loading") {
      target = center(junctionRefs.current[2]); // scan to the middle of the spine
    } else {
      target = center(originRef.current);
    }
    if (target) setNode(target);
  }, [status, winnerIndex, tick]);

  useEffect(() => {
    const onResize = () => setTick((t) => t + 1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const nodeTransition = reducedMotion
    ? "none"
    : status === "success"
      ? "top 0.36s var(--rm-ease), left 0.42s var(--rm-ease) 0.34s"
      : "top 0.5s var(--rm-ease), left 0.5s var(--rm-ease)";

  const ranked = useMemo(() => {
    if (!result) return [];
    return CATEGORY_ORDER.map((k) => ({ key: k, p: result.probabilities[k] })).sort(
      (a, b) => b.p - a.p,
    );
  }, [result]);
  const runnerUp = ranked[1];
  const deltaPts = result && runnerUp ? (result.confidence - runnerUp.p) * 100 : 0;
  const shownConfidence = useCountUp(
    result ? result.confidence * 100 : 0,
    780,
    !reducedMotion && status === "success",
  );

  const phaseLabel =
    status === "loading"
      ? "Scanning"
      : status === "success"
        ? "Routed"
        : status === "error"
          ? "No route"
          : "Standby";

  return (
    <div
      className="rm-grid-bg relative flex h-full min-h-[440px] w-full flex-col overflow-hidden px-6 py-8 sm:px-10 lg:py-12"
      style={{
        background:
          "linear-gradient(150deg, var(--rm-field) 0%, var(--rm-field-2) 62%, var(--rm-plane) 100%)",
        borderLeft: "1px solid var(--rm-hairline)",
      }}
    >
      {/* ambient tint of the chosen route */}
      {status === "success" && winner && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(80% 120% at 92% 50%, color-mix(in oklab, ${accent(winner)} 22%, transparent) 0%, transparent 60%)`,
            opacity: 0.6,
            animation: reducedMotion ? "none" : "rm-ignite 0.8s var(--rm-ease) both",
          }}
        />
      )}

      {/* field header */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="rm-eyebrow">Routing line</span>
        <span className="flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background:
                status === "success" && winner
                  ? accent(winner)
                  : status === "error"
                    ? "var(--cat-debt_collection)"
                    : "var(--rm-signal)",
            }}
          />
          <span className="rm-eyebrow" style={{ color: "var(--rm-ink-2)" }}>
            {phaseLabel}
          </span>
        </span>
      </div>

      {status === "error" ? (
        <ErrorBody message={errorMessage} onRetry={onRetry} />
      ) : (
        <div ref={railRef} className="relative z-10 mt-2 flex-1">
          {/* spine */}
          <div
            aria-hidden
            className="absolute w-[2px]"
            style={{ left: 26, top: "6%", bottom: "6%", background: "var(--rm-hairline-2)" }}
          />
          {/* origin marker (entry) */}
          <span
            ref={originRef}
            aria-hidden
            className="absolute"
            style={{ left: 26, top: "1%", transform: "translate(-50%, -50%)" }}
          />

          <ul className="grid h-full" style={{ gridTemplateRows: "repeat(5, 1fr)" }} role="list">
            {CATEGORY_ORDER.map((key, i) => {
              const isWinner = winner === key;
              const p = result?.probabilities[key];
              const acc = accent(key);
              const active = status === "success";
              const lineColor = isWinner && active ? acc : "var(--rm-hairline-2)";
              const dim = active && !isWinner;

              return (
                <li key={key} className="relative flex items-center" style={{ paddingLeft: 26 }}>
                  {/* junction on spine */}
                  <span
                    ref={(el) => {
                      junctionRefs.current[i] = el;
                    }}
                    aria-hidden
                    className="absolute h-2 w-2 rounded-full"
                    style={{
                      left: 26,
                      top: "50%",
                      transform: "translate(-50%, -50%)",
                      background: isWinner && active ? acc : "var(--rm-hairline-2)",
                    }}
                  />
                  {/* track */}
                  <div
                    className="ml-3 h-[2px] flex-1 rounded-full"
                    style={{
                      background: lineColor,
                      opacity: dim ? 0.4 : 1,
                      transition: "background 0.4s var(--rm-ease), opacity 0.4s var(--rm-ease)",
                    }}
                  />
                  {/* terminus */}
                  <div
                    className="ml-3 flex items-baseline gap-2.5 whitespace-nowrap"
                    style={{ opacity: dim ? 0.5 : 1, transition: "opacity 0.4s var(--rm-ease)" }}
                  >
                    <span
                      ref={(el) => {
                        terminusRefs.current[i] = el;
                      }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        background: isWinner && active ? acc : "transparent",
                        border: `1.5px solid ${isWinner && active ? acc : "var(--rm-hairline-2)"}`,
                        boxShadow: isWinner && active ? `0 0 0 4px color-mix(in oklab, ${acc} 22%, transparent)` : "none",
                        transition: "all 0.4s var(--rm-ease)",
                      }}
                    />
                    <span
                      className="rm-display text-[1.05rem] sm:text-[1.15rem]"
                      style={{
                        fontWeight: isWinner && active ? 600 : 500,
                        color: isWinner && active ? "var(--rm-ink)" : "var(--rm-ink-2)",
                      }}
                    >
                      {displayLabels[key]}
                    </span>
                    {active && p !== undefined && (
                      <span
                        className="rm-tab text-[0.8rem]"
                        style={{ color: isWinner ? acc : "var(--rm-muted)", fontWeight: 600 }}
                      >
                        {(p * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* traveling signal node — the complaint moving through the router */}
          <span
            aria-hidden
            className="absolute z-20"
            style={{
              left: node.x,
              top: node.y,
              transform: "translate(-50%, -50%)",
              transition: nodeTransition,
            }}
          >
            <span
              className="block h-3 w-3 rounded-full"
              style={{
                background: "var(--rm-signal)",
                boxShadow: "0 0 0 4px var(--rm-signal-soft), 0 0 12px 2px var(--rm-signal-soft)",
                animation:
                  status === "loading" && !reducedMotion
                    ? "rm-pulse 1.1s var(--rm-ease) infinite"
                    : "none",
              }}
            />
          </span>
        </div>
      )}

      {/* readout / actions */}
      <div className="relative z-10 mt-4 min-h-[3.5rem]">
        {status === "success" && result && winner ? (
          <div className={reducedMotion ? "" : "rm-rise"}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="rm-eyebrow">Routed to</span>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="rm-display text-[1.5rem]" style={{ fontWeight: 600 }}>
                    {CATEGORIES[winner].department}
                  </span>
                </div>
                {runnerUp && (
                  <p className="mt-1 text-[0.82rem]" style={{ color: "var(--rm-muted)" }}>
                    +{deltaPts.toFixed(1)} pts over {displayLabels[runnerUp.key]} · {result.inference_ms.toFixed(0)} ms
                  </p>
                )}
              </div>
              <div className="text-right">
                <span className="rm-eyebrow">Confidence</span>
                <div className="rm-display leading-none" style={{ fontWeight: 600 }}>
                  <span className="rm-tab text-[2.6rem]" style={{ color: accent(winner) }}>
                    {shownConfidence.toFixed(1)}
                  </span>
                  <span className="text-[1.1rem]" style={{ color: "var(--rm-muted)" }}>%</span>
                </div>
              </div>
            </div>
            {result.warning && (
              <p className="mt-2 text-[0.8rem]" style={{ color: "var(--rm-ink-2)" }}>
                {result.warning}
              </p>
            )}
            <div className="mt-3 flex items-center gap-5">
              <button className="rm-ghost" onClick={onCopy}>
                {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button className="rm-ghost" onClick={onExport}>
                <DownloadIcon size={14} /> Export JSON
              </button>
            </div>
          </div>
        ) : status === "loading" ? (
          <p className="text-[0.9rem]" style={{ color: "var(--rm-ink-2)" }}>
            Matching the complaint to its destination…
          </p>
        ) : status === "idle" ? (
          <p className="text-[0.9rem]" style={{ color: "var(--rm-muted)" }}>
            Enter a complaint and it routes to one of five destinations.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function ErrorBody({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div className="relative z-10 flex flex-1 flex-col items-start justify-center">
      <span style={{ color: "var(--cat-debt_collection)" }}>
        <AlertIcon size={26} />
      </span>
      <p className="rm-display mt-3 text-[1.4rem]" style={{ fontWeight: 600 }}>
        The router is unreachable
      </p>
      <p className="mt-1.5 max-w-sm text-[0.9rem]" style={{ color: "var(--rm-ink-2)" }}>
        {message || "Make sure the inference service is running, then send the complaint again."}
      </p>
      <button className="rm-route mt-5" onClick={onRetry}>
        Try again
        <ArrowIcon size={16} />
      </button>
    </div>
  );
}

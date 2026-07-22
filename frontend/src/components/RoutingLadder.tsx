import { useState } from "react";
import { CATEGORY_ORDER, accent } from "../lib/categories";
import type { CategoryKey } from "../lib/types";

interface RoutingLadderProps {
  probabilities: Record<CategoryKey, number>;
  displayLabels: Record<CategoryKey, string>;
  topLabel: CategoryKey;
  animate: boolean;
}

/**
 * Five fixed lanes (category id order) — horizontal bars encoding probability.
 * Each lane carries a direct text label + percentage (identity is never color-alone).
 * The routed lane gets a 1.5px accent ring + bolder label.
 */
export function RoutingLadder({
  probabilities,
  displayLabels,
  topLabel,
  animate,
}: RoutingLadderProps) {
  const [hover, setHover] = useState<CategoryKey | null>(null);
  const max = Math.max(...CATEGORY_ORDER.map((k) => probabilities[k]));

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <span className="rm-eyebrow">Routing ladder</span>
        <span className="rm-eyebrow" style={{ color: "var(--rm-muted)" }}>
          probability
        </span>
      </div>

      <ul className="flex flex-col gap-2.5" role="list">
        {CATEGORY_ORDER.map((key, i) => {
          const p = probabilities[key];
          const pct = p * 100;
          const isTop = key === topLabel;
          const isHover = hover === key;
          // Scale bars to the max so the winner reads full; keep a visible min.
          const width = Math.max(2, (p / (max || 1)) * 100);

          return (
            <li
              key={key}
              className="group relative"
              onMouseEnter={() => setHover(key)}
              onMouseLeave={() => setHover(null)}
            >
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span
                  className="truncate text-[0.875rem]"
                  style={{
                    color: isTop ? "var(--rm-ink)" : "var(--rm-ink-2)",
                    fontWeight: isTop ? 600 : 400,
                  }}
                >
                  {displayLabels[key]}
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.8rem",
                    color: isTop ? "var(--rm-ink)" : "var(--rm-muted)",
                    fontWeight: isTop ? 600 : 400,
                  }}
                >
                  {pct.toFixed(1)}%
                </span>
              </div>

              <div
                className="h-2.5 w-full overflow-hidden rounded-full"
                style={{ background: "var(--rm-hairline)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${width}%`,
                    background: accent(key),
                    opacity: isTop || isHover ? 1 : 0.72,
                    boxShadow: isTop ? `0 0 0 1.5px ${accent(key)}` : "none",
                    transition: animate
                      ? `width 0.7s var(--rm-ease) ${i * 0.06 + 0.15}s, opacity 0.2s`
                      : "opacity 0.2s",
                  }}
                />
              </div>

              {isHover && (
                <div
                  className="pointer-events-none absolute -top-1 right-0 z-10 -translate-y-full rounded-[8px] border px-2.5 py-1.5 text-[0.75rem] shadow-lg"
                  style={{
                    background: "var(--rm-elevated)",
                    borderColor: "var(--rm-hairline)",
                    color: "var(--rm-ink)",
                    fontFamily: "var(--font-mono)",
                  }}
                  role="status"
                >
                  {displayLabels[key]}: {pct.toFixed(2)}%
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { CATEGORIES } from "../lib/categories";
import type { HistoryItem } from "../lib/types";

interface RecentTrailProps {
  items: HistoryItem[];
  onClear: () => void;
}

/** Minimal recent-routes trail — small category dots, metadata only (never text). */
export function RecentTrail({ items, onClear }: RecentTrailProps) {
  if (items.length === 0) return null;

  return (
    <div className="flex items-center gap-3">
      <span className="rm-eyebrow">Recent</span>
      <div className="flex items-center gap-2">
        {items.map((it, i) => (
          <span
            key={`${it.at}-${i}`}
            className="h-2 w-2 rounded-full"
            style={{ background: `var(${CATEGORIES[it.label].accentVar})` }}
            title={`${it.display_label} · ${(it.confidence * 100).toFixed(0)}% · ${new Date(it.at).toLocaleTimeString()}`}
          />
        ))}
      </div>
      <button
        className="rm-ghost !text-[0.72rem] tracking-[0.12em] uppercase"
        style={{ color: "var(--rm-muted)" }}
        onClick={onClear}
      >
        Clear
      </button>
    </div>
  );
}

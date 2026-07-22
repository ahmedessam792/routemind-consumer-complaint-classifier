import { CATEGORIES } from "../lib/categories";
import type { HistoryItem } from "../lib/types";
import { TrashIcon } from "./icons";

interface RecentHistoryProps {
  items: HistoryItem[];
  onClear: () => void;
}

/** Recent routes — metadata only (category + confidence + time). No complaint text. */
export function RecentHistory({ items, onClear }: RecentHistoryProps) {
  if (items.length === 0) return null;

  return (
    <section className="mt-5" aria-labelledby="recent-h">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 id="recent-h" className="rm-eyebrow">
          Recent routes
        </h2>
        <button
          className="rm-eyebrow inline-flex items-center gap-1.5 transition-colors hover:text-[var(--rm-ink)]"
          onClick={onClear}
          style={{ color: "var(--rm-muted)" }}
        >
          <TrashIcon size={12} /> Clear
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((it, i) => (
          <span
            key={`${it.at}-${i}`}
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5"
            style={{ borderColor: "var(--rm-hairline)", background: "var(--rm-surface)" }}
            title={new Date(it.at).toLocaleString()}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: `var(${CATEGORIES[it.label].accentVar})` }}
            />
            <span className="text-[0.8rem]" style={{ color: "var(--rm-ink-2)" }}>
              {it.display_label}
            </span>
            <span
              className="tabular-nums text-[0.75rem]"
              style={{ fontFamily: "var(--font-mono)", color: "var(--rm-muted)" }}
            >
              {(it.confidence * 100).toFixed(0)}%
            </span>
          </span>
        ))}
      </div>
      <p className="mt-2 text-[0.72rem]" style={{ color: "var(--rm-muted)" }}>
        Stored on this device — category and confidence only, never the complaint text.
      </p>
    </section>
  );
}

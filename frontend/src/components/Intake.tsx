import { forwardRef } from "react";
import { EXAMPLES } from "../lib/examples";
import { CATEGORIES } from "../lib/categories";
import { MAX_CHARS, MODEL_MAX_TOKENS, estimateTokens } from "../lib/constants";
import { ArrowIcon } from "./icons";

interface IntakeProps {
  value: string;
  onChange: (v: string) => void;
  onRoute: () => void;
  onClear: () => void;
  onLoadExample: (text: string) => void;
  loading: boolean;
  ready: boolean | null;
}

export const Intake = forwardRef<HTMLTextAreaElement, IntakeProps>(function Intake(
  { value, onChange, onRoute, onClear, onLoadExample, loading, ready },
  ref,
) {
  const trimmed = value.trim();
  const len = trimmed.length;
  const empty = len === 0;
  const over = len > MAX_CHARS;
  const tokens = estimateTokens(value);
  const canRoute = !loading && !empty && !over && ready !== false;

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (canRoute) onRoute();
    }
  }

  return (
    <div className="flex h-full flex-col justify-center">
      <p className="rm-eyebrow" style={{ color: "var(--rm-signal-2)" }}>
        On-device complaint routing
      </p>

      <h1
        className="rm-display mt-4 text-[2.5rem] sm:text-[3.15rem]"
        style={{ fontWeight: 600, lineHeight: 0.98 }}
      >
        Route every complaint to the right category
      </h1>

      <div className="mt-8">
        <label htmlFor="complaint" className="sr-only">
          Complaint narrative
        </label>
        <textarea
          id="complaint"
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={loading}
          spellCheck
          rows={5}
          placeholder="Paste what the customer said…"
          className="w-full resize-none bg-transparent pb-3 text-[1.15rem] leading-relaxed outline-none placeholder:text-[var(--rm-muted)] [scrollbar-width:thin]"
          style={{
            color: "var(--rm-ink)",
            borderBottom: `1.5px solid ${over ? "var(--cat-debt_collection)" : "var(--rm-hairline-2)"}`,
          }}
        />
        <div className="mt-2 flex items-center justify-between">
          <span
            className="rm-tab text-[0.72rem]"
            style={{ color: over ? "var(--cat-debt_collection)" : "var(--rm-muted)" }}
          >
            {len.toLocaleString()} chars · ~{tokens}/{MODEL_MAX_TOKENS} tokens
          </span>
          {!empty && (
            <button className="rm-ghost" onClick={onClear} disabled={loading}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-7 flex items-center gap-6">
        <button className="rm-route" onClick={onRoute} disabled={!canRoute}>
          {loading ? "Routing" : "Route complaint"}
          <ArrowIcon size={18} />
        </button>
        <kbd
          className="rm-tab hidden text-[0.7rem] sm:inline"
          style={{ color: "var(--rm-muted)" }}
        >
          ⌘⏎
        </kbd>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="rm-eyebrow">Try</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex.key}
            className="rm-example"
            onClick={() => onLoadExample(ex.text)}
            disabled={loading}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: `var(${CATEGORIES[ex.key].accentVar})` }}
            />
            {ex.short}
          </button>
        ))}
      </div>
    </div>
  );
});

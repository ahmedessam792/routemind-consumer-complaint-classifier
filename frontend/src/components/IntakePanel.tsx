import { forwardRef } from "react";
import { EXAMPLES } from "../lib/examples";
import { CATEGORIES } from "../lib/categories";
import { MAX_CHARS, MIN_CHARS_WARNING, MODEL_MAX_TOKENS, estimateTokens } from "../lib/constants";
import { ArrowIcon, SparkIcon, TrashIcon } from "./icons";

interface IntakePanelProps {
  value: string;
  onChange: (v: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onLoadExample: (text: string) => void;
  loading: boolean;
  ready: boolean | null;
}

export const IntakePanel = forwardRef<HTMLTextAreaElement, IntakePanelProps>(
  function IntakePanel(
    { value, onChange, onAnalyze, onClear, onLoadExample, loading, ready },
    ref,
  ) {
    const trimmed = value.trim();
    const len = trimmed.length;
    const over = trimmed.length > MAX_CHARS;
    const near = trimmed.length > MAX_CHARS * 0.9 && !over;
    const tooShort = len > 0 && len < MIN_CHARS_WARNING;
    const empty = len === 0;
    const tokens = estimateTokens(value);

    const countColor = over
      ? "var(--cat-debt_collection)"
      : near
        ? "var(--cat-credit_card)"
        : "var(--rm-muted)";

    const canAnalyze = !loading && !empty && !over && ready !== false;

    function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (canAnalyze) onAnalyze();
      }
    }

    return (
      <section className="rm-panel flex flex-col p-5 sm:p-6" aria-labelledby="intake-h">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="intake-h" className="rm-eyebrow">
            Intake
          </h2>
          <span className="rm-eyebrow" style={{ color: countColor }}>
            {len.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            <span style={{ color: "var(--rm-muted)" }}>
              {" · ~"}
              {tokens}
              {" / "}
              {MODEL_MAX_TOKENS} tok
            </span>
          </span>
        </div>

        <p className="mt-2 max-w-prose text-[0.95rem] leading-relaxed" style={{ color: "var(--rm-ink-2)" }}>
          Paste a consumer complaint written in plain English. RouteMind reads it on this
          machine and routes it to one of five departments.
        </p>

        <div className="relative mt-4">
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={loading}
            spellCheck
            aria-label="Complaint narrative"
            aria-describedby="intake-help"
            placeholder="e.g. There is an account on my credit report that isn't mine, and the bureau hasn't removed it after my dispute…"
            className="min-h-[210px] w-full resize-y rounded-[12px] border bg-transparent p-4 text-[0.975rem] leading-relaxed outline-none transition-colors placeholder:text-[var(--rm-muted)] sm:min-h-[260px]"
            style={{
              borderColor: over ? "var(--cat-debt_collection)" : "var(--rm-hairline)",
              color: "var(--rm-ink)",
            }}
          />
        </div>

        <div id="intake-help" className="mt-2 min-h-[1.25rem] text-[0.82rem]" aria-live="polite">
          {over ? (
            <span style={{ color: "var(--cat-debt_collection)" }}>
              Complaint is over the {MAX_CHARS.toLocaleString()}-character limit. Trim it to analyze.
            </span>
          ) : tooShort ? (
            <span style={{ color: "var(--rm-ink-2)" }}>
              Short complaints work, but a sentence or two routes more reliably.
            </span>
          ) : (
            <span style={{ color: "var(--rm-muted)" }}>
              Tip: describe what happened and which product it involves. Nothing is uploaded or stored.
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button className="rm-btn rm-btn-primary" onClick={onAnalyze} disabled={!canAnalyze}>
            {loading ? (
              <>
                <Spinner /> Routing…
              </>
            ) : (
              <>
                <ArrowIcon size={16} /> Analyze
              </>
            )}
          </button>
          <button
            className="rm-btn rm-btn-ghost"
            onClick={onClear}
            disabled={loading || empty}
          >
            <TrashIcon size={15} /> Clear
          </button>
          <kbd
            className="ml-auto hidden select-none rounded-[6px] border px-2 py-1 text-[0.7rem] sm:inline-block"
            style={{
              fontFamily: "var(--font-mono)",
              color: "var(--rm-muted)",
              borderColor: "var(--rm-hairline)",
            }}
          >
            ⌘/Ctrl + ⏎
          </kbd>
        </div>

        <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--rm-hairline)" }}>
          <div className="mb-2.5 flex items-center gap-2">
            <SparkIcon size={13} className="text-[var(--rm-muted)]" />
            <span className="rm-eyebrow">Try an example</span>
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.key}
                className="rm-chip"
                onClick={() => onLoadExample(ex.text)}
                disabled={loading}
                title={`Load a ${CATEGORIES[ex.key].department} example`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: `var(${CATEGORIES[ex.key].accentVar})` }}
                />
                {ex.short}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  },
);

function Spinner() {
  return (
    <span
      className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
  );
}

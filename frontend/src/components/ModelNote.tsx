import { useState } from "react";
import type { ModelInfo } from "../lib/types";

interface ModelNoteProps {
  info: ModelInfo | null;
}

/** Quiet, de-emphasized model presence — a single line with an optional metrics popover. */
export function ModelNote({ info }: ModelNoteProps) {
  const [open, setOpen] = useState(false);
  const m = info?.metrics;

  return (
    <div className="relative flex items-center gap-3 text-[0.78rem]" style={{ color: "var(--rm-muted)" }}>
      <span>Routing with tuned MiniLM, on your device</span>
      {m && (
        <button
          className="rm-ghost !text-[0.72rem] tracking-[0.12em] uppercase"
          style={{ color: "var(--rm-muted)" }}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          {open ? "Hide" : "Metrics"}
        </button>
      )}

      {open && m && (
        <div
          className="rm-rise absolute bottom-full left-0 z-30 mb-3 flex gap-6 rounded-[8px] px-5 py-4"
          style={{
            background: "var(--rm-raise)",
            border: "1px solid var(--rm-hairline)",
            boxShadow: "0 18px 44px -20px rgba(0,0,0,0.4)",
          }}
        >
          {[
            { l: "Accuracy", v: `${(m.test_accuracy * 100).toFixed(1)}%` },
            { l: "Macro F1", v: `${(m.macro_f1 * 100).toFixed(1)}%` },
            { l: "Latency", v: `${m.avg_latency_ms.toFixed(0)} ms` },
          ].map((s) => (
            <div key={s.l}>
              <div className="rm-eyebrow">{s.l}</div>
              <div className="rm-tab mt-1 text-[1.15rem]" style={{ color: "var(--rm-ink)" }}>
                {s.v}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

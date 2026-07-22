import { useState } from "react";
import type { ModelInfo } from "../lib/types";
import { ChevronIcon, SparkIcon } from "./icons";

interface ModelInfoStripProps {
  info: ModelInfo | null;
}

export function ModelInfoStrip({ info }: ModelInfoStripProps) {
  const [open, setOpen] = useState(false);
  if (!info) return null;

  const m = info.metrics;
  const stats = [
    { label: "Accuracy", value: `${(m.test_accuracy * 100).toFixed(1)}%` },
    { label: "Macro F1", value: `${(m.macro_f1 * 100).toFixed(1)}%` },
    { label: "Weighted F1", value: `${(m.weighted_f1 * 100).toFixed(1)}%` },
    { label: "Params", value: `${(m.parameters / 1e6).toFixed(1)}M` },
    { label: "Size", value: `${m.folder_size_mb.toFixed(0)} MB` },
    { label: "Avg latency", value: `${m.avg_latency_ms.toFixed(0)} ms` },
  ];

  return (
    <section className="rm-panel mt-5 p-5 sm:p-6" aria-labelledby="model-h">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="grid h-7 w-7 place-items-center rounded-[8px] border"
            style={{ borderColor: "var(--rm-hairline)", color: "var(--rm-signal)" }}
          >
            <SparkIcon size={15} />
          </span>
          <div>
            <h2 id="model-h" className="text-[0.95rem] font-semibold" style={{ color: "var(--rm-ink)" }}>
              {info.display_name}
            </h2>
            <div className="rm-eyebrow mt-0.5">{info.base_checkpoint}</div>
          </div>
        </div>
        <button
          className="rm-btn rm-btn-ghost !py-2 !text-[0.85rem]"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          Why MiniLM?
          <ChevronIcon size={15} className={open ? "rotate-180 transition-transform" : "transition-transform"} />
        </button>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="rm-eyebrow">{s.label}</dt>
            <dd
              className="mt-1 tabular-nums"
              style={{ fontFamily: "var(--font-mono)", fontSize: "1.05rem", color: "var(--rm-ink)" }}
            >
              {s.value}
            </dd>
          </div>
        ))}
      </dl>

      {open && (
        <div className="mt-5 border-t pt-4 rm-rise" style={{ borderColor: "var(--rm-hairline)" }}>
          <p className="max-w-3xl text-[0.9rem] leading-relaxed" style={{ color: "var(--rm-ink-2)" }}>
            {info.selection_rationale}
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-[0.85rem]">
              <thead>
                <tr style={{ color: "var(--rm-muted)" }} className="text-left">
                  <th className="rm-eyebrow py-2 pr-4 font-normal">Model</th>
                  <th className="rm-eyebrow py-2 pr-4 text-right font-normal">Accuracy</th>
                  <th className="rm-eyebrow py-2 pr-4 text-right font-normal">Macro F1</th>
                  <th className="rm-eyebrow py-2 text-right font-normal">Params</th>
                </tr>
              </thead>
              <tbody style={{ fontFamily: "var(--font-mono)" }}>
                {info.comparison.map((row) => {
                  const isDeployed = row.model === "MiniLM Tuned";
                  return (
                    <tr
                      key={row.model}
                      className="border-t"
                      style={{
                        borderColor: "var(--rm-hairline)",
                        color: isDeployed ? "var(--rm-ink)" : "var(--rm-ink-2)",
                      }}
                    >
                      <td className="py-2 pr-4" style={{ fontWeight: isDeployed ? 600 : 400 }}>
                        {isDeployed && (
                          <span
                            className="mr-2 inline-block rounded-full px-1.5 py-0.5 text-[0.62rem] align-middle"
                            style={{ background: "var(--rm-signal-weak)", color: "var(--rm-signal-ink)", letterSpacing: "0.08em" }}
                          >
                            DEPLOYED
                          </span>
                        )}
                        {row.model}
                      </td>
                      <td className="py-2 pr-4 text-right tabular-nums">{(row.accuracy * 100).toFixed(2)}%</td>
                      <td className="py-2 pr-4 text-right tabular-nums">{(row.macro_f1 * 100).toFixed(2)}%</td>
                      <td className="py-2 text-right tabular-nums">{(row.parameters / 1e6).toFixed(1)}M</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[0.78rem]" style={{ color: "var(--rm-muted)" }}>
            Figures from the model deployment handoff (held-out test set + CPU benchmark). ModernBERT
            scores highest but is ~4.5× larger and ~3.8× slower per request.
          </p>
        </div>
      )}
    </section>
  );
}

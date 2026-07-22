import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { RoutingRail } from "../components/RoutingRail";
import { DISPLAY_LABELS } from "../lib/categories";
import type { CategoryKey, PredictResponse } from "../lib/types";
import App from "../App";

const RESULT: PredictResponse = {
  label: "credit_reporting",
  display_label: "Credit Reporting",
  confidence: 0.9,
  probabilities: {
    credit_card: 0.02,
    credit_reporting: 0.9,
    debt_collection: 0.05,
    mortgages_and_loans: 0.02,
    retail_banking: 0.01,
  } as Record<CategoryKey, number>,
  model: "minilm-tuned",
  model_version: "1.0",
  inference_ms: 41,
};

describe("RoutingRail", () => {
  it("renders all five destinations with percentages on success", () => {
    render(
      <RoutingRail
        status="success"
        result={RESULT}
        displayLabels={DISPLAY_LABELS}
        errorMessage={null}
        reducedMotion
        copied={false}
        onCopy={() => {}}
        onExport={() => {}}
        onRetry={() => {}}
      />,
    );
    for (const label of Object.values(DISPLAY_LABELS)) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByText("90.0%")).toBeInTheDocument();
    expect(screen.getByText("5.0%")).toBeInTheDocument();
    expect(screen.getByText(/routed to/i)).toBeInTheDocument();
  });
});

describe("App", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/ready")) {
          return new Response(JSON.stringify({ ready: true, detail: "ok" }), { status: 200 });
        }
        if (url.includes("/model")) {
          return new Response(
            JSON.stringify({
              name: "minilm-tuned",
              display_name: "MiniLM Tuned",
              version: "1.0",
              base_checkpoint: "microsoft/MiniLM-L12-H384-uncased",
              max_length: 256,
              classes: Object.keys(DISPLAY_LABELS),
              display_labels: DISPLAY_LABELS,
              metrics: {
                parameters: 33361925,
                folder_size_mb: 127.97,
                test_accuracy: 0.85366,
                macro_f1: 0.84496,
                weighted_f1: 0.854501,
                macro_precision: 0.831708,
                macro_recall: 0.860901,
                avg_latency_ms: 40.3,
                p95_latency_ms: 65.23,
                load_time_s: 0.73,
                batch_throughput_per_s: 12.07,
                max_length: 256,
              },
              per_class_metrics: {},
              comparison: [],
              selection_rationale: "test",
            }),
            { status: 200 },
          );
        }
        return new Response("{}", { status: 200 });
      }),
    );
  });

  it("renders the hero headline without a trailing period", () => {
    render(<App />);
    const heading = screen.getByRole("heading", { name: /route every complaint to the right category/i });
    expect(heading).toBeInTheDocument();
    expect(heading.textContent?.trim().endsWith(".")).toBe(false);
    expect(screen.getByRole("button", { name: /route complaint/i })).toBeInTheDocument();
  });
});

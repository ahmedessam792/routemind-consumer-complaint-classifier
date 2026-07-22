import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { RoutingLadder } from "../components/RoutingLadder";
import { DISPLAY_LABELS } from "../lib/categories";
import type { CategoryKey } from "../lib/types";
import App from "../App";

const PROBS: Record<CategoryKey, number> = {
  credit_card: 0.02,
  credit_reporting: 0.9,
  debt_collection: 0.05,
  mortgages_and_loans: 0.02,
  retail_banking: 0.01,
};

describe("RoutingLadder", () => {
  it("renders all five categories with labels and percentages", () => {
    render(
      <RoutingLadder
        probabilities={PROBS}
        displayLabels={DISPLAY_LABELS}
        topLabel="credit_reporting"
        animate={false}
      />,
    );
    for (const label of Object.values(DISPLAY_LABELS)) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByText("90.0%")).toBeInTheDocument();
    expect(screen.getByText("5.0%")).toBeInTheDocument();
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

  it("renders the hero and primary action", async () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /route every complaint/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /analyze/i })).toBeInTheDocument();
    expect(await screen.findByText(/awaiting intake/i)).toBeInTheDocument();
  });
});

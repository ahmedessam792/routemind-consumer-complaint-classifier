export type CategoryKey =
  | "credit_card"
  | "credit_reporting"
  | "debt_collection"
  | "mortgages_and_loans"
  | "retail_banking";

export interface PredictResponse {
  label: CategoryKey;
  display_label: string;
  confidence: number;
  probabilities: Record<CategoryKey, number>;
  model: string;
  model_version: string;
  inference_ms: number;
  warning?: string | null;
}

export interface ModelInfo {
  name: string;
  display_name: string;
  version: string;
  base_checkpoint: string;
  max_length: number;
  classes: CategoryKey[];
  display_labels: Record<CategoryKey, string>;
  metrics: {
    parameters: number;
    folder_size_mb: number;
    test_accuracy: number;
    macro_f1: number;
    weighted_f1: number;
    macro_precision: number;
    macro_recall: number;
    avg_latency_ms: number;
    p95_latency_ms: number;
    load_time_s: number;
    batch_throughput_per_s: number;
    max_length: number;
  };
  per_class_metrics: Record<
    CategoryKey,
    { precision: number; recall: number; f1: number; support: number }
  >;
  comparison: Array<{
    model: string;
    accuracy: number;
    macro_f1: number;
    weighted_f1: number;
    parameters: number;
  }>;
  selection_rationale: string;
}

export interface HistoryItem {
  /** Metadata only — never the complaint narrative. */
  label: CategoryKey;
  display_label: string;
  confidence: number;
  at: number;
}

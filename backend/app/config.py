"""Runtime configuration and constants for the RouteMind inference backend.

No secrets, no environment-specific paths are exposed to clients. Values here are
either derived from the saved model at load time (labels) or taken verbatim from
the deployment handoff (metrics).
"""
from __future__ import annotations

from pathlib import Path

# --- Paths (server-side only; never returned in API responses) ---------------
BACKEND_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BACKEND_DIR / "model" / "minilm_best"
FRONTEND_DIST = BACKEND_DIR.parent / "frontend" / "dist"

# --- Model identity ----------------------------------------------------------
MODEL_NAME = "minilm-tuned"
MODEL_DISPLAY_NAME = "MiniLM Tuned"
MODEL_VERSION = "1.0"
BASE_CHECKPOINT = "microsoft/MiniLM-L12-H384-uncased"

# --- Inference ---------------------------------------------------------------
MAX_LENGTH = 256  # subword tokens, per handoff §5

# --- Input validation --------------------------------------------------------
# Short complaints are accepted with a warning (handoff §9), not hard-rejected.
MIN_CHARS_WARNING = 10
MAX_CHARS = 16_000

# --- CORS: local development origins only ------------------------------------
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# --- User-facing display labels (recommended labels from handoff §3) ----------
DISPLAY_LABELS: dict[str, str] = {
    "credit_card": "Credit Card",
    "credit_reporting": "Credit Reporting",
    "debt_collection": "Debt Collection",
    "mortgages_and_loans": "Mortgages and Loans",
    "retail_banking": "Retail Banking",
}

# --- Real model metrics for the /model endpoint (handoff §2, §10, §11) --------
# These are reported test/benchmark figures — never fabricated or recomputed here.
MODEL_METRICS = {
    "parameters": 33_361_925,
    "folder_size_mb": 127.97,
    "test_accuracy": 0.853660,
    "macro_f1": 0.844960,
    "weighted_f1": 0.854501,
    "macro_precision": 0.831708,
    "macro_recall": 0.860901,
    "avg_latency_ms": 40.30,
    "p95_latency_ms": 65.23,
    "load_time_s": 0.73,
    "batch_throughput_per_s": 12.07,
    "max_length": MAX_LENGTH,
}

# Per-class test results (handoff §2)
PER_CLASS_METRICS = {
    "credit_card": {"precision": 0.8127, "recall": 0.8176, "f1": 0.8152, "support": 1497},
    "credit_reporting": {"precision": 0.9248, "recall": 0.8449, "f1": 0.8831, "support": 5617},
    "debt_collection": {"precision": 0.7638, "recall": 0.8190, "f1": 0.7904, "support": 2100},
    "mortgages_and_loans": {"precision": 0.8077, "recall": 0.8920, "f1": 0.8478, "support": 1870},
    "retail_banking": {"precision": 0.8495, "recall": 0.9309, "f1": 0.8883, "support": 1346},
}

# Model comparison (handoff §11) — why tuned MiniLM was selected for deployment.
MODEL_COMPARISON = [
    {"model": "ModernBERT", "accuracy": 0.861706, "macro_f1": 0.850280, "weighted_f1": 0.862394, "parameters": 149_608_709},
    {"model": "MiniLM Tuned", "accuracy": 0.853660, "macro_f1": 0.844960, "weighted_f1": 0.854501, "parameters": 33_361_925},
    {"model": "MiniLM Original", "accuracy": 0.852454, "macro_f1": 0.843632, "weighted_f1": 0.853799, "parameters": 33_361_925},
    {"model": "GRU", "accuracy": 0.826307, "macro_f1": 0.819627, "weighted_f1": 0.828681, "parameters": 3_881_733},
    {"model": "LSTM", "accuracy": 0.828882, "macro_f1": 0.815753, "weighted_f1": 0.830624, "parameters": 3_893_893},
    {"model": "SimpleRNN", "accuracy": 0.722767, "macro_f1": 0.703386, "weighted_f1": 0.728914, "parameters": 3_856_837},
]

SELECTION_RATIONALE = (
    "Tuned MiniLM was selected for deployment over ModernBERT because the accuracy "
    "difference is only ~0.8 percentage points, while MiniLM is ~4.5x smaller on disk, "
    "~3.8x faster for a single request, and much lighter on incremental RAM — a far "
    "better balance of quality, size, CPU speed, and memory for local inference."
)

"""Model service: loads the tuned MiniLM tokenizer + model once and runs inference.

Design rules (handoff §7, §14):
- Load tokenizer and model exactly once; never per request.
- Use the saved MiniLM fast tokenizer as-is (no Keras tokenizer, no manual NLP
  preprocessing: no punctuation removal, no stopwords, no stemming/lemmatization).
- Strip surrounding whitespace only.
- truncation=True, max_length=256, torch.inference_mode(), softmax over logits.
- The class mapping comes from model.config.id2label — never alphabetical sorting.
"""
from __future__ import annotations

import logging
import time
from typing import Optional

from .config import DISPLAY_LABELS, MAX_LENGTH, MODEL_PATH

logger = logging.getLogger("routemind.model")


class ModelService:
    """Singleton-style holder for the tokenizer, model, and label mapping."""

    def __init__(self) -> None:
        self._tokenizer = None
        self._model = None
        self._id2label: dict[int, str] = {}
        self._labels_in_order: list[str] = []
        self._ready = False
        self._load_error: Optional[str] = None

    # --- lifecycle -----------------------------------------------------------
    def load(self) -> None:
        """Load the tokenizer and model into memory. Called once at startup."""
        # Imported lazily so the module can be imported without torch present
        # (keeps unit tests that don't need the model lightweight to collect).
        import torch  # noqa: F401
        from transformers import (
            AutoModelForSequenceClassification,
            AutoTokenizer,
        )
        from transformers.utils import logging as hf_logging

        # Keep startup logs clean: no weight-loading progress bar, errors only.
        hf_logging.set_verbosity_error()
        hf_logging.disable_progress_bar()

        if not MODEL_PATH.exists():
            self._load_error = "Model directory not found."
            logger.error("Model directory missing at expected location.")
            raise FileNotFoundError(self._load_error)

        try:
            t0 = time.perf_counter()
            self._tokenizer = AutoTokenizer.from_pretrained(str(MODEL_PATH))
            self._model = AutoModelForSequenceClassification.from_pretrained(str(MODEL_PATH))
            self._model.eval()

            # Normalize id2label keys to int (they can be str after load) and build
            # a canonical id-ordered label list. This is the single source of truth.
            raw = self._model.config.id2label
            self._id2label = {int(k): str(v) for k, v in raw.items()}
            self._labels_in_order = [self._id2label[i] for i in sorted(self._id2label)]

            load_s = time.perf_counter() - t0
            self._ready = True
            self._load_error = None
            logger.info(
                "Model loaded (%d classes) in %.2fs.", len(self._id2label), load_s
            )
        except Exception as exc:  # pragma: no cover - defensive
            self._ready = False
            self._load_error = "Model failed to load."
            # Log the type but not anything that could leak file contents/paths verbatim.
            logger.error("Model load failed: %s", type(exc).__name__)
            raise

    # --- introspection -------------------------------------------------------
    @property
    def is_ready(self) -> bool:
        return self._ready

    @property
    def load_error(self) -> Optional[str]:
        return self._load_error

    @property
    def labels(self) -> list[str]:
        """Internal labels in canonical id order (0..N-1)."""
        return list(self._labels_in_order)

    def display_label(self, internal: str) -> str:
        return DISPLAY_LABELS.get(internal, internal.replace("_", " ").title())

    # --- inference -----------------------------------------------------------
    def predict(self, text: str) -> dict:
        """Run inference on a single complaint.

        Returns a dict with: label, display_label, confidence, probabilities
        (all classes, keyed by internal label, id-ordered), and inference_ms.
        """
        if not self._ready or self._model is None or self._tokenizer is None:
            raise RuntimeError("Model is not ready.")

        import torch

        cleaned = text.strip()  # whitespace only — no other preprocessing

        inputs = self._tokenizer(
            cleaned,
            return_tensors="pt",
            truncation=True,
            max_length=MAX_LENGTH,
        )

        t0 = time.perf_counter()
        with torch.inference_mode():
            outputs = self._model(**inputs)
            probs = torch.softmax(outputs.logits, dim=-1)[0]
        inference_ms = (time.perf_counter() - t0) * 1000.0

        prob_list = probs.tolist()
        probabilities = {
            self._id2label[i]: float(prob_list[i]) for i in sorted(self._id2label)
        }

        predicted_id = int(torch.argmax(probs).item())
        internal = self._id2label[predicted_id]
        confidence = float(prob_list[predicted_id])

        return {
            "label": internal,
            "display_label": self.display_label(internal),
            "confidence": confidence,
            "probabilities": probabilities,
            "inference_ms": round(inference_ms, 2),
        }


# Module-level singleton used by the FastAPI app.
model_service = ModelService()

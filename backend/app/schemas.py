"""Pydantic request/response schemas for the RouteMind API."""
from __future__ import annotations

from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    # Only the complaint text is accepted from the client. The predicted label is
    # NEVER accepted from the client — it is always computed server-side.
    text: str = Field(..., description="The consumer complaint narrative (plain English).")


class PredictResponse(BaseModel):
    label: str = Field(..., description="Internal model label, e.g. 'credit_reporting'.")
    display_label: str = Field(..., description="User-facing label, e.g. 'Credit Reporting'.")
    confidence: float = Field(..., description="Probability of the predicted class (0..1).")
    probabilities: dict[str, float] = Field(
        ..., description="Probability for every class, keyed by internal label."
    )
    model: str = Field(..., description="Model identifier.")
    model_version: str = Field(..., description="Model version.")
    inference_ms: float = Field(..., description="Server-side inference time in ms.")
    warning: str | None = Field(
        default=None, description="Non-blocking advisory (e.g. very short input)."
    )


class HealthResponse(BaseModel):
    status: str


class ReadyResponse(BaseModel):
    ready: bool
    detail: str


class ModelInfoResponse(BaseModel):
    name: str
    display_name: str
    version: str
    base_checkpoint: str
    max_length: int
    classes: list[str]
    display_labels: dict[str, str]
    metrics: dict
    per_class_metrics: dict
    comparison: list[dict]
    selection_rationale: str


class ErrorResponse(BaseModel):
    error: str

"""RouteMind FastAPI application.

Endpoints:
  GET  /api/health   -> process is alive
  GET  /api/ready    -> tokenizer + model loaded successfully
  GET  /api/model    -> model metadata + real metrics
  POST /api/predict  -> classify a complaint

The model + tokenizer load once in the lifespan handler and are reused for every
request. Complaint text is never logged in full; only length + predicted label +
latency are logged.
"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from . import config
from .model_service import model_service
from .schemas import (
    HealthResponse,
    ModelInfoResponse,
    PredictRequest,
    PredictResponse,
    ReadyResponse,
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger("routemind.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load once at startup. If it fails, the app still starts so /ready and /health
    # can report the failure cleanly instead of crashing the process.
    try:
        model_service.load()
    except Exception:
        logger.error("Startup: model failed to load; service will report not-ready.")
    yield


app = FastAPI(
    title="RouteMind Inference API",
    version=config.MODEL_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# --- API routes --------------------------------------------------------------
@app.get("/api/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok")


@app.get("/api/ready", response_model=ReadyResponse)
async def ready() -> JSONResponse:
    if model_service.is_ready:
        body = ReadyResponse(ready=True, detail="Model and tokenizer loaded.")
        return JSONResponse(status_code=200, content=body.model_dump())
    body = ReadyResponse(ready=False, detail="Model is not available.")
    return JSONResponse(status_code=503, content=body.model_dump())


@app.get("/api/model", response_model=ModelInfoResponse)
async def model_info() -> ModelInfoResponse:
    if not model_service.is_ready:
        raise HTTPException(status_code=503, detail="Model is not available.")
    return ModelInfoResponse(
        name=config.MODEL_NAME,
        display_name=config.MODEL_DISPLAY_NAME,
        version=config.MODEL_VERSION,
        base_checkpoint=config.BASE_CHECKPOINT,
        max_length=config.MAX_LENGTH,
        classes=model_service.labels,
        display_labels=config.DISPLAY_LABELS,
        metrics=config.MODEL_METRICS,
        per_class_metrics=config.PER_CLASS_METRICS,
        comparison=config.MODEL_COMPARISON,
        selection_rationale=config.SELECTION_RATIONALE,
    )


@app.post("/api/predict", response_model=PredictResponse)
async def predict(req: PredictRequest) -> PredictResponse:
    if not model_service.is_ready:
        raise HTTPException(status_code=503, detail="Model is not available.")

    text = req.text if isinstance(req.text, str) else ""
    cleaned = text.strip()

    # Validation (handoff §9)
    if not cleaned:
        raise HTTPException(status_code=422, detail="Complaint text must not be empty.")
    if len(cleaned) > config.MAX_CHARS:
        raise HTTPException(
            status_code=422,
            detail=f"Complaint text exceeds the maximum of {config.MAX_CHARS} characters.",
        )

    warning = None
    if len(cleaned) < config.MIN_CHARS_WARNING:
        warning = "Very short complaints may produce less reliable predictions."

    try:
        result = model_service.predict(cleaned)
    except Exception:
        # Never leak internal details / stack traces / paths to the client.
        logger.error("Inference error (len=%d).", len(cleaned))
        raise HTTPException(status_code=500, detail="Inference failed.")

    # Log metadata only — never the complaint narrative.
    logger.info(
        "predict len=%d label=%s conf=%.4f ms=%.1f",
        len(cleaned),
        result["label"],
        result["confidence"],
        result["inference_ms"],
    )

    return PredictResponse(
        label=result["label"],
        display_label=result["display_label"],
        confidence=result["confidence"],
        probabilities=result["probabilities"],
        model=config.MODEL_NAME,
        model_version=config.MODEL_VERSION,
        inference_ms=result["inference_ms"],
        warning=warning,
    )


# --- Static frontend (single-command demo) -----------------------------------
# When the frontend has been built (`npm run build`), serve it from the same
# origin so the whole app runs from one URL with no CORS. Mounted last so /api/*
# always takes precedence.
if config.FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=str(config.FRONTEND_DIST), html=True), name="static")

"""Backend tests: model service + API. Uses the real saved MiniLM model (no mocks).

The TestClient triggers the FastAPI lifespan, which loads the model once for the
whole test session.
"""
from __future__ import annotations

import math

import pytest
from fastapi.testclient import TestClient

from app import config
from app.main import app
from app.model_service import model_service

EXPECTED_CLASSES = [
    "credit_card",
    "credit_reporting",
    "debt_collection",
    "mortgages_and_loans",
    "retail_banking",
]

VALID_COMPLAINT = (
    "There is an account on my credit report that does not belong to me and the "
    "bureau will not remove the incorrect information after my dispute."
)


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


# --- model files & loading ---------------------------------------------------
def test_required_model_files_exist():
    assert config.MODEL_PATH.exists()
    assert (config.MODEL_PATH / "config.json").exists()
    assert (config.MODEL_PATH / "model.safetensors").exists()
    assert (config.MODEL_PATH / "tokenizer.json").exists()
    assert (config.MODEL_PATH / "tokenizer_config.json").exists()


def test_model_and_tokenizer_load(client):
    assert model_service.is_ready is True


def test_class_mapping_matches_config_not_alphabetical(client):
    # Canonical id-ordered mapping from config.json.
    assert model_service.labels == EXPECTED_CLASSES


# --- health / ready / model --------------------------------------------------
def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_ready(client):
    r = client.get("/api/ready")
    assert r.status_code == 200
    assert r.json()["ready"] is True


def test_model_metadata(client):
    r = client.get("/api/model")
    assert r.status_code == 200
    body = r.json()
    assert body["name"] == "minilm-tuned"
    assert body["max_length"] == 256
    assert body["classes"] == EXPECTED_CLASSES
    # Real handoff metrics surfaced accurately.
    assert body["metrics"]["macro_f1"] == pytest.approx(0.844960)
    assert body["base_checkpoint"] == "microsoft/MiniLM-L12-H384-uncased"


# --- prediction --------------------------------------------------------------
def test_predict_returns_all_five_probabilities(client):
    r = client.post("/api/predict", json={"text": VALID_COMPLAINT})
    assert r.status_code == 200
    body = r.json()
    assert set(body["probabilities"].keys()) == set(EXPECTED_CLASSES)
    assert math.isclose(sum(body["probabilities"].values()), 1.0, abs_tol=1e-3)
    assert body["label"] in EXPECTED_CLASSES
    assert 0.0 <= body["confidence"] <= 1.0
    assert body["model"] == "minilm-tuned"
    assert body["model_version"] == "1.0"
    assert body["display_label"] == config.DISPLAY_LABELS[body["label"]]


def test_predict_credit_reporting_example(client):
    r = client.post("/api/predict", json={"text": VALID_COMPLAINT})
    assert r.json()["label"] == "credit_reporting"


def test_predict_confidence_matches_argmax(client):
    r = client.post("/api/predict", json={"text": VALID_COMPLAINT})
    body = r.json()
    top = max(body["probabilities"], key=body["probabilities"].get)
    assert body["label"] == top
    assert body["confidence"] == pytest.approx(body["probabilities"][top])


# --- validation --------------------------------------------------------------
def test_empty_text_rejected(client):
    r = client.post("/api/predict", json={"text": ""})
    assert r.status_code == 422


def test_whitespace_only_rejected(client):
    r = client.post("/api/predict", json={"text": "     \n\t  "})
    assert r.status_code == 422


def test_missing_text_field_rejected(client):
    r = client.post("/api/predict", json={})
    assert r.status_code == 422


def test_too_long_text_rejected(client):
    r = client.post("/api/predict", json={"text": "a" * (config.MAX_CHARS + 1)})
    assert r.status_code == 422


def test_short_text_accepted_with_warning(client):
    r = client.post("/api/predict", json={"text": "late fee"})
    assert r.status_code == 200
    assert r.json()["warning"] is not None


def test_client_cannot_inject_label(client):
    # Extra fields (e.g. a forged label) are ignored; the server computes the label.
    r = client.post("/api/predict", json={"text": VALID_COMPLAINT, "label": "retail_banking"})
    assert r.status_code == 200
    assert r.json()["label"] == "credit_reporting"

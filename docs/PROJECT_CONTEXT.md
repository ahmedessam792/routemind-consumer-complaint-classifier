# RouteMind — Project Context

## What it is
**RouteMind** is a polished, **local-only** web application that classifies a consumer
complaint (plain English) into one of **five** categories and suggests the department
it should be routed to. Tagline: *"Route every complaint to the right category."*

It is a professional product experience — not a notebook, Gradio, or Streamlit demo —
intended to look and feel like a real AI product in a recorded walkthrough.

## Goal & scope
- Take one complaint narrative → return the predicted category, a confidence score, and
  the probability for **all five** categories, plus a suggested routing department and a
  short explanation.
- Run **entirely on the local machine**. No cloud hosting, no external services, no
  network calls at inference time. Complaint text is never stored or logged in full.
- Use the **already-trained tuned MiniLM** model shipped in `minilm_best.zip`. No
  retraining, no switch to ModernBERT, no model modification.

## The five categories
`credit_card` · `credit_reporting` · `debt_collection` · `mortgages_and_loans` ·
`retail_banking` — read from the saved model's `config.json` (`id2label`), never derived
by alphabetical sorting.

## Model (from the deployment handoff — real, not fabricated)
- Base: `microsoft/MiniLM-L12-H384-uncased`; architecture `BertForSequenceClassification`;
  5 classes; ~33.4M params; max length 256 tokens.
- Test accuracy **85.37%**, Macro F1 **84.50%**, Weighted F1 **85.45%**.
- ~128 MB on disk; avg single-request latency ~40 ms, P95 ~65 ms (CPU benchmark).
- Chosen over ModernBERT (86.17% acc) for being ~4.5× smaller and ~3.8× faster with only
  ~0.8 pts lower accuracy — the right balance for local CPU inference.

## Users & use
A financial-operations / complaints-handling context: paste a complaint, get an
explainable route in well under a second, with the full category breakdown so a human can
sanity-check borderline cases.

## Hard constraints (from the brief)
- Local only. No Render / Vercel / HF Spaces / Railway / GCP / any host configuration.
- No Gradio; no Streamlit/notebook UI.
- Load tokenizer + model once at startup; strip whitespace only; `truncation=True`,
  `max_length=256`; `torch.inference_mode()`; softmax → real probabilities.
- Validate input; escape user text on render; never trust a client-supplied label; never
  log full narratives; recent history keeps metadata only.
- No auth, database, microservices, or containers (not needed for a local demo).

## Deliverables produced
- Working FastAPI inference backend + React/Vite frontend, integrated and verified E2E
  against the real model for all five categories.
- Docs: `PROJECT_CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `SKILLS_AND_MCP.md`.
- `README.md` with exact local run commands and a LinkedIn demo walkthrough.

# RouteMind — Architecture

## Considered stack options

### Backend
| Option | Verdict |
|---|---|
| **FastAPI + Uvicorn + PyTorch + Transformers + Pydantic** | **Selected.** Native path for a PyTorch/HF `BertForSequenceClassification`; typed schemas, auto-validation, async, trivial static mounting. |
| Flask | Viable but weaker typing/validation ergonomics and no first-class async; no real advantage here. |
| ONNX Runtime (INT8) | Deferred. The handoff is explicit: get the PyTorch reference correct first; optimize later. Not needed for local latency (~40 ms). |
| Gradio / Streamlit | Rejected by the brief — they produce demo UIs, not a polished product. |

### Frontend
| Option | Verdict |
|---|---|
| **Vite + React + TypeScript + Tailwind** | **Selected.** Instant HMR, full type safety, first-class testing (Vitest/RTL), fast production build, token-friendly styling, no unnecessary server. |
| Next.js | Rejected. SSR/routing/server runtime are dead weight for a single-view local tool and add a second long-running server. |
| Plain HTML/CSS/JS | Rejected. No type safety, weaker component ergonomics, harder to keep a premium design system consistent and tested. |

## Selected stack
- **Backend:** Python 3.12 · FastAPI 0.115 · Uvicorn · PyTorch 2.6 (CPU) · Transformers 5.0 · Pydantic 2.
- **Frontend:** Vite 6 · React 18 · TypeScript 5.7 · Tailwind CSS 4 · Vitest 3.
- **Fonts:** self-hosted via `@fontsource` (Fraunces, Inter, IBM Plex Mono) — no runtime network.

### Why this final decision
The deployment artifact is a PyTorch/HF model, so a PyTorch inference service is the
lowest-risk, highest-fidelity choice (confirmed by a passing smoke test on the real
weights). Transformers **5.0** is pinned deliberately: the saved `config.json` reports
`transformers_version: 5.0.0` with v5 conventions (`dtype`, tokenizer `backend`), so
matching the major version guarantees a clean load. The frontend is a single focused
workspace with no SSR/SEO/routing needs — Vite+React+TS+Tailwind maximizes UI quality,
type safety, testability, and developer/demo experience while keeping RAM/CPU low and
startup simple.

## Application structure
```
backend/
  app/
    main.py           FastAPI app: lifespan model-load, routes, CORS, static mount
    model_service.py  ModelService: load once, predict() with softmax
    schemas.py        Pydantic request/response models
    config.py         paths, MAX_LENGTH=256, display labels, real metrics
  model/minilm_best/  extracted model (config.json, model.safetensors, tokenizer.*)
  smoke_test.py       direct inference verification
  tests/              pytest (model + API, real model, no mocks)
frontend/
  src/
    App.tsx           orchestration + state
    components/       Header, IntakePanel, RoutingSlip, RoutingLadder, ModelInfoStrip,
                      RecentHistory, icons
    lib/              api.ts, types.ts, categories.ts, examples.ts, hooks.ts, constants.ts
    index.css         Tailwind + design tokens (light/dark)
```

## Model-loading lifecycle
- FastAPI **lifespan** calls `ModelService.load()` once at startup: loads the fast
  tokenizer + model from `backend/model/minilm_best`, sets `model.eval()`, and normalizes
  `config.id2label` keys to ints to build the canonical label order (single source of truth).
- The model is a module-level singleton reused for every request — **never reloaded**.
- If load fails, the process still starts; `/api/ready` reports `503` and `/api/predict`
  returns `503` with a safe message. No stack traces or file paths are leaked.

## Inference contract
- `GET /api/health` → `{ status: "ok" }` (process alive).
- `GET /api/ready` → `200 {ready:true}` once loaded, else `503 {ready:false}`.
- `GET /api/model` → metadata + real metrics (name, base checkpoint, classes, display
  labels, accuracy/F1/latency, comparison, rationale).
- `POST /api/predict` `{ text }` → `{ label, display_label, confidence, probabilities
  (all 5), model, model_version, inference_ms, warning? }`.
- Preprocessing: `text.strip()` only → `tokenizer(text, return_tensors="pt",
  truncation=True, max_length=256)` → `inference_mode()` → `softmax(logits)`. No Keras
  tokenizer, no punctuation/stopword/stemming/lemmatization.

## Frontend ↔ backend communication
- **Development:** Vite dev server (`:5173`) proxies `/api → 127.0.0.1:8000`, so the
  browser sees one origin (no CORS friction).
- **Demo/production:** `npm run build` emits `frontend/dist`, which FastAPI serves as
  static files on the same port. The whole app runs from **one URL (`:8000`) with one
  command and no CORS**. The `/` static mount is registered last so `/api/*` always wins.
- CORS middleware still restricts dev origins to `localhost:5173` / `127.0.0.1:5173`.

## Local development workflow
1. `backend`: create venv, `pip install -r requirements.txt`, run `smoke_test.py`, start Uvicorn.
2. `frontend`: `npm install`, `npm run dev` (or `npm run build` for the single-URL demo).
3. Tests: `pytest` (backend), `npm run test` / `lint` / `typecheck` / `build` (frontend).

## Error-handling strategy
- **Validation:** empty/whitespace → `422`; > 16,000 chars → `422`; < 10 chars →
  accepted with a non-blocking `warning`. Messages are user-facing and specific.
- **Model unavailable:** `/predict` and `/model` return `503`; the UI shows a calm
  "couldn't route / service unavailable" panel with retry — no internals exposed.
- **Inference failure:** caught, logged as metadata only, returned as a generic `500`.
- **Frontend:** typed API client maps status codes to friendly copy; the routing slip has
  explicit idle / loading / error / success states.

## Data-privacy boundaries
- Inference is fully local; no complaint text leaves the machine.
- Backend logs **length + predicted label + latency only** — never the narrative.
- No database; nothing persisted server-side. Recent history lives in `localStorage` as
  **metadata only** (category, confidence, timestamp) — never the complaint text.
- User text is escaped by React on render; the client can never inject a predicted label.

## Performance considerations
- Model loads once (~0.7–3 s cold); single-request inference ~25–130 ms on CPU.
- Frontend bundle ~55 kB gzipped JS + ~6 kB gzipped CSS; fonts self-hosted and subset.
- Animations are CSS/rAF, GPU-friendly, and disabled under `prefers-reduced-motion`.

## Rejected architecture options
- **Microservices / separate model server:** unnecessary; one FastAPI process suffices.
- **Auth / database / containers / orchestration:** out of scope for a local demo.
- **Client-side inference (WASM/ONNX-web):** would bloat the bundle and complicate parity
  with the reference PyTorch model; local backend is simpler and faithful.
- **Cloud hosting of any kind:** explicitly excluded by the brief.

# RouteMind — AI-Powered Consumer Complaint Classification

**Route every complaint to the right category.**

RouteMind is a polished, **local-only** web app that reads a consumer complaint and routes
it to one of five departments using a tuned **MiniLM** model — with a confidence score and
the full probability breakdown across every category. Everything runs on your machine;
nothing is uploaded or stored.

![RouteMind](docs/screenshot-dark.png)

- **Categories:** Credit Card · Credit Reporting · Debt Collection · Mortgages and Loans · Retail Banking
- **Model:** tuned `microsoft/MiniLM-L12-H384-uncased` (~33.4M params, ~128 MB) — test
  accuracy **85.4%**, Macro F1 **84.5%**, ~40 ms/request on CPU.
- **Stack:** FastAPI + PyTorch + Transformers (inference) · Vite + React + TypeScript +
  Tailwind (interface).

---

## Prerequisites
- **Python 3.12** and **Node 18+** (developed on Node 22).
- The model archive `minilm_best.zip` in the project root (already extracted to
  `backend/model/minilm_best/` — re-extract there if needed).

---

## Quick start (single URL — best for a demo)
Build the frontend once, then let FastAPI serve both the API and the UI on one port.

```powershell
# 1) Backend deps (once)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# 2) Build the frontend (once)
cd ..\frontend
npm install
npm run build

# 3) Run the whole app
cd ..\backend
.\.venv\Scripts\Activate.ps1   # if not already active
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open **http://127.0.0.1:8000** — one process, no CORS.

> Installing PyTorch: if `pip install -r requirements.txt` pulls a CUDA build or fails,
> install the CPU wheel explicitly first:
> `pip install torch==2.6.0 --index-url https://download.pytorch.org/whl/cpu`

---

## Development (hot reload, two terminals)
```powershell
# Terminal 1 — backend API
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 2 — frontend dev server (proxies /api to :8000)
cd frontend
npm run dev        # http://localhost:5173
```

---

## Verify the model directly (no web layer)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python smoke_test.py     # classifies one complaint per category, prints all 5 probabilities
```

## Tests & checks
```powershell
# Backend (real model, no mocks)
cd backend
.\.venv\Scripts\Activate.ps1
python -m pytest -q

# Frontend
cd frontend
npm run lint
npm run typecheck
npm run build
npm run test
```

---

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Process is alive |
| GET | `/api/ready` | Tokenizer + model loaded (503 until ready) |
| GET | `/api/model` | Model metadata + real metrics |
| POST | `/api/predict` | `{ "text": "..." }` → prediction |

`POST /api/predict` response:
```json
{
  "label": "credit_reporting",
  "display_label": "Credit Reporting",
  "confidence": 0.898,
  "probabilities": { "credit_card": 0.014, "credit_reporting": 0.898, "debt_collection": 0.079, "mortgages_and_loans": 0.008, "retail_banking": 0.002 },
  "model": "minilm-tuned",
  "model_version": "1.0",
  "inference_ms": 41.2
}
```

---

## Privacy
- Inference is fully local; complaint text never leaves the machine.
- The backend logs only length, predicted label, and latency — never the narrative.
- No database. "Recent routes" stores category + confidence + time in `localStorage` only.

---

## Recording the LinkedIn demo (≈45–60s)
1. **Open on standby in dark theme.** The midnight field, the champagne "on-device" signal,
   and the five destination tracks of the routing line immediately read as a polished product.
2. **Click an example** (e.g. *Report*) to fill the intake.
3. **Click Route complaint.** Watch the signature: the champagne signal node travels the
   spine, switches into the *Credit Reporting* track, that destination ignites in its jewel
   tone with ambient light, and the confidence figure counts up.
4. **Point out the five exact probabilities** on the tracks and the top-vs-runner-up lead and
   ~40 ms inference time.
5. **Cycle two more examples** (e.g. *Collection*, *Loan*) so a different destination lights
   in a different jewel — all five routes work.
6. **Toggle light/dark** once to show the warm-porcelain and midnight-navy themes.
7. **Optional:** open the quiet *Metrics* note for the real accuracy / F1 / latency figures.
8. **End on Export JSON / Copy** to show real, portable output.

Documentation: `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`,
`docs/SKILLS_AND_MCP.md`.

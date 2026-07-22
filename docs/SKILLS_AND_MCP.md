# Selected Skills and MCPs

## Project Summary
- **Project type:** Local-only AI web application (consumer complaint classification).
- **Stack:** FastAPI + PyTorch + Transformers (backend); Vite + React + TypeScript +
  Tailwind (frontend).
- **Current task:** Build the full product — inference backend, distinctive frontend,
  documentation, and end-to-end verification against the real MiniLM model.
- **Main risks:** model-version compatibility (Transformers v5-saved artifact); keeping
  the label mapping faithful to `config.json`; not leaking complaint text; achieving a
  genuinely premium, non-templated UI.

CLAUDE_SKILLS.md is treated as a **routing policy**, not an install-everything list. The
selected tools are the smallest set that materially improves the work, and — importantly —
**every one is already present and verified in this environment**, so no third-party skills
were installed (the safest outcome under the registry's verify-before-install rules).

## Selected Tools
| Tool | Type | Scope | Why selected | Trigger / phase | Source / version |
|---|---|---|---|---|---|
| superpowers | Plugin workflow | Global (present) | Disciplined planning, TDD, systematic debugging, verification-before-completion | Planning, backend TDD, debugging, final verification | Bundled plugin (obra/superpowers) |
| ui-ux-pro-max | Design-system skill | Global (present) | Design-direction reference informing the design system | **Design-direction phase only** → `docs/DESIGN.md` | Bundled skill |
| frontend-design | Design impl. skill | Global (present) | Distinctive, non-templated UI implementation guidance | **Implementation phase only** → build the UI | Anthropic frontend-design plugin |
| dataviz | Visualization skill | Global (present) | Correct, colorblind-safe probability visualization; ran the palette validator | Building the routing ladder / confidence marks | Bundled skill |
| Playwright MCP | Browser MCP | Global (present) | Real-browser E2E validation across themes, viewports, and all five categories | Validation phase | @playwright/mcp |
| Context7 MCP | Docs MCP | Global (present) | On-demand current API docs if a version detail is uncertain | On-demand only | upstash/context7 |
| WebSearch/WebFetch | Built-in | — | Design research on modern AI-product UIs | Design research | Built-in |

**Design authority is staged, never simultaneous:** ui-ux-pro-max sets direction →
frontend-design implements → dataviz owns the chart → Playwright audits. No two design
skills act with equal authority at once (per the registry's explicit rule).

## Rejected or Deferred Tools
| Tool | Reason not selected |
|---|---|
| Impeccable, Taste, Emil Kowalski, GSAP, Theme Factory, Brand Guidelines | Not installed; frontend-design + ui-ux-pro-max already cover direction and polish. A manual design audit + Playwright substituted for Impeccable. GSAP unjustified (CSS/rAF motion suffices). |
| Firecrawl MCP | Built-in WebSearch/WebFetch cover the light design research needed. |
| 21st.dev MCP, SkillUI, Find Skills, Skills.sh, Awesome-* catalogs | No discovery needed; UI hand-built for distinctiveness and control. |
| MCP Builder | Not building an MCP server. |
| Code Review Skill (external) | Not installed; the built-in `/code-review` covers review needs. |
| Graphify, Claude Mem, Obsidian MCP, Handoff | Tiny fresh repo, single session — repository docs are the source of truth. |
| Claude Squad | Single coherent build; no parallel isolated agents needed. |
| Figma / Vercel / Supabase / GitHub / Canva / PowerBI MCPs | Irrelevant to a local-only inference app; would only add attack surface and context cost. |

## Workflow
1. **Plan** with superpowers discipline; verify the model artifact before coding.
2. **Backend (TDD):** `model_service`, schemas, routes; pytest against the real model.
3. **Design direction:** ui-ux-pro-max → `docs/DESIGN.md` (Triage Console, validated palette).
4. **Implementation:** frontend-design for the UI; dataviz for the routing ladder.
5. **Integrate & validate:** Playwright E2E across themes/viewports and all five categories.
6. **Verify & document:** lint, typecheck, build, tests; finalize docs and README.

## Verification
- **Installation checked:** no third-party skills/MCPs installed — only tools already
  present in this environment were used, avoiding unverified remote code (registry §2.3, §10).
- **Commands tested:** backend `pytest` (15 passing) and `smoke_test.py` (5/5 categories);
  frontend `eslint`, `tsc -b`, `vite build`, `vitest` (all passing); Playwright browser E2E
  (all five categories routed correctly, both themes, desktop + mobile).
- **Security notes:** CORS limited to localhost; complaint text never logged in full or
  stored; client cannot inject a label; no file paths / stack traces in responses; no auth
  by design (local demo); browser/web content treated as untrusted per registry policy.

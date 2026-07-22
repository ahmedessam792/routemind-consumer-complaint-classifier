# RouteMind — Design System

## Product identity
RouteMind is a **complaint routing instrument** for a financial-operations / compliance
team. Not a chatbot, not a dashboard — a precise, editorial *console* that takes one
consumer complaint and dispatches it to one of five departments with a confidence.

## Visual concept — "The Triage Console"
An editorial dossier crossed with an instrument panel. The interface is calm and
monochrome ("ink") until a complaint is analyzed; then the result resolves into a
**routing slip** where a single category accent, a counting-up confidence, and a
five-lane **routing ladder** carry the outcome. Color has a job — it identifies the
routed department — and appears almost nowhere else.

### Design rationale
- **Restraint up front, payoff in the result.** Chrome is ink + one teal "signal"
  accent; the 5-color category system appears only in results/visualization. This
  makes the routing moment the memorable beat instead of decorating every surface.
- **Editorial + instrument typography.** A characterful serif (Fraunces) speaks the
  editorial voice — wordmark, the routed category as a "verdict." A monospace
  (IBM Plex Mono) speaks the instrument voice — labels, counts, percentages, codes.
  Inter is the neutral UI workhorse. The serif/mono contrast is the type signature.
- **Structural labels encode the process.** The station eyebrows — `INTAKE`,
  `ROUTING SLIP`, `MODEL` — are real stages of routing, not decoration.
- **Avoided defaults:** no generic purple-AI gradient, no glassmorphism, no
  cream+serif+terracotta cliché, no acid-accent-on-black, no neon, no card soup.

## Color palette

### Ink & surfaces (chrome — monochrome)
| Token | Light | Dark |
|---|---|---|
| `--rm-plane` (page) | `#f4f5f7` | `#0d0f12` |
| `--rm-surface` (panel) | `#fcfcfd` | `#14181d` |
| `--rm-elevated` | `#ffffff` | `#1a1f26` |
| `--rm-ink` (primary text) | `#12151a` | `#f2f4f7` |
| `--rm-ink-2` (secondary) | `#565b63` | `#a8aeb8` |
| `--rm-muted` (tertiary) | `#8a8f98` | `#6b727c` |
| `--rm-hairline` | `#e4e6ea` | `#232a31` |
| `--rm-signal` (accent) | `#0e8c93` | `#2cc0c9` |
| `--rm-signal-weak` | `#0e8c9322` | `#2cc0c922` |

`--rm-signal` (teal) is the **only** chrome accent: focus rings, the live
"local · private" dot, primary-action emphasis, small interactive highlights. It is
distinct from all five category hues and never sits beside a category bar.

Primary action ("Analyze") is **ink**, not accent: near-black fill in light /
bone fill in dark — confident and monochrome.

### Category accents (validated categorical-5)
Validated with the dataviz palette validator (adjacent CVD ≥ 6.7, normal-vision
floor ≥ 32, both light & dark). Every category mark also carries a **direct text
label** (secondary encoding), so identity is never color-alone.

| Category | Display | Light | Dark |
|---|---|---|---|
| `credit_card` | Credit Card | `#eda100` | `#c98500` |
| `credit_reporting` | Credit Reporting | `#2a78d6` | `#3987e5` |
| `debt_collection` | Debt Collection | `#e34948` | `#e66767` |
| `mortgages_and_loans` | Mortgages and Loans | `#008300` | `#008300` |
| `retail_banking` | Retail Banking | `#e87ba4` | `#d55181` |

Warm hues (gold, red, pink) are never placed adjacent to each other in the fixed
ladder order to keep them separable under color-vision deficiency.

## Typography
- **Display — Fraunces (variable):** wordmark, hero headline, routed category name.
  Used with restraint, high optical size, tight leading.
- **Body / UI — Inter (variable):** paragraphs, buttons, controls.
- **Data / labels — IBM Plex Mono:** eyebrows (uppercase, tracked), character/token
  counts, percentages, department codes, model metrics.

Type scale (rem): 0.75 · 0.8125 · 0.875 · 1 · 1.125 · 1.375 · 1.75 · 2.25 · 3 · 4.
Weights: Inter 400/500/600; Fraunces 400/500/600 with optical sizing; Plex Mono 400/500.

## Design tokens & spacing
- **Spacing scale (px):** 2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 56 · 72.
- **Radius:** `--rm-r-sm 6px`, `--rm-r 10px`, `--rm-r-lg 14px`, pill `999px`.
  Restrained rounding — instruments are crisp, not bubbly.
- **Borders:** 1px hairline default; 1.5px on focus/active. Panels use a single
  hairline border + a very soft shadow, not stacked glass layers.
- **Elevation:** at most one soft shadow (`0 1px 2px`, `0 12px 32px -12px` for the
  resolved slip). No neon glows.

## Component principles
- **Panels** are bordered surfaces with a mono eyebrow header; no nested cards.
- **Buttons:** primary = ink fill; secondary = hairline outline; ghost = text + icon.
  All show visible focus rings (`--rm-signal`, 2px offset).
- **Inputs:** large, quiet, hairline border → signal border on focus; live count in
  mono at the corner.
- **Example chips:** small mono pills, one per category, tinted with that category's
  accent at low alpha.

## Data-visualization rules (routing ladder + confidence)
- **Form:** horizontal bars (magnitude, per identity) — five fixed lanes in category
  id order, each labeled with the display name + percentage in mono.
- **Marks:** thin bars, 4px rounded data-end anchored to the baseline, ≥2px gap to
  the track; the routed lane gets a 1.5px accent ring + bolder label.
- **Color:** each lane in its category accent; text stays in ink tokens, never the
  series color. Winner emphasized by weight + ring, not by a louder hue.
- **Confidence** shown as a large mono percentage that counts up on resolve, plus a
  compact top-vs-runner-up delta ("+41.2 pts over Debt Collection").
- **Hover:** each lane shows an exact-value tooltip. A "values" reading is always
  visible (labels + %), satisfying the contrast-relief requirement.
- No pie charts, no dual axes, no rainbow ramps.

## Motion principles
Motion serves the routing metaphor, nothing decorative.
- **Analyze → resolve:** a brief (~500ms) "scanning" sweep across the ladder lanes,
  then lanes fill to their probabilities with a staggered ease; confidence counts up.
- **Routed-to stamp:** the destination stamps in with a subtle scale/settle.
- Micro-interactions: 120–160ms hover/focus transitions; chips lift 1px.
- Durations: 120 / 200 / 320 / 520ms. Easing: `cubic-bezier(.2,.7,.2,1)`.

## Interaction states
- **Empty:** routing slip shows "Awaiting intake" with a quiet instruction.
- **Loading/analyzing:** scanning sweep + lanes shimmer; Analyze shows a spinner and
  disables; input locked.
- **Success:** resolved slip with routed-to, confidence, ladder, explanation, dept.
- **Validation:** inline messages under the input (empty → error; very short →
  advisory, not blocking); character count turns amber near the limit, red over it.
- **Error / service unavailable:** a calm panel — "RouteMind can't reach the model"
  with a retry, no stack traces or file paths.

## Responsive behavior
- **Desktop (≥1024px):** two columns — intake (left, wider) + routing slip (right);
  model strip spans full width below.
- **Tablet (640–1023px):** single column, intake then slip; ladder full width.
- **Mobile (<640px):** stacked, larger touch targets (≥44px), sticky Analyze bar,
  examples in a horizontal scroll row.

## Accessibility requirements
- WCAG AA text contrast on ink tokens; category bars always paired with text labels.
- Full keyboard operation; visible focus rings everywhere; logical tab order.
- `Ctrl/⌘+Enter` analyzes; `⌘/Ctrl+K`-style shortcut focuses the input (documented
  in the UI); Escape clears focus.
- ARIA: live region announces the routed result and errors; the ladder has an
  accessible table-equivalent (labels + values readable).
- Respects `prefers-reduced-motion`: no scanning sweep, no count-up, no stamp — the
  result appears immediately; bars set to final width without transition.

## Privacy surface
A persistent "local · private" indicator communicates that complaints are processed
locally and never stored. Recent history keeps **metadata only** (category, confidence,
timestamp) in `localStorage` — never the complaint narrative.

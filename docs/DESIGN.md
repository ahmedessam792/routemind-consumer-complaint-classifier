# RouteMind — Design System ("Dispatch Line")

## Product identity
RouteMind is a **complaint routing instrument**. The interface is built around a single
idea: a complaint enters, travels a live **routing line**, and arrives at one of five
destinations. It is not a chatbot, not a dashboard, not a card grid.

## Visual concept — "Dispatch Line"
A routing rail is the spine of the screen. On the left, an editorial intake; on the right, a
full-bleed field holding five destination tracks. When a complaint is routed, a champagne
**signal node** travels the spine and switches into the winning track — that destination
lights up in its own jewel tone and casts ambient light across the field. Color has one job:
identifying the route. Everything else is quiet ink and warm/deep tonal ground.

### Design rationale
- **Full-bleed and asymmetric**, never a centered card column. The rail bleeds to the
  viewport edge as an architectural region separated from the intake by a single hairline.
- **The result is a place, not a card.** No progress bars, no metric tiles — a destination
  ignites at the end of its track with the exact probability beside it.
- **Restraint, then payoff.** The field is monochrome tonal until a route resolves; the
  jewel color and ambient light are the memorable beat.
- **Minimal copy, no AI tells.** One headline (no trailing period), one 3-word tag, no long
  paragraphs, no em dashes, no prominent model metrics.

## Color
Chrome is monochrome ink over a layered tonal ground; the five destination jewels appear only
on the rail. All palettes were checked with the dataviz palette validator (both themes pass;
every track is label-encoded, satisfying the secondary-encoding rule).

### Surfaces & ink
| Token | Dark (midnight navy) | Light (warm porcelain) |
|---|---|---|
| `--rm-plane` | `#080b14` | `#efe9de` |
| `--rm-field` → `--rm-field-2` | `#0e1424` → `#131a2e` | `#f6f1e8` → `#fbf7f0` |
| `--rm-ink` / `--rm-ink-2` / `--rm-muted` | `#eaecf3` / `#9aa3b8` / `#5d6680` | `#171a21` / `#54586a` / `#8f8a7c` |
| `--rm-hairline` | `#20293f` | `#e0d8c9` |

The `body` ground is layered: a soft top-light radial wash over the plane plus a faint
champagne bloom — depth without flat black or plain white. The rail field adds a directional
gradient (`field → field-2 → plane`) and a faint engineering grid.

### Signal accent (chrome) — champagne / brass, replaces orange
`--rm-signal` dark `#e7c689`, light `#b8892e`. Used for the traveling node, the route action
underline, focus rings, and the local/private dot. Distinct from every destination jewel.

### Destination jewels (dark / light)
| Category | Dark | Light |
|---|---|---|
| credit_card | `#23a487` | `#0f9c7d` |
| credit_reporting | `#7d6bf0` | `#5f4ee0` |
| debt_collection | `#e05a72` | `#c9415c` |
| mortgages_and_loans | `#3a86e0` | `#2f6fd0` |
| retail_banking | `#cf5fb0` | `#b23fae` |

Rail order (config id order) keeps similar hues non-adjacent for color-vision safety.

## Typography
Two distinctive faces, self-hosted via `@fontsource` (no runtime network):
- **Bricolage Grotesque** (variable) — wordmark, headline, destination names, confidence
  figure. Editorial-modern, characterful; tabular figures for numbers.
- **Hanken Grotesk** (variable) — body, controls, labels. Quiet and highly readable.

Eyebrows are Hanken, uppercase, 0.22em tracking. Numbers use tabular figures (`.rm-tab`).

## Tokens, spacing, form
- **Radius:** `--rm-r 4px`, `--rm-r-lg 8px`. Minimal rounding; the rail field and tracks are
  square. Only the signal/junction/terminus dots and status dots are round.
- **Borders:** hairlines only, used sparingly (a single left hairline for the field, a bottom
  rule under the input and footer). No repeated bordered cards, no pills.
- **Elevation:** no generic drop shadows; one soft ambient glow on the lit destination + a
  single popover shadow for the metrics flyout.
- **Actions:** the primary "Route complaint" is a champagne-underlined type action (not a
  pill); Clear/Copy/Export are quiet ghost text buttons.

## The routing rail (data visualization)
- **Form:** five fixed horizontal tracks (id order) on a left spine. Each track ends in a
  terminus dot + destination name + exact probability — full probability context, labels
  always present (identity never color-alone).
- **Winner:** its track and junction/terminus take the category jewel, the label brightens
  and bolds, a soft ring surrounds the terminus, and the field gains a low-alpha radial tint
  in that hue. Non-winning tracks dim to hairline.
- **Confidence:** a large Bricolage figure that counts up, with a top-vs-runner-up delta and
  inference time in muted ink.
- No pies, no dual axes, no rainbow ramps, no progress bars.

## Motion (serves routing; respects reduced motion)
- **Idle:** signal node pulses at the spine origin.
- **Route (~0.9s):** node travels down the spine (scan), holds briefly (a ~480ms minimum beat
  so fast CPU responses still read), then slides to the winning row and switches right along
  its track to the terminus; the winning track colors, the destination ignites, ambient tint
  fades in, confidence counts up.
- Easing `cubic-bezier(.22,.68,.16,1)`; micro-transitions 120–180ms.
- **Reduced motion:** node appears at the destination, lights set, no travel/count-up
  (global media query zeroes durations; JS also gates the count-up and node transition).

## Interaction states
- **Standby (idle):** dim tracks, node at origin, one-line instruction.
- **Scanning (loading):** node travels/pulses, "Scanning" status, "Matching the complaint…".
- **Routed (success):** lit destination, confidence, runner-up, Copy/Export.
- **No route (error):** a calm in-field message ("The router is unreachable") + Try again;
  no card, no stack trace, no file paths.
- **Validation:** char/token indicator turns to the debt-collection hue over the limit; the
  input underline turns that hue; Route disables. Empty is a no-op; very short is accepted.

## Responsive
- **Desktop (≥1024):** asymmetric split — intake ~34% left, rail full-height right, bleeding
  to the viewport edge.
- **Tablet (640–1023):** intake stacks above a full-width rail (tracks horizontal).
- **Mobile (<640):** same vertical stack; rail compresses, labels and percentages stay inside
  the field, 44px touch targets, the traveling node still switches to the lit track.

## Accessibility
- AA text contrast on ink tokens; destinations always carry text labels + values.
- Full keyboard operation; visible champagne focus rings; `/` focuses the input, `⌘/Ctrl+Enter`
  routes. The rail region uses `aria-live` for the routed result and errors.
- Honors `prefers-reduced-motion` as above.

## Privacy surface
A persistent "on-device" signal (pulsing champagne dot) in the top bar. Recent routes are a
minimal trail of category dots in the footer — metadata only (category, confidence, time),
never the complaint text; stored in `localStorage`.

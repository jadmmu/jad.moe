# Chiaroscuro design system

Canonical identity for jad.moe. Tokens live in `src/styles/tokens.css` (`--ch-*` for the identity, `--dv-*` for shared structure). The Studiolo keeps its own interior; only its threshold transition belongs to this system.

## Colour

One ground, one light, earth pigments between. No gradients on type, no glow.

| Token | Value | Role | Contrast on ground |
|---|---|---|---|
| `--ch-ground` | `#141214` | page ground, curtain | – |
| `--ch-shadow` | `#1c1e21` | raised ground (code, inline chips) | – |
| `--ch-umber` | `#4b3728` | hairlines in figures | – |
| `--ch-earth` | `#715843` | decorative rules | – |
| `--ch-ochre` | `#af8f59` | numerals, kickers, link underline, focus | 6.1 |
| `--ch-lit` | `#dfc789` | hover, current, completed state | 11.3 |
| `--ch-bone` | `#e6d8cf` | titles, primary text | 13.4 |
| `--ch-dim` | `#b8a796` | inactive menu labels, filters | 7.5 |
| `--dv-fg-muted` | `#c9b8a8` | leads, running secondary text | 9.7 |
| `--dv-fg-subtle` | `#a39280` | metadata, captions, credits | 6.2 |

The selected chapter is distinguished by value (bone vs dim), a 0.22em indent, a lit numeral and a radial lit band behind the label. None of these rely on glow or hue alone.

## Type

| Face | Use |
|---|---|
| Cormorant Garamond (variable) | name, chapter titles, entry titles, menu labels, captions, quotation |
| Source Serif 4 (variable, wght) | running text, prose, metadata values; default body face |
| JetBrains Mono (variable) | labels, numerals, dates, status, code |

Scale tokens: `--ch-type-name`, `-chapter`, `-title`, `-entry`, `-lead`, `-body` (1.125rem), `-caption` (.95rem), `-meta` (.75rem). Measure `--ch-measure: 36rem`; prose column 40rem. Prose uses old-style proportional numerals; tables use lining tabular numerals. Mono labels are uppercase with 0.14–0.16em tracking and never below .6875rem.

Big Shoulders remains in `fonts.css` for the Studiolo only; no index page references it.

## Layout

- Gutter `--ch-gutter: clamp(1.25rem, 6vw, 6.5rem)`. Breakpoints: 48rem (ledger facts column), 64rem (desktop compositions, masthead nav).
- Homepage: four-column grid (gutter / 40vw / 1fr / gutter); scene occupies everything right of 28vw behind the text. Below 64rem it becomes a flex column with the scene as a `min(54svh, 34rem)` band.
- Interior: masthead overlays the chapter artwork; content starts at 5.5rem (mobile) / 7.5rem (desktop); colophon footer.
- Chapter compositions are in `src/index/chapter/chapters.css`, one block per chapter. Artwork wrappers (`.ch-plate-wrap`) are absolutely positioned behind content with `z-index: -1`; on mobile they are top bands controlled by `--band-m`.

## Artwork

Every appearance of a painting is a `SceneSpec` (`src/index/scene/specs.ts`):

| Field | Meaning |
|---|---|
| `focus` / `focusMobile` | `object-position` per breakpoint |
| `scale` | crop by scaling within the mask |
| `tone` | CSS filter; kept close to neutral (`contrast(1.04)`, Saint Jerome `brightness(.96) contrast(1.1)`) |
| `mask` / `maskMobile` | stacked linear/radial gradients, intersected; this is the only edge treatment |
| `reveal` | `light` (paintings) or `draw` (ink drawings) |
| `ink` | stroke colour for drawings |
| `figure` | optional manuscript figure shown with the scene |

No frames, rectangles or drop shadows. Artwork is always `aria-hidden`; its credit is rendered as text next to it (`creditOf`). Provenance is in `src/content/artworks.ts`.

## Figures

`ManuscriptFigure` renders the NACA 2412 section and the Kármán street as hairline SVG with a numbered italic caption and an explicit status (“Streamlines illustrative, not computed.”, “Schematic, not simulated.”). Figures are never presented as results.

## Navigation

- `KineticMenu` variants: `stage` (home), `masthead` (interior desktop), `sheet` (interior mobile, inside a `<details>` that closes on Escape and on navigation).
- Pointer enter, focus and touch `pointerdown` all set the same preview state; leaving restores home. Touch never requires hover: metadata is printed under each label below 64rem and on `hover: none`.
- Keyboard: arrows, Home, End, Space, Enter.
- Targets are at least 2.75rem tall.

## States

| State | Treatment |
|---|---|
| hover / focus-visible (links) | bone → lit; ochre underline grows from 0 to 100% |
| current page | lit text, ochre 1px underline (masthead), `aria-current` |
| focus ring | 2px ochre outline, offset 3px |
| status: complete | lit |
| status: in progress | bone |
| status: not stated | subtle, italic |

## Motion

Tokens: `instant 80`, `fast 160`, `hover 190`, `base 280`, `route-out 220`, `route-in 340`, `slow 520`, `composition 700`, `cinematic 1200` ms. Eases: standard, enter, exit, kinetic.

| Event | Motion |
|---|---|
| first paint | scene dawns (`ch-dawn`), name and disciplines emerge, rule draws; CSS only |
| chapter preview | outgoing plate dims (`fast`); incoming lights up with a 1.035 → 1 settle (`slow`), or draws in left to right for ink; figure lines draw |
| chapter → chapter | content exits left 28px, enters from right 28px |
| index ↔ chapter | dark curtain with a lit leading edge wipes across |
| Studiolo threshold | the curtain fades in place (light goes out), then fades out on the other side |
| reveal on entry | `[data-reveal]` items rise in sequence |

Every switch calls `gsap.killTweensOf` on all plates before starting, and route animations abort on a new navigation, so nothing queues and nothing waits for an animation to finish. With `prefers-reduced-motion` (or the Motion control set to Reduced) all duration tokens are 0ms and navigation commits immediately.

## Prohibited

Cards, bento, glass, gradient type, neon, blobs, heavy shadows, parchment textures, handwriting fonts, generated art, badges, dashboards, invented equations or achievements.

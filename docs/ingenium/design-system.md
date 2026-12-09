# INGENIUM design system

Evolution of `docs/divina/phase-1a-design-system.md`. Everything not listed here is unchanged from Phase 1A.

## Typography

Phase 1A's three families were re-evaluated and kept. No families or weights were added.

| Role | Face | Why it stays |
|---|---|---|
| Contemporary display | Big Shoulders Display Variable | The modern, condensed counterweight to historical imagery is the point of the direction; the brief asked to keep it if it works, and in the renders it does |
| Literary | Cormorant Garamond Variable (roman + italic) | Garamond lineage suits Renaissance captions, the Leonardo quotation, research and essay titles; EB Garamond was considered but would add a fourth family for little gain |
| Technical | JetBrains Mono Variable | Specifications, captions, domain labels, engineering overlay labels |
| Body | System UI | Long-form legibility |

Usage changes: artwork credits render in mono annotation style ("VELÁZQUEZ · APOLLO IN THE FORGE OF VULCAN · 1630"); engineering labels use mono in `--dv-engineering`; the article byline uses Cormorant italic beside the insignia. Greek symbols are avoided in uppercase-transformed labels (α became "AoA") because text-transform maps α to Α.

## Colour

Primitives (`src/styles/tokens.css`):

| Token | Value | Origin |
|---|---|---|
| `--dv-ink` | `#151411` | Carbon black from the brief, warmer than Phase 1A's `#11151D` so oil paintings sit in it |
| `--dv-ivory` | `#EEE5D2` | Aged ivory |
| `--dv-slate` | `#8E979C` | Neutral slate for annotations |
| `--dv-crimson` | `#D85851` | Kept from Phase 1A as the single interface accent |
| `--dv-venetian` | `#782F32` | Venetian red; basis of the Philosophia slab |
| `--dv-brass` / `--dv-brass-light` | `#AD8B51` / `#C9A66B` | Brass; the light variant is the invitation and Mechanica accent (the base fails small-text contrast less comfortably) |
| `--dv-prussian` | `#253D50` | Prussian blue; Scientia surfaces |
| `--dv-olive` | `#706A4C` | Earth olive; reserved (3.4:1, decoration only) |
| `--dv-celestial` | `#A9CBE8` | Scientia accent |
| `--dv-sci-line` | `#9CC0DA` | Engineering line colour, derived from Prussian |

New semantic tokens: `--dv-engineering` (overlay strokes and labels), `--dv-paper` (angled avatar panel). Themes: `index`, `philosophia`, `mechanica`, `scientia` (the Dante theme ids are gone; legacy URLs map to the new domains).

Contrast on the index ground `#151411` (WCAG 2.x, computed):

| Pair | Ratio |
|---|---|
| Ivory text | 14.7:1 |
| Muted text `#CBC1AC` | 10.3:1 |
| Slate annotation | 6.2:1 (5.8:1 on `--dv-surface`) |
| Accent ink `#F08A83` | 7.6:1 |
| Brass light | 8.0:1 |
| Engineering line `#9CC0DA` | 9.6:1 |
| Ink on crimson (selection slab) | 4.8:1 |
| Philosophia / Mechanica / Scientia: text, accent | 14.8 / 7.7, 14.7 / 8.0, 14.4 / 10.7 |

Lighthouse accessibility: 100 on `/`, `/about.html`, `/projects.html` and an article, at mobile and desktop presets.

## Component architecture

```
src/content/
  artworks.ts       manifest: artist, title, date, collection, source, rights, widths, aspect; src/srcset helpers
  identity.ts       name, active avatar, avatar registry (Stirner, Voltaire), disciplines
  domains.ts        Philosophia / Mechanica / Scientia: numeral, verb, plain label, subjects, planned environment
  quotations.ts     homepage quotation with locus and translation
src/index/composition/
  plates.ts         per-artwork placement in stage units, clip shape, variant (color | ink | paper)
  compositions.ts   per-destination plate, overlay, numeral, word, domain, and the Phase 1A layer parameters
  engineering.tsx   Ruler, CompassAndAvatar, AirfoilStudy, VortexStreet, Perspective, OpenRing, ExplodedAssembly
  art.tsx           ArtDefs (patterns, plate clip paths), Rays, Armillary parts, Arch
  geometry.ts       radial/ellipse ticks, voussoirs, NACA 4-digit sections, spirals, ray fans
  Composition.tsx   controller: lazy plate and overlay mounting, GSAP transitions, parallax
src/index/identity/useAvatar.ts   active avatar (config, overridable by ?avatar=)
src/index/components/Chrome.tsx   Avatar (xs/sm/md/lg, framed), Wordmark, Quotation, …
```

### Plates

A plate is an HTML element positioned in the same square, container-query-sized stage as the Phase 1A layers. Paintings render as `<img srcset sizes>` with a per-artwork tonal adjustment and a bottom chiaroscuro fade. Drawings render as a hidden `<img>` used only to pick the responsive source, plus a div whose `mask-image` is that loaded source and whose background is `--dv-art-line`, so Leonardo's ink becomes theme-coloured linework. Clip shapes are SVG `clipPathUnits="objectBoundingBox"` paths: `skew`, `skew-reverse`, `lunette` (the School of Athens' own arch) and `arch` (the Phase 1A arch opening).

### Lazy loading

Only the plate and overlay for the initial destination are rendered on the server. Others mount the first time their destination is previewed or visited (refs accumulate them during render, so the transition runs once against the new DOM). The initial plate gets `fetchPriority="high"`, which React 19 turns into an SSR image preload; later plates use `low`. The Voltaire avatar is never requested unless `?avatar=voltaire` is present (Playwright-tested). Three.js remains confined to the Studiolo stage chunk.

## Motion additions

Two primitives join `src/index/motion/primitives.ts`; the Phase 1A primitives and route choreography are unchanged.

| Primitive | Effect | Token |
|---|---|---|
| `plateReveal(el, active)` | Incoming plate: `clip-path inset` wipe from the left (manuscript reveal). Outgoing: fade | `slow` 520 ms / `fast` 160 ms, `expo.inOut` |
| `drawLines(paths)` | Stroke-dashoffset drafting of every `[data-draw]` path in the incoming overlay, staggered 25 ms; clears dash props afterwards so dashed styles return | `slow` 520 ms |

Both collapse to instant state changes under reduced motion through the existing duration tokens.

## Layout changes

- Home: signature row (framed `md` avatar + kicker) above the name; disciplines from config; desktop bottom bar fixed at 8.75 rem so the font swap cannot reflow the grid (this removed a 0.11 CLS regression).
- Rail and mobile top bar: wordmark gains the `sm` / `xs` insignia; subtitle shortened to "jad.moe".
- Articles: author byline (insignia + name).
- Projects: spec list gains "Domain" with plain-English labels. Writings: domain names after reading time. Interests: a Domains section with subjects and an honest tally (Philosophia: no projects or essays yet).
- Studiolo pages: domain composition preview, subjects, and the planned environment, labelled as planned.

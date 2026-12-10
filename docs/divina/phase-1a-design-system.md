# Phase 1A design system

The Index visual identity: Neo-Dantesque. Engraved celestial and architectural linework (armillary sphere, ray field, Romanesque arch, a small hooded pilgrim) set against oversized condensed type, diagonal slabs, and a single crimson accent. All artwork is original SVG generated from code; no third-party imagery or Persona assets are used.

## Typography

Three faces, all SIL OFL 1.1, self-hosted from `@fontsource-variable/*` (latin subset, woff2, variable weight axis). Declared in `src/styles/fonts.css`, referenced only through tokens.

| Role | Token | Face | File (latin) | Used for |
|---|---|---|---|---|
| Display | `--dv-font-display` | Big Shoulders Display Variable (100–900) | 35 KB | Name, menu labels, page titles, artifact titles, contact values. Always uppercase. |
| Literary | `--dv-font-serif` | Cormorant Garamond Variable (300–700), roman + italic | 38 + 39 KB | Dante quotation, Pilgrimage invitation, research and writing titles, article headings, leads |
| Technical | `--dv-font-mono` | JetBrains Mono Variable (100–800) | 40 KB | Numerals, annotations, metadata, filters, specs, code |
| Body | `--dv-font-sans` | System UI stack | 0 | Long-form paragraphs and article body, chosen for legibility at small sizes |

Only the display face is preloaded (`scripts/prerender.ts`, `CRITICAL_FONTS`). The others load on first use with `font-display: swap`.

Fluid scale (`src/styles/tokens.css`):

| Token | Value | Use |
|---|---|---|
| `--dv-type-colossal` | `clamp(4.25rem, 10.5vw, 13rem)` | Home name (desktop); mobile uses `min(24vw, 8.5rem, 26svh)` |
| `--dv-type-title` | `clamp(3.25rem, 8vw, 8.5rem)` | Interior page titles |
| `--dv-type-menu` | `clamp(2.5rem, 4.4vw, 5rem)` | Home menu; overridden to `clamp(2rem, 7vh, 3.5rem)` on short desktop viewports |
| `--dv-type-rail` | `clamp(1.6rem, 2.2vw, 2.25rem)` | Interior rail menu |
| `--dv-type-artifact` | `clamp(2rem, 3.6vw, 3.5rem)` | Project titles |
| `--dv-type-section` | `clamp(1.75rem, 2.8vw, 2.75rem)` | Section headings |
| `--dv-type-lead` | `clamp(1.3rem, 1.7vw, 1.75rem)` | Serif leads |
| `--dv-type-annotation` | `0.6875rem`, tracking `0.16em`, uppercase | Mono annotations |

Display line-height is `0.86`; selected menu items skew by `--dv-skew` (−12°) rather than switching to a synthetic italic.

## Colour

Primitive tokens (from the brief, slate lightened from `#82909D` to `#8795A2` for contrast):

| Token | Hex |
|---|---|
| `--dv-ink` | `#11151D` |
| `--dv-ivory` | `#F3EEE7` |
| `--dv-slate` | `#8795A2` |
| `--dv-crimson` | `#D85851` |
| `--dv-burgundy` | `#29171C` |
| `--dv-gold` | `#D4B780` |
| `--dv-charcoal` | `#29261F` |
| `--dv-celestial` | `#A9CBE8` |
| `--dv-midnight` | `#172735` |

Semantic tokens are set per `html[data-theme]` (`index`, `inferno`, `purgatorio`, `paradiso`): `--dv-bg`, `--dv-surface`, `--dv-surface-raised`, `--dv-fg`, `--dv-fg-muted`, `--dv-fg-subtle`, `--dv-accent`, `--dv-accent-strong`, `--dv-accent-ink` (text-safe accent), `--dv-on-accent`, `--dv-slab`, `--dv-invitation`, `--dv-line`, `--dv-line-strong`, `--dv-art-line`, `--dv-border`. Components and SVG classes use only these.

Index roles:

| Role | Token | Value | Contrast on `#11151D` |
|---|---|---|---|
| Text | `--dv-fg` | ivory | 15.8:1 |
| Muted text | `--dv-fg-muted` | `#C9C2B8` | 10.4:1 |
| Annotation | `--dv-fg-subtle` | slate | 6.0:1 (5.6:1 on `--dv-surface`) |
| Accent as text | `--dv-accent-ink` | `#F08A83` | 7.5:1 |
| Accent as fill | `--dv-accent` | crimson | used for slabs, rules, selection; text on it is `--dv-on-accent` (ink), 4.7:1, used only at display sizes |
| Invitation | `--dv-invitation` | gold | 9.5:1 |

Lighthouse accessibility scored 100 on `/`, `/projects.html` and an article at mobile and desktop presets after the fixes recorded in `phase-1a-visual-review.md`.

## Geometry, spacing, layers

- `--dv-skew: -12deg` (selection slabs, invitation, filter underline), `--dv-diagonal: -14deg` (composition slab, curtain, mobile sheet).
- `--dv-space-gutter: clamp(1rem, 3vw, 3rem)`, `--dv-rail-width: clamp(15rem, 19vw, 19rem)`, `--dv-measure: 46rem`, `--dv-measure-wide: 72rem`.
- z-index: `art 1 < raised 10 < header 100 < sheet 500 < curtain 900 < overlay 1000 < skip-link 10000`.
- Breakpoints: `sm 40rem`, `md 48rem`, `lg 64rem` (rail and full-viewport stage start here), `xl 80rem`, `2xl 96rem`. Articles get the side TOC at `90rem`.

## Component architecture

```
src/index/
  composition/   compositions.ts (data), geometry.ts (pure), art.tsx (SVG fragments), Composition.tsx (controller), composition.css
  menu/          items.ts (data), KineticMenu.tsx (engine), menu.css
  motion/        primitives.ts (GSAP primitives), RouteTransitions.tsx (controller hooks + curtain)
  layout/        InteriorFrame.tsx, home.css, interior.css, pages.css
  components/    Chrome.tsx (Wordmark, SecondaryNav, PilgrimageInvitation, SocialLinks, MotionControl, Quotation), ProjectCard, PageHeader, CopyEmail, ExternalLink, Inline
  pages/         one component per section
```

- **Composition** is one system with per-section parameters, not five scenes. `COMPOSITIONS` maps each key (`home`, `about`, `projects`, `research`, `writing`, `contact`, `interests`, `reports`, `post`, `not-found`) to sphere placement, ring twist, ray opacity/rotation, arch offset/opacity, slab offset, glyph, numeral, word and caption. Glyph layers: About (duotone portrait in a skewed frame, lazy-mounted), Projects (blueprint grid, projected icosahedron, dimension line), Research (equations drawn from the essays, epicycles), Writings (illuminated initial, ruled manuscript, *Incipit Comedia Dantis Alagherii*), Contact (open ring). The same composition renders full-bleed on Home (`variant="stage"`, with pointer parallax) and as a masked header band on interior pages (`variant="header"`, reduced intensity on articles).
- **KineticMenu** has three variants: `stage` (Home, with a readout line), `rail` (interior desktop), `sheet` (interior mobile, inside a `<details>` disclosure). Same items, same engine.
- **Home**: full-viewport grid (menu | identity, art behind on the right with a diagonal mask), bottom bar (quotation, email + résumé + Discord, Pilgrimage invitation), then a "Dossier" band with the homepage intro and three featured artifacts so recruiters get facts without scrolling far.
- **Interior frame**: sticky rail (wordmark, menu, secondary links, invitation, socials, motion control) at `lg+`; sticky top bar with a disclosure menu below.
- **Pages**: Projects as a catalogue of artifacts (index number, title, description, details, links, spec list with status / field / stack); Research as numbered treatise sections with an apparatus row (artifact link, PDF); About as Roman-numbered chapters; Writings as a codex (folio, serif title, date, reading time); Contact as large channel rows; Interests as a two-column studia grid; Reports as a pending note.

## Interaction states

| Element | Rest | Hover / focus | Active route | Pressed |
|---|---|---|---|---|
| Menu item | ivory display label, mono numeral | crimson slab wipes in (scaleX), label skews −12° and inverts to ink, composition switches, readout updates | slab shown, diamond marker after label, `aria-current="page"` | native link activation |
| Secondary link | mono, muted | ivory + crimson underline | same as hover + `aria-current` | — |
| Invitation | gold outline parallelogram | fills gold, text to ink, shifts 0.25rem, arrow advances | — | — |
| Filter | mono, muted | skewed crimson underline | underline + ivory, `aria-current="true"` | — |
| Artifact | hairline top rule | crimson rule draws across | — | — |
| Focus ring | — | 2px `--dv-focus` (#F2D27A) outline, 3px offset, on every focusable | — | — |

Hover is never required: on touch devices the first tap navigates and the composition follows the route.

## Accessibility decisions

- Menu items are real `<a href>` links. Numerals, slabs and readout are `aria-hidden`; accessible names are the plain labels.
- Arrow keys, Home and End move focus inside a menu; all items remain in the tab order (no roving tabindex, so there is no trap and no hidden stop). Space activates, like Enter.
- The entire composition, curtain and decorative SVGs are `aria-hidden`. A test asserts no SVG is exposed to the accessibility tree.
- One `h1` per page; projects use `h2` on the Projects page and `h3` inside the Home dossier.
- The mobile menu uses `<details>/<summary>`, so it opens without JavaScript; Escape closes it and returns focus to the summary.
- Wordmark name is "Jad Assaf (home)" with the visible text first (WCAG 2.5.3 label in name).
- Reduced motion: every duration token collapses to `0ms`, controller hooks skip, parallax is not attached. A "Motion" select (System / Reduced / Full) overrides the system preference and persists in `localStorage`.

## Performance impact

See `phase-1a-visual-review.md` § Performance for the full comparison with Phase 0.

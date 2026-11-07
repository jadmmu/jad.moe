# Phase 1A visual review

All findings below come from rendered output: Playwright Chromium screenshots of the production build served by `scripts/serve.ts`, captured with `scripts/screenshots.ts`, plus the in-app browser for spot checks. Screenshots are in `docs/divina/screenshots/phase-1a/` (JPEG, 82% quality).

```bash
pnpm build && pnpm preview
```

```bash
node scripts/screenshots.ts http://localhost:4173 docs/divina/screenshots/phase-1a
```

## Required captures

| # | State | File |
|---|---|---|
| 1 | Default homepage, 1440×900 | `01-home-1440.jpg` |
| 1 | Default homepage, 1920×1080 | `01-home-1920.jpg` |
| 2 | Homepage, PROJECTS selected | `02-home-projects-1440.jpg` |
| 3 | Homepage, RESEARCH selected | `03-home-research-1440.jpg` |
| 4 | Projects page | `04-projects-1440.jpg`, `04b-projects-full-1440.jpg` |
| 5 | Research page | `05-research-1440.jpg` |
| 6 | Mobile homepage, 390×844 | `07-home-390.jpg`, `07b-home-390-full.jpg` |
| 7 | Mobile navigation open | `08-mobile-menu-390.jpg` |

Additional: About, Writings and Contact selections on Home (`03b`–`03d`), About, Writings, article and Contact pages (`05b`–`05e`), tablet 768×1024 (`06`, `06b`), mobile Projects (`08b`), landscape 844×390 (`09`).

## Refinement passes

Each row is a defect seen in a screenshot, the cause, and the change. All were re-captured and re-inspected after the fix.

| Pass | Finding | Cause | Fix |
|---|---|---|---|
| 1 | Figure caption collided with the Pilgrimage invitation | Caption anchored bottom-right | Moved to top-right under secondary nav; hidden below `lg` |
| 1 | Arch and pilgrim hidden under the name and bottom bar | Arch drawn at the bottom-left of the art box | Arch group translated up-right so the pilgrim stands under the arch beneath the sphere; pilgrim mirrored to face the sphere |
| 1 | Vertical outlined word read as stray rectangles | 1px stroke in `--dv-line-strong` lost against rays | Stroke 1.5px in `--dv-fg-subtle`, size reduced |
| 1 | Large void between menu and name at 1920 | Menu column 31% | Column 26% |
| 2 | Sphere flew off-centre on hover | GSAP `svgOrigin` is in parent coordinates | Replaced with attribute-string tweens, later with composited CSS-variable layers |
| 2 | Glyphs overlapped the bottom bar and CTA | Glyph art in the lower 25% of the viewBox | All glyphs lifted 170 units |
| 3 | Menu metadata collided with "Index of the works of" on RESEARCH | Metadata positioned right of the label | Metadata moved to a readout line under the menu |
| 3 | Research equations cropped at the top edge | Left-margin equations placed above the visible slice | Repositioned; hidden in the compact header variant |
| 3 | ∇ rendered as a "7"-like glyph in Cormorant | Glyph outside the latin subset | Equation rewritten as `div u = 0` |
| 3 | Writings glyph repeated the homepage quotation | Same verse used twice | Replaced with the manuscript incipit *Incipit Comedia Dantis Alagherii* |
| 4 | Mobile: menu rendered above the name, over the art | DOM order | `order` sets identity before menu below `lg`; art band 60svh |
| 4 | Mobile: caption overlapped secondary links | — | Caption hidden below `lg` |
| 4 | Landscape phone: name taller than viewport | Width-only clamp | `min(24vw, 8.5rem, 26svh)` |
| 5 | Article title and TOC drawn over dense linework | Same art intensity as section pages | `data-intensity="low"` on articles (narrower, 32% opacity); TOC gets a solid surface |
| 5 | Header art ran into the filter row and first artifact on Projects | 68svh band | 54svh band, earlier diagonal cut |
| 6 | Contact email shown in uppercase display face; Copy button inherited display face | Channel row uppercase | Email in mono, original case; Copy button forced to mono |
| 7 | Lighthouse contrast failure: mobile menu numerals over the crimson stripe (2.36:1) | Menu overlapped the art band; numerals in slate | Art band shortened; numerals in `--dv-fg-muted` |
| 7 | Lighthouse label-in-name failure on the wordmark | `aria-label` replaced visible text | Visible "Jad Assaf" + hidden "(home)", sub-label `aria-hidden` |

## Final assessment by viewport

- **1440×900**: Asymmetric three-zone composition (menu, colossal name, engraved sphere and arch) reads clearly. Selection states change the art meaningfully without changing layout. Interior pages share rail, typography, numerals and art band; layouts differ per content type.
- **1920×1080**: Same composition scales; negative space between menu and name is intentional and balanced by the name's overlap into the art.
- **768×1024**: Uses the mobile composition (single column, art band, name overlapping the band's base). Interior pages use the top bar + sheet. Projects specs stack under the body.
- **390×844**: Distinct composition: art band, name, disciplines, full-size menu with 44px+ targets, readout, quotation, contact, invitation, then the dossier. No horizontal overflow (tested at 360, 390, 768, 1024, 1440).
- **844×390 landscape**: Name capped by viewport height; content scrolls. Functional; the least refined layout.

## Performance (Phase 0 → Phase 1A)

Sizes from `scripts/measure.ts` (gzip level 9; "images" includes the preloaded font).

| `/` | Phase 0 | Phase 1A | Δ |
|---|---|---|---|
| HTML | 2.0 KB | 7.9 KB | +5.9 KB (inline SVG art) |
| JS (entry) | 91.6 KB | 127.9 KB | +36.3 KB (GSAP core ≈ 27 KB, menu, composition, motion) |
| CSS | 4.6 KB | 10.4 KB | +5.8 KB |
| Fonts | 0 | 149 KB over 4 files on Home; 35 KB preloaded | new |
| `jadpfp.jpg` on Home | 49 KB | 0 (loaded only when About is selected) | −49 KB |
| Three.js on Index | not loaded | not loaded (asserted) | — |
| `PilgrimageRoot` chunk | 27.9 KB | 1.2 KB (GSAP moved to entry) | −26.7 KB |
| `RealmStage` chunk | 234.3 KB | 234.3 KB | 0 |

Lighthouse 12.8.2, localhost with gzip:

| Page | Preset | Phase 0 perf | Phase 1A perf | A11y | FCP / LCP (1A) | CLS (1A) |
|---|---|---|---|---|---|---|
| `/` | mobile | 95 | 93 | 100 | 2.4 s / 2.6 s | 0 |
| `/projects.html` | mobile | 96 | 84 | 100 | 2.4 s / 3.9 s | 0.005 |
| SSA article | mobile | 91 | 76 | 100 | 3.0 s / 4.5 s | 0.018 |
| `/` | desktop | 100 | 99 | 100 | 0.6 s / 0.8 s | 0.001 |
| `/projects.html` | desktop | 100 | 99 | 100 | 0.6 s / 0.8 s | 0.001 |
| SSA article | desktop | 100 | 99 | 100 | 0.7 s / 0.8 s | 0.001 |

The mobile regression is mostly web fonts: Lighthouse's simulated Slow 4G counts the high-priority font requests on the FCP path (A/B on Projects: removing the preload made FCP 0.2–0.3 s worse, not better, so the cost is the fonts themselves). Collapsing per-line SVG elements into one path per stroke weight cut the Home DOM from 748 to 327 nodes and raised Home mobile from 84 to 93.

Frame timing (`scripts/profile.ts`, 1440×900, Playwright Chromium):

| Measurement | Headed (GPU), 1× CPU | Headed, 4× CPU | Headless (software compositor), 1× |
|---|---|---|---|
| Menu hover sweep | 138 fps avg, p95 7 ms | 83 fps avg, p95 21 ms | 40 fps avg, p95 33 ms |
| Hover → second frame | 10 ms | 52 ms | 35 ms |
| Home → Projects (frame transition) | settled 606 ms, p95 14 ms | settled 731 ms, p95 77 ms | — |
| Projects → Research (content transition) | settled 584 ms, p95 14 ms | settled 720 ms, p95 49 ms | 60 fps |
| CLS on load | 0.0013 | — | — |

The headed runs used this machine's GPU and high-refresh display; 60 fps menu interaction holds with margin at 1× and on average at 4× CPU. The headless column is a lower bound from software compositing and is not representative of a desktop browser.

## Remaining visual limitations

- Landscape phones get a functional but plain stacked layout.
- The portrait in the About glyph is the existing avatar with a duotone filter; there is no commissioned illustration.
- The outlined vertical section word is partly hidden behind rays at some widths; it is decorative and aria-hidden.
- Composition parameters are hand-tuned for 16:10 and 16:9; ultrawide (21:9) was not reviewed.
- Article pages still render KaTeX and Shiki HTML as delivered by Phase 0; only typography and spacing around them changed.
- Light theme does not exist.
- No visual regression baseline is stored for automated diffing; screenshots are review artifacts only.
- Safari and Firefox were not inspected (`@property`, container query units and `svh` are supported in current versions of both, but rendering was not checked).

# INGENIUM art direction

Working name for the Phase 1R direction. The public identity stays **Jad Assaf — jad.moe**. INGENIUM appears once on the site, as the outlined vertical word on the homepage composition.

## Thesis

Philosophy, engineering, mathematics and art as one tradition of understanding and making. The Renaissance is the reference because its practitioners did not separate those roles; Leonardo's notebooks put flight, water, machines and geometry on the same sheet. The site should read as the archive of someone who studies how things are and builds things within them, without claiming credentials or results that do not exist.

## What stayed from Phase 1A

The interface is unchanged in structure and feel: oversized Big Shoulders display type, the staggered JAD / ASSAF name, crimson diagonal stripe and burgundy slab, skewed menu selection slabs, numbered menu, readout line, rail and mobile sheet, curtain and content transitions, composited composition layers, reduced-motion behaviour. The Persona influence now lives only in motion, composition and typographic confidence; the thematic content comes from the artwork.

## What changed

| Phase 1A (DIVINA) | Phase 1R (INGENIUM) |
|---|---|
| One armillary sphere re-posed per section | A distinct historical work per destination; the armillary is a small emblem on Home and the Scientia sign on Research |
| Original SVG arch with Dante's pilgrim | Arch kept, now framing Zurbarán's Saint Francis on Contact; pilgrim removed |
| Glyphs (blueprint, equations, illuminated N) | Engineering overlays tied to the artwork (airfoil over Leonardo's birds, vortex street under his water studies, perspective construction over Raphael, compass construction on Ribera's sheet, exploded assembly under the Codex Atlanticus) |
| Rei Ayanami avatar (`jadpfp.jpg`) | Engels' sketch of Max Stirner as an angled insignia; Voltaire as a configurable alternate |
| Dante quotation | Leonardo, *La meccanica è il paradiso delle scienze matematiche* |
| Mathematics / Physics / Engineering | Philosophy / Engineering / Natural Science (the B.S. in Mathematics stays as fact in the intro and About) |
| Inferno, Purgatorio, Paradiso | Philosophia, Mechanica, Scientia (legacy URLs preserved) |
| "Enter the Pilgrimage" | "Enter the Studiolo", after the Renaissance study room of instruments, books and intarsia |
| Blue-black ground, gold invitation | Carbon ground, brass invitation, cool Prussian-derived line for engineering |

## Destination mapping

| Destination | Artwork | Why this work | Engineering overlay | Domain label |
|---|---|---|---|---|
| Home | Velázquez, *Apollo in the Forge of Vulcan* | Apollo walks into a working forge; knowledge and craft in one room. The Phase 1A rays now radiate from Apollo's painted halo. | Ruler along the plate edge; small armillary in the dark field | — |
| About | Ribera, *Archimedes* | A scholar writing, holding a sheet of geometric figures | Compass construction drawn on his sheet; Stirner insignia in the angled paper panel | I · Philosophia |
| Projects | Leonardo, *Codex on the Flight of Birds* | Bird-flight studies | NACA 2412 section at 6° drawn across the page, with chord, camber line and schematic streamlines | II · Mechanica |
| Research | Leonardo, RCIN 912579 | A seated man contemplating beside turbulent-water studies; observation and fluid motion on one sheet | Kármán vortex street (h/a ≈ 0.28), small armillary | III · Scientia |
| Writings, articles | Raphael, *The School of Athens* | Philosophical gathering in constructed perspective | Orthogonals converging on the vanishing point between Plato and Aristotle | I · Philosophia |
| Contact | Zurbarán, *Saint Francis in Meditation* | Solitude, restraint, a single figure in darkness | The arch as a cell; an open ring | — |
| Reports | Leonardo, Codex Atlanticus f. 1069 r. | Water-raising machines | Exploded assembly (shaft, bearing, gear, hub, nut) | II · Mechanica |
| 404 | Botticelli, *Chart of Hell* | A deliberate trace of the DIVINA lineage for the lost visitor | — | — |

Artwork changes only on navigation intent (hover, focus, route). There is no rotation or random selection.

## Engineering visual language

- Overlays are drawn in a cool line colour (`--dv-engineering`, Prussian-derived `#9CC0DA`) so they read as a different hand from the ivory historical linework.
- Every overlay states what it is: "Streamlines schematic · not computed", "Kármán vortex street · h/a ≈ 0.28 · schematic, not simulated", "Exploded assembly · … · schematic". No illustration is presented as a result.
- Geometry is real where it can be: the airfoil is a NACA 2412 section generated from the standard four-digit thickness and camber equations (closed trailing edge, 60 cosine-spaced stations) and is unit-tested for 12% thickness and 2% camber; the vortex spacing ratio is von Kármán's 0.281. Streamlines and wake boundaries are drawn, not solved.
- `src/index/composition/engineering.tsx` keeps each overlay as an isolated SVG fragment in stage coordinates. A real simulation output (for example an exported streamline set or vorticity contour from AQUADESIC) can replace an overlay by returning different paths from the same component without touching the composition engine.

## Avatar treatment

- Line art is converted to an alpha mask once, then tinted by CSS (`background: currentColor; mask: …`). That gives both treatments from one file: ink lines on the ivory angled panel (light) and ivory lines on the carbon rail (dark).
- Presentation keeps the Phase 1A angled frame: skewed parallelogram, paper ground, crimson left edge. No circles, glow or metallic effects; the drawing is never distorted (aspect ratio comes from the identity config).
- Sizes: `xs` 2.1 rem (mobile top bar, article byline), `sm` 3.4 rem (rail wordmark), `md` 5.75 rem framed (homepage signature), and the larger panel inside the About composition.
- Favicon: at 32 px the sketch is not recognizable (tested with stroke dilation), so the existing `tabicon.png` (a mathematical curve, which fits Scientia) stays. The Stirner drawing is used for the 180 px Apple touch icon, where it reads.
- One switch: `identity.avatar` in `src/content/identity.ts`. `?avatar=voltaire` swaps it client-side for comparison.

## Restraint rules applied

One Latin word per screen at most (the outlined section word), plus domain names, always paired with plain English. No fake aging, scratches or glows. Paintings are not given a shared sepia filter; each has its own brightness adjustment or none. No continuous animation; the composition is still until the visitor acts.

## Explorations

Two homepage directions were built on the same components and compared in `visual-review.md`: A (Renaissance Atelier, a bright paper plate of the Codex Atlanticus with blue drafting) and B (Philosophical Observatory, chiaroscuro painting in the slab with celestial geometry). B was chosen as the base; A's cool technical drafting became the engineering language across all states.

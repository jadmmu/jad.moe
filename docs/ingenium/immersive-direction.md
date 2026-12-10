# Immersive direction: the Studiolo

The optional immersive experience is renamed from the Pilgrimage to the Studiolo, after the Renaissance study room (Federico da Montefeltro's at Urbino is the canonical example) whose intarsia panels show books, instruments, armillary spheres and tools side by side. Its three rooms are the three domains.

## Migration from the Dante realms

| Phase 0 / 1A | Phase 1R | Route | Legacy route (still served) |
|---|---|---|---|
| The Pilgrimage | The Studiolo | `/studiolo.html` | `/pilgrimage.html` |
| Inferno | I · Philosophia, *to question* | `/studiolo/philosophia.html` | `/pilgrimage/inferno.html` |
| Purgatorio | II · Mechanica, *to create* | `/studiolo/mechanica.html` | `/pilgrimage/purgatorio.html` |
| Paradiso | III · Scientia, *to understand* | `/studiolo/scientia.html` | `/pilgrimage/paradiso.html` |

Implementation:

- `src/content/domains.ts` owns `DOMAINS`; `src/app/routes.ts` re-exports it. `Destination` is `{ kind: 'pilgrimage'; domain }` (the internal kind name, the `src/pilgrimage/` folder and the `RealmStage` chunk name are kept to avoid churn in tests and chunk-based assertions).
- `resolvePath` accepts both `/studiolo/<domain>` and the legacy `/pilgrimage/<realm>` (looked up in a `Map`, so `/pilgrimage/toString` is a 404). `pathFor` always returns the new URL.
- The prerender writes the canonical files and, from `LEGACY_ALIASES`, the four legacy files, each with `<link rel="canonical">` pointing to the new URL. Tested in `tests/e2e/ingenium.spec.ts`.
- Themes `inferno/purgatorio/paradiso` were replaced by `philosophia/mechanica/scientia` tokens.
- Unchanged: lazy `PilgrimageRoot` chunk, client-only `RealmStage` (three.js, R3F, drei) gated on WebGL2, no WebGL during Index browsing (tested).

## What exists now

Each Studiolo page renders the domain's name, verb, subjects, and its planned environment marked "Planned environment", over a preview built from the Index composition system (Philosophia: Raphael with perspective construction; Mechanica: Velázquez's forge; Scientia: Leonardo's water studies with the armillary and vortex street). The WebGL stage is still the empty Phase 0 canvas. No 3D environment has been built.

## Proposed environments

### I · Philosophia: a classical study

A monumental room after Raphael's Stanza della Segnatura and the depth of Zurbarán's interiors: barrel vault, a single high light source, books and a writing desk. Reserved reference: Rembrandt's *Philosopher in Meditation* (1632) for the window light falling across a dark interior and the spiral stair as a vertical path (see `docs/ingenium/artwork-manifest.md`, “Reserved, not shipped”).

- Content: essays and future philosophy writing; Interests' Philosophia subjects. Today there are no philosophy essays, so the room should open with that stated, not with placeholder text.
- Interaction: the vanishing-point construction from the Philosophia preview becomes the camera rig; selecting an essay dollies toward the desk.
- Rendering: baked lighting, one shadowed key light, low-poly architecture with painted textures derived from the School of Athens plate; no real-time GI.

### II · Mechanica: the workshop

The forge of Velázquez rebuilt as a Renaissance workshop in which contemporary instruments gradually appear: a wind-tunnel test section, an airfoil on a sting, a flow-visualisation screen.

- Content: Projects (AQUADESIC, haskompile, murasaki-cc, the kernel driver, dots-figs) as objects on benches; Reports when they exist.
- Engineering: the 2D overlays (NACA section, exploded assembly) become 3D props. AQUADESIC's own particle output, if exported, can drive the flow screen; until then it must be labelled illustrative.
- Rendering: instanced props, a particle system budgeted below 20k points, demand-driven frameloop.

### III · Scientia: the observatory

A celestial observatory: armillary sphere at full scale (the Phase 1A model becomes geometry), astronomical charts, and a computational wall where mathematical work is displayed.

- Content: Research, the Mathematical Menagerie, phi's formal verification write-ups.
- Interaction: rotating the armillary reveals research entries on its rings; the Besov-norm analyzer's real output (dyadic shells, norms) can be plotted on the wall when available.
- Rendering: line geometry (`LineSegments2`) for rings and charts; no textures beyond the Leonardo ink masks.

## Constraints carried forward

Each room must keep a readable HTML layer with all content and an exit to the Index; WebGL stays decoration over that layer. Per-room assets load only on entry. Reduced motion disables camera moves. Any simulation imagery is either a genuine exported result with its parameters stated, or labelled schematic.

# Phase 1A animation contracts

GSAP 3.15 is the only animation engine. `@gsap/react` `useGSAP` scopes every component-owned timeline so it reverts on unmount. CSS transitions are used only for local hover states (colour, small transforms) and read the same duration tokens.

## Primitives (`src/index/motion/primitives.ts`)

All primitives take elements or selectors, return the GSAP animation, read durations from CSS tokens at call time, and animate only `transform`, `opacity`/`visibility` (`autoAlpha`), `clip-path`, or registered custom properties that feed `transform`.

| Primitive | Effect | Duration token | Ease |
|---|---|---|---|
| `textEntrance(targets)` | `autoAlpha 0→1`, `y 26→0`, `skewY 1.5→0`, stagger 35 ms, clears props | `route-in` 340 ms | `expo.out` |
| `menuSelect(prev, next)` | previous slab `scaleX→0` (origin right), next slab `scaleX 0→1` (origin left) | `hover` 190 ms | `power3.out` |
| `panelReveal(targets, from)` | `clip-path inset` wipe | `slow` 520 ms | `expo.inOut` |
| `maskWipe(curtain, 'cover' \| 'reveal')` | skewed curtain `xPercent −115→0` / `0→115` | `route-out` 220 ms / `route-in` 340 ms | `power2.in` / `expo.out` |
| `contentExit(targets)` | `autoAlpha→0`, `x→−28` | `route-out` 220 ms | `power2.in` |
| `contentEnter(targets)` | `autoAlpha 0→1`, `x 28→0`, clears props | `route-in` 340 ms | `expo.out` |
| `geometryShift(el, vars)` | composition layer move; sets `will-change` only for the tween's lifetime | `composition` 700 ms | `expo.inOut` |
| `parallax(layers)` | `quickTo` x/y per depth (8 / 18 / 30 px) | 0.9 s follow | `power3.out` |
| `settle(targets)` | kill tweens and clear transition props | — | — |

`duration()` returns 0 when the token is `0ms`, so every primitive degrades to an instant state change under reduced motion without separate code paths.

## Route transitions (`RouteTransitions.tsx`)

Registered once in the Shell through the Phase 0 controller contract (`useNavigation().onLeave/onEnter`). No other code calls `navigate()` for destination changes.

| From → to | Kind | Leave | Enter | Total |
|---|---|---|---|---|
| Home ↔ interior, Index ↔ Pilgrimage | `frame` | curtain cover (220 ms) | wait for route commit, curtain reveal (340 ms) ∥ `textEntrance('[data-reveal]')` at +80 ms | ~560–650 ms measured |
| Interior ↔ interior | `content` | `contentExit('[data-route-content]')` (220 ms); rail and art stay | `contentEnter` ∥ `textEntrance` at +40 ms | ~580–610 ms measured |

Route-commit synchronisation: the enter hook awaits `routeCommitted(path, signal)` (`src/app/navigation/routeSignal.ts`), resolved by a layout effect in the Shell when `location.pathname` matches, with a 400 ms fallback. This guarantees the enter animation targets the new DOM.

### Interruption rules

| Event | Result |
|---|---|
| Second click while leaving | Controller aborts the first (`superseded`); its tween is killed through the `AbortSignal`; the new leave animates from the current state |
| Same destination clicked twice | Controller returns the in-flight promise; no second animation |
| Back/forward during leave | Controller cancels; store goes `idle`; `RouteTransitions` kills the running animation, calls `settle()` on content and reveal targets, and hides the curtain |
| Unmount | Hook unregistration and `running.kill()` in the effect cleanup |
| Hook throws | Controller logs and navigates anyway |
| Reduced motion | Hooks return immediately; commit is synchronous with the click |

Invariant: whenever the store's transition phase returns to `idle`, `[data-route-content]` and `[data-reveal]` have no inline opacity, visibility or transform, and the curtain is hidden. `tests/e2e/index-menu.spec.ts` checks this after normal, rapid, interrupted, and back/forward navigation.

## Composition (`Composition.tsx`)

- Driven by `previewSection ?? routeKey`. `previewSection` is transient Zustand state set by menu hover/focus and cleared on pointer leave, blur out of the menu, and every route commit.
- Each object is its own absolutely positioned layer inside a square, container-query-sized stage (`width: max(100cqw, 100cqh)`, equivalent to SVG `slice`). Layer transforms are `translate(var(--tx)%, var(--ty)%) rotate(var(--rot)deg) scale(var(--s))`; the variables are registered with `@property { inherits: false }`, so tweening them recalculates one element and the transform is composited without repainting SVG. Values come from `layerVars(config)`.
- On key change: five layer tweens (`geometryShift`), glyph crossfade (out over `fast`, in over `slow` after `fast` delay), and a `textEntrance` on the outlined word and caption.
- The first render applies the initial key's variables inline (SSR-correct) and skips animation.
- Parallax attaches only for `variant="stage"`, `(pointer: fine)`, and motion enabled.

## Menu (`KineticMenu.tsx`)

- `indicated = previewSection (if in this menu) ?? active route section`.
- `useGSAP` on `indicated`: `menuSelect(prev, next)` plus readout `fromTo` (`autoAlpha`, `x −14→0`, `hover` duration, 30 ms stagger).
- Slab inline `scaleX` is set only from the initial indicated item; afterwards GSAP owns it, so React re-renders never fight the tween.
- Label skew/colour and numeral colour are CSS transitions keyed on `[data-indicated]`.

## Timings summary

| Interaction | Target from brief | Implemented |
|---|---|---|
| Hover feedback | 150–250 ms | 190 ms slab, 190 ms label; composition follows over 700 ms |
| Selection to settled destination | 450–650 ms | 560 ms tokens; 584–659 ms measured at 1× CPU, 630–800 ms at 4× |
| Full-screen loading animation | none | none; the curtain covers only the swap |

## What is deliberately not animated

Body text, lists and tables after entry; scrolling; the rail on interior-to-interior navigation; anything continuously on idle (the composition is static until input).

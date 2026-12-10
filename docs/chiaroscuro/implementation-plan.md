# Chiaroscuro: implementation plan

Branch `feature/chiaroscuro`, from `7f942e2` (the four homepage studies). Rejected studies are preserved at tag `archive/homepage-studies`; `checkpoint/ingenium-1r` holds the prior INGENIUM index.

## Audit

| Area | State | Decision |
|---|---|---|
| Routing, controller, prerender, RSS, legacy aliases | Production-ready, tested | Keep. Add project detail routes, sitemap.xml, robots.txt, og:image. |
| `KineticMenu` (keyboard, preview store, slab tween) | Production-ready | Keep the engine. Restyle; add `masthead` variant; touch pre-selection. |
| `RouteTransitions` (curtain, content exit/enter, abort) | Production-ready | Keep the choreography. Replace the crimson diagonal curtain with a dark field and a lit edge. |
| `Composition` engine (plates, armillary, NACA, Kármán) | Used by the Phase 1A index and the Studiolo | Keep for the Studiolo only. Index pages move to the scene system. |
| `studies/` | Four parallel homepage implementations behind `?study=` | Promote Chiaroscuro to `pages/Home.tsx` and `scene/`; delete the rest and the `?study=`/`?direction=` switches. |
| `StudyArt` | One reveal per study, shared position, fade-out with delay (can hide a re-selected plate) | Replace with `Scene`: per-artwork authored spec, `killTweensOf` before every tween. |
| Interior frame (left rail, slanted art header) | Phase 1A visual language | Replace with a masthead, chapter-specific compositions and a colophon footer. |
| `pages.css` (782 lines), `home.css` | Phase 1A | Replace with `chapters.css`, new `home.css`. |
| Fraunces | Only used by the Ivory study | Remove dependency. |
| Projects | No detail pages | Add `/projects/<id>.html`. |
| Research | Two entries, no stage distinction | Add `stage`; add the Menagerie line from existing project content. |
| Sitemap, robots, og:image | Missing | Generate in prerender. |
| Critical font preload | Big Shoulders | Cormorant (the homepage name). |

## Scene system

`src/index/scene/specs.ts` holds one `SceneSpec` per artwork appearance: desktop and mobile focal point, scale, tone filter, edge mask, reveal. `Scene` (reactive, homepage) and `Plate` (static, chapters) render the same spec through `ArtworkImage`. Specs mount on first intent; only the home spec loads initially.

Reveal grammar: the outgoing work dims (opacity, `fast`); the incoming one lights up (opacity plus slight scale settle, `slow`). Ink drawings draw in with a left-to-right clip instead. Every switch kills in-flight tweens on all plates first, so rapid movement never leaves a stale or hidden plate.

## Chapters

| Chapter | Direction | Composition |
|---|---|---|
| I About | the scholar | Text column left; Ribera portrait right, sticky, dissolving left. |
| II Projects | the workshop | Low forge band; ledger index with filter; detail pages without artwork. |
| III Research | the manuscript | Leonardo water studies as lit line; stage-labelled lines of inquiry; captioned schematic figure. |
| IV Writings | the library | Caravaggio band (*Saint Jerome Writing*); essays grouped by year; quiet article pages. |
| V Contact | correspondence | Zurbarán hands; address as the subject; channel list. |

Interests and Reports are appendices of Chapter III and share its treatment.

## Validation

Viewports 320, 390, 430, 768, 1024, 1440, 1920. Unit, e2e, dist verification, overflow, console errors, contrast, Lighthouse, screenshot review.

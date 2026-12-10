# INGENIUM visual review

All findings come from rendered output: Playwright Chromium screenshots of the production build served by `scripts/serve.ts`. Screenshots are in `docs/ingenium/screenshots/` (JPEG 82%), captured with:

```bash
node scripts/screenshots.ts http://localhost:4173 docs/ingenium/screenshots
```

## Captures

| State | File |
|---|---|
| Exploration A, Renaissance Atelier | `A-home-atelier-1440.jpg` |
| Exploration B, Philosophical Observatory | `B-home-observatory-1440.jpg` |
| Final homepage at 1920×1080, 1440×900, 1280×720 | `01-home-1920.jpg`, `01-home-1440.jpg`, `01-home-1280x720.jpg` |
| Home with Projects / Research / Writings / About / Contact selected | `02-home-projects-1440.jpg`, `03-home-research-1440.jpg`, `03b-home-writings-1440.jpg`, `03c-home-about-1440.jpg`, `03d-home-contact-1440.jpg` |
| About, Projects, Research, article | `04-about-1440.jpg`, `05-projects-1440.jpg`, `06-research-1440.jpg`, `07-article-1440.jpg` |
| Writings, Contact, Reports, 404 | `07b`–`07e` |
| Tablet 768×1024 (home, projects) | `08-home-768.jpg`, `08b-projects-768.jpg` |
| Mobile 390×844 (home, full home, menu open) | `09-home-390.jpg`, `09b-home-390-full.jpg`, `09c-mobile-menu-390.jpg` |
| Avatar comparison | `10-avatar-stirner-1440.jpg` (About, Stirner), `10b-avatar-voltaire-1440.jpg` (About, Voltaire), `10c-avatar-voltaire-home-1440.jpg` (Home, Voltaire); `01-home-1440.jpg` is Home with Stirner |
| Studiolo · Mechanica preview | `11-studiolo-1440.jpg` |

## A versus B

Both directions use the same Home component, menu, transitions and composition engine; only the composition key differs (`home-atelier` vs `home`), selected with `?direction=atelier`.

| | A, Renaissance Atelier | B, Philosophical Observatory |
|---|---|---|
| Plate | Codex Atlanticus f. 1069 r. on its own paper, large, skewed | Velázquez, *Forge of Vulcan*, inside the burgundy slab |
| Engineering | Exploded assembly in Prussian blue below the sheet | Ruler on the plate edge, Phase 1A rays from Apollo's halo, small armillary |
| Strengths | The blue drafting against ivory paper is the clearest "engineering" signal of either | Chiaroscuro sits naturally in the dark interface; the crimson diagonal cuts across the painting the way Phase 1A cut across the sphere; Apollo-in-the-forge states the thesis in one image |
| Problems | The bright paper rectangle overpowers the name, overlaps the secondary links and caption, and reads as an image pasted onto the UI, which the brief warns against | Less explicitly technical on its own |

Decision: B as the homepage, with A's cool drafting language carried into every other state (airfoil, vortex street, perspective construction, compass construction, exploded assembly). Paper survives only in the small angled avatar panel.

## Refinement passes

Each finding was seen in a screenshot, fixed, rebuilt and re-captured.

| Finding | Cause | Fix |
|---|---|---|
| Armillary rendered as a solid black disc (Home, Research) | A CSS clean-up removed the `fill: none` rule shared by the line classes | Rule restored |
| Airfoil label clipped and second label over the "Index of the works of" kicker | Airfoil placed left of the plate, under the art mask's diagonal | Airfoil moved onto the lower edge of Leonardo's bird page (the modern section drawn over the historical studies); labels right-aligned below |
| "α = 6°" rendered as "A = 6°" | Uppercase transform maps α to Α | Label reads "AoA = 6°" |
| Domain and artwork credit ran together in the caption | No separator | Rule between domain and credit |
| "Horizon · vanishing point" ran off the right edge | End-anchored at the plate edge | Start-anchored at the left |
| Engels/Stirner credit clipped; thin white border on the Ribera plate | Panel too far right; scan border in the source | Panel moved, credit on two lines; Ribera re-cropped 1.4% |
| Projects header lost the airfoil, Research header showed a stray armillary arc | Header band crops stage left/top | Airfoil moved onto the plate; sphere hidden in the header variant |
| Small armillary read as a watermark over the painting (1920) | Placed over the plate | Moved into the dark field beside the rays |
| Studiolo pages were bare text | No preview | Domain composition preview, subjects, labelled planned environment |
| Desktop Home CLS 0.115 (Phase 1A: 0.001) | Leonardo quotation wraps one line more in the fallback serif; the bottom bar shrinks when Cormorant loads and the grid shifts the name and menu | Desktop bottom bar fixed at 8.75 rem; CLS 0.016 |
| Article title and TOC fought the art (carried from Phase 1A) | — | Low-intensity art on articles retained |

## Avatar comparison

- **Stirner (active).** The Engels sketch's open, wiry line holds at every size used (2.1 rem to the About panel) and reads as a personal mark rather than a portrait. The cigar smoke curl gives the silhouette a distinctive shape. It stays recognizable in the rail at 3.4 rem.
- **Voltaire (alternate).** Denser, heavier curls; at `xs`/`sm` sizes the face disappears into the wig and the mark turns into texture. In the About panel at full size it is a handsome drawing, but it reads as "an eighteenth-century portrait" rather than an insignia. Its source is also unresolved (see `artwork-manifest.md`).
- Neither works as a 16/32 px favicon; the existing curve favicon stays, and Stirner is the 180 px touch icon.

## Final assessment

- **1920 / 1440 / 1280×720:** The Phase 1A silhouette is intact: menu left, staggered name centre, crimson diagonal, artwork right. Each menu state now brings a different work and engineering overlay. The 720 px-tall layout uses the existing short-viewport type rules; nothing overlaps.
- **Tablet and mobile:** Same structure as Phase 1A mobile: art band (the painting at 60% opacity), insignia and name overlapping its base, then the menu. "Natural Science" wraps to a second line at 390 px; acceptable.
- **Interior pages:** The header band carries the destination's work and overlay; editorial layouts are unchanged. Domain labels always pair the Latin name with English.

## Performance (Phase 1A → Phase 1R)

Sizes from `scripts/measure.ts` and real transfer from `scripts/profile.ts` (localhost, gzip).

| `/` | Phase 1A | Phase 1R |
|---|---|---|
| HTML (gzip) | 7.9 KB | 7.2 KB |
| Entry JS (gzip) | 127.9 KB | 132.1 KB |
| CSS (gzip) | 10.4 KB | 11.4 KB |
| Fonts | 149 KB, 4 files | unchanged |
| Images actually transferred at 1440×900, 1× | 0 (portrait only on About) | 56 KB (`forge-900.webp` 45 KB + Stirner mask 11 KB); a 2× display takes `forge-1600.webp` (153 KB) |
| Artwork for other destinations | — | loaded on hover/focus/visit only |
| Three.js on Index pages | not loaded | not loaded (tested) |
| `public/art` + `public/identity` on disk | — | 2.4 MB + 0.1 MB (not all downloaded by anyone) |

Lighthouse 12.8.2 (localhost, gzip, simulated throttling):

| Page | Preset | Phase 1A | Phase 1R | A11y | Notes |
|---|---|---|---|---|---|
| `/` | mobile | 93 | 82 | 100 | LCP is now the painting (4.4 s) instead of the name (2.6 s) |
| `/projects.html` | mobile | 84 | 93 | 100 | Ink plate is not an LCP candidate |
| `/about.html` | mobile | — | 82 | 100 | Ribera is the LCP |
| SSA article | mobile | 76 | 74 | 100 | |
| `/` | desktop | 99 | 99 | 100 | CLS 0.016 after the bottom-bar fix |
| `/projects.html` | desktop | 99 | 100 | 100 | |
| SSA article | desktop | 99 | 98 | 100 | |

One desktop run of `/` returned `NO_FCP`; three repeats painted at 0.6 s, so it was a headless-window flake.

Frame timing on this machine's GPU (headed Chromium, `scripts/profile.ts`): menu sweep 126 fps average at 1× CPU and 140 fps at 4× (p95 7 ms); hover to second frame 10–20 ms; Home → Projects settles in 593–595 ms, Projects → Research in 581–621 ms. Plate reveals and line drawing did not cost frames because plates are separate layers and only the incoming overlay's paths are drawn.

## Remaining limitations

- Mobile Home and About LCP regressed because a real painting is now the largest element. Options, not taken: a 600 w mobile derivative, lower first-paint quality with a swap, or showing the painting only from `md` up.
- RCIN 912579's date and the Leonardo quotation's folio are documented but not re-verified against primary catalogues.
- The supplied Stirner and Voltaire files have no documented chain of custody (see manifest).
- Exploration A remains reachable with `?direction=atelier` for comparison; remove the `home-atelier` key once no longer useful.
- Safari and Firefox were not inspected (`mask-type`, `@property`, `container-type` are supported in current versions).
- Ultrawide (21:9) and landscape phones were not re-reviewed after the redirection.

# Performance baseline

Measured 2026-11-07 on commit following `1eaa834`, Windows 11, Node 25.2.1, pnpm 10.27.0. Reproduce with:

```bash
pnpm build
```

```bash
node scripts/measure.ts
```

Sizes come from `scripts/measure.ts`: files referenced by the prerendered HTML (scripts, stylesheets, modulepreloads, images, favicon), gzip level 9 for text. Fonts and chunks requested at runtime are excluded from page totals and listed separately.

## Build

| Measurement | Value |
|---|---|
| `pnpm build` (client + SSR + prerender), clean `dist/` | 11.0 s |
| `pnpm build`, second run | 9.9 s |
| Prerender step alone | ~0.3 s for 17 pages |
| Output on disk | 5.1 MB (2.7 MB in `_app/`, of which most is 59 KaTeX font files; `public/` PDFs and images make up the rest) |

Markdown processing runs once per Vite build, so twice per `pnpm build` (client and SSR). It accounts for about 3 s of each pass, almost all of it Shiki and KaTeX.

## Initial load

| Page | HTML (gz) | JS (gz) | CSS (gz) | Images | Total (gz) |
|---|---|---|---|---|---|
| `/` | 2.0 KB | 91.6 KB | 4.6 KB | 284.0 KB | 382.3 KB |
| `/posts/2026-07-27-ssa-construction.html` | 12.1 KB | 101.9 KB | 12.6 KB | 234.7 KB | 361.4 KB |
| `/pilgrimage/inferno.html` | 1.0 KB | 119.5 KB | 4.6 KB | 234.7 KB | 359.8 KB |

- Initial JS for any Index page is one entry chunk: 291.7 KB raw / 91.6 KB gzip. It contains React, React DOM, React Router, Zustand, lucide icons in use, all Index pages, and post metadata.
- Article pages add the article HTML chunk (2.4 to 10.5 KB gzip) and `PostBody` CSS (prose + KaTeX, 8.3 KB gzip). KaTeX fonts load on demand; the SSA article pulls four woff2 files.
- `tabicon.png` (234.7 KB) is the favicon and the single largest resource on every page. The homepage portrait is 49.3 KB.

## Lazy chunks

| Chunk | Raw | Gzip | Loaded when |
|---|---|---|---|
| `PilgrimageRoot` (incl. GSAP) | 71.5 KB | 27.9 KB | Any `/pilgrimage*` route |
| `RealmStage` (three + R3F + drei) | 897.1 KB | 234.3 KB | After hydration on a Pilgrimage route, if WebGL2 is available |
| `PostBody` | 0.2 KB | 0.2 KB | Article routes (plus its 31 KB / 8.3 KB gz CSS) |

Verified in Playwright (`tests/e2e/architecture.spec.ts`): navigating every Index section and an article requests neither `PilgrimageRoot` nor `RealmStage`, `window.__THREE__` stays undefined, and no `<canvas>` exists. Without WebGL the Pilgrimage renders its content and never requests `RealmStage`.

## Lighthouse

Lighthouse 12.8.2 via `npx`, headless Chromium from Playwright (build 1254), against `scripts/serve.ts` on localhost with gzip enabled. Default mobile preset uses simulated throttling (Slow 4G, 4x CPU). Localhost has no real network latency, so treat absolute timings as optimistic relative to GitHub Pages' CDN.

| Page | Preset | Perf | A11y | Best practices | SEO | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 95 | 100 | 100 | 100 | 1.4 s | 2.8 s | 40 ms | 0 | 383 KiB |
| `/posts/2026-07-27-ssa-construction.html` | mobile | 91 | 100 | 100 | 100 | 2.0 s | 3.2 s | 110 ms | 0 | 406 KiB |
| `/projects.html` | mobile | 96 | 100 | 100 | 100 | 1.4 s | 2.7 s | 20 ms | 0 | 335 KiB |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.6 s | 0 ms | 0 | 383 KiB |
| `/posts/2026-07-27-ssa-construction.html` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.6 s | 0 ms | 0 | 406 KiB |
| `/projects.html` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.3 s | 0 ms | 0 | 335 KiB |

LCP element is text in every case (hero paragraph, article title, first project card), so LCP on mobile is bounded by the render-blocking entry CSS and JS, not by images.

The Pilgrimage was not measured with Lighthouse: its WebGL stage is an empty placeholder, so a number would not mean anything yet.

## Not measured

- Real GitHub Pages CDN latency. The site has not been deployed.
- Runtime frame rate of the Pilgrimage. There is nothing to animate yet.

## Obvious next steps (not done in Phase 0)

- Serve a small favicon (for example a 32x32 PNG and an SVG) alongside the existing `tabicon.png`, which must stay at its URL.
- Break down the 91.6 KB gzip entry chunk by dependency (not measured here) before deciding whether React Router's footprint justifies a lighter router.
- Run Markdown processing once per `pnpm build` instead of once per Vite pass (cache keyed on file hash).

# Architecture

DIVINA is a static site. Every public URL is a prerendered HTML file; React hydrates it and takes over navigation. No server, database, or CMS.

## Stack

| Concern | Choice |
|---|---|
| Build | Vite 8 (Rolldown), pnpm, TypeScript 7 strict |
| UI | React 19, React Router 8 (declarative mode) |
| Styling | Tailwind CSS 4 over CSS custom-property tokens |
| State | Zustand (transient UI state only) |
| Content | unified / remark-gfm / remark-math / rehype-katex / Shiki, build time only |
| Animation | GSAP + `@gsap/react` (Pilgrimage chunk only) |
| 3D | three, `@react-three/fiber`, `@react-three/drei` (Pilgrimage stage chunk only) |
| Icons | lucide-react (tree-shaken) |
| Tests | Vitest (unit), Playwright (browser) |

## Layout

```
posts/*.md                 authoritative article sources
public/                    copied verbatim to the output root (CNAME, rss.xsl, assets/, banners/)
legacy/                    the pre-DIVINA site, unpublished, used by parity tests
tooling/content/           build-time Markdown pipeline and Vite plugin
scripts/                   prerender, GitHub Pages emulating server, dist verification, measurement
src/
  main.tsx                 client entry: hydrateRoot (or createRoot in dev)
  entry-server.tsx         SSR entry: route targets + render(url)
  app/                     Application Shell
    routes.ts              Destination model, URL <-> destination mapping
    store.ts               Zustand store: transition phase, motion preference
    meta.ts                title/description per destination
    navigation/            controller (framework-agnostic) + React provider + DestinationLink
    shell/                 Shell, SiteNav, SiteFooter, ErrorBoundary, document/focus/motion effects
  index/                   The Index: pages and components
  pilgrimage/              The Pilgrimage: realms, lazy root, lazy WebGL stage
  content/                 typed content modules + virtual-module bridge for posts
  styles/                  tokens.css, index.css (Tailwind theme), prose.css (article only)
tests/unit, tests/e2e
```

## Subsystems

### Application Shell (`src/app`)

- `Shell` resolves the current `Destination` from `location.pathname`, chooses Index or Pilgrimage layout, wraps content in an `ErrorBoundary` keyed by path, and runs three effects: document sync (title, description, `html[data-theme]`), route focus (scroll to top and focus `#main` on push navigation, scroll to hash when present, nothing on POP), and motion preference sync.
- Skip link is the first focusable element on every page.
- `ErrorBoundary` resets when the path changes, so a failed lazy chunk does not trap the user.

### The Index (`src/index`)

Plain React pages over typed content. All Index pages ship in the main chunk. The article body is the only lazy part of the Index: `Post` lazy-loads `PostBody` (which carries `prose.css` and KaTeX CSS) and the per-article HTML chunk.

### The Pilgrimage (`src/pilgrimage`)

Two lazy boundaries:

1. `PilgrimageRoot` (GSAP, realm navigation, placeholder copy). Loaded only for `/pilgrimage*` destinations.
2. `RealmStage` (three + R3F + drei). Loaded only after hydration, only inside `PilgrimageRoot`, and only if `webgl2` is available. Never rendered on the server.

Index pages never import either module. Playwright asserts this by watching network requests and `window.__THREE__`.

## Navigation model

`src/app/routes.ts`:

```ts
type Destination =
  | { kind: 'section'; section: Section }
  | { kind: 'post'; slug: string }
  | { kind: 'pilgrimage'; realm: Realm | null }
  | { kind: 'not-found'; pathname: string }
```

- `pathFor(dest)` is the only place URLs are built. `resolvePath(pathname, posts)` is the only place they are parsed. Both forms GitHub Pages serves (`/about.html`, `/about`, trailing slash, `/index.html`) resolve to the same destination.
- `ExperienceMode` and `ThemeId` are derived from the destination (`modeOf`, `themeOf`), never stored.
- The browser URL is the only source of truth for where the user is. Zustand holds only things the URL cannot: transition phase, the pending path during a transition, and the motion preference.
- React Router supplies history, `useLocation`, `useSearchParams` and `StaticRouter`. Route matching is done by `resolvePath` rather than `<Route>` trees because the legacy URLs (`/posts/<slug>.html`) are not expressible as React Router segment patterns without a catch-all anyway.

### Navigation controller (`src/app/navigation/controller.ts`)

Framework-agnostic; React binding in `NavigationProvider.tsx`.

```
go(path) -> 'completed' | 'superseded' | 'cancelled'
  phase=leaving   -> await leave hooks (AbortSignal, reducedMotion)
  if aborted      -> return
  commit(path)    -> react-router navigate
  phase=entering  -> await enter hooks
  phase=idle
```

| Situation | Behavior |
|---|---|
| Same destination requested twice while pending | Returns the in-flight promise |
| Different destination while pending | Aborts the first (`superseded`), starts the second |
| Destination equals current URL | No-op, cancels anything in flight |
| Back/forward during a transition | `locationChanged` sees a URL that is not the pending one and cancels |
| Provider unmounts | `cancel()` |
| Hook throws | Logged, navigation proceeds. Animation can never block content. |
| Reduced motion | Hooks receive `reducedMotion: true` and must resolve without motion |

No hooks are registered in Phase 0, so every navigation commits in one microtask.

`DestinationLink` renders a real `<a href>` (works without JS and with modifier-clicks, middle-click, "open in new tab"), and only intercepts plain left clicks.

## Static generation

1. `vite build` emits the client bundle, `rss.xml`, and a manifest.
2. `vite build --ssr src/entry-server.tsx` emits the server entry.
3. `scripts/prerender.ts` asks the server entry for every target (8 sections, every post, Pilgrimage + 3 realms, 404), renders each with `react-dom/static` `prerender`, injects `<title>`, description, canonical, Open Graph, the route's lazy CSS and `modulepreload` links (resolved through the manifest), and writes `dist/<path>`.
4. `.vite/` and `dist-ssr/` are deleted.

`prerender` is called with `progressiveChunkSize: Infinity`. Without it React outlines large Suspense boundaries into a hidden `<div>` swapped in by inline script, which leaves article bodies invisible without JavaScript. `scripts/verify-dist.ts` fails the build if that markup reappears.

Hydration: `hydrateRoot` reuses the server DOM. Lazy boundaries that have not loaded yet stay dehydrated (server HTML kept) until their chunk arrives; the prerendered `modulepreload` links make that near-instant.

### Limitations

- Only enumerated destinations exist as files. A new section or realm must be added to `routes.ts`; `staticDestinations` and the tests pick it up.
- `?category=` on Projects is client-only. The static file shows all projects; the filter applies after hydration (`useIsClient` avoids a hydration mismatch).
- 404 is served by GitHub Pages with status 404 for any unknown path. The client renders the same NotFound page, so hydration matches.
- Browser scroll restoration on back/forward relies on the browser default; content is synchronous for Index pages, but a not-yet-loaded article chunk can land after the restore.

## Styling

`src/styles/tokens.css` defines all primitive and semantic tokens as `--dv-*` custom properties. `index.css` maps them into Tailwind's theme with `@theme inline`, so utilities like `bg-surface` and `text-accent` resolve to whatever the active theme sets. Themes are selected by `html[data-theme]` (`index`, `inferno`, `purgatorio`, `paradiso`). Components never reference realm colors directly.

Motion durations are tokens. They collapse to `0ms` under `prefers-reduced-motion: reduce` unless the user picked "Full", or always when the user picked "Reduced" (`html[data-motion]`).

## Content pipeline

See `content-model.md`.

## Phase 1A changes

- `SiteNav` and `SiteFooter` were replaced by `src/index/menu/KineticMenu.tsx`, `src/index/layout/InteriorFrame.tsx` and `src/index/components/Chrome.tsx`. The Shell now renders Home full-viewport and every other Index destination inside `InteriorFrame`.
- Route transitions are registered in `src/index/motion/RouteTransitions.tsx` through the existing controller hooks; `src/app/navigation/routeSignal.ts` lets enter hooks wait for the new route to commit.
- The store gained one transient field, `previewSection` (menu hover/focus), cleared on every route commit.
- GSAP moved from the Pilgrimage chunk into the entry chunk; three.js remains confined to `RealmStage`.
- Details: `phase-1a-design-system.md`, `phase-1a-animation-contracts.md`, `phase-1a-visual-review.md`.

## Phase 1R (INGENIUM) changes

The DIVINA documents in this folder are kept as the historical record of Phases 0 and 1A. Phase 1R changed the artistic direction to INGENIUM without changing the architecture: per-destination historical artwork plates and engineering overlays in the composition engine, a central identity config for the avatar, and the Dante realms replaced by Philosophia, Mechanica and Scientia under `/studiolo` with the `/pilgrimage` URLs kept as aliases. See `docs/ingenium/`.

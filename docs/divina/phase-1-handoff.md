# Phase 1 handoff

Phase 0 built the plumbing. Phase 1 builds the Persona-inspired Index interface and the first real Pilgrimage visuals. This document says where that work plugs in so none of the architecture has to move.

## Boundaries

| Area | Owns | Phase 1 may change | Phase 1 should not change |
|---|---|---|---|
| `src/app/routes.ts` | URL ↔ destination | Add sections or realms | The `.html` URL scheme, `resolvePath` aliases |
| `src/app/navigation/` | Navigation sequencing | Register hooks | Bypass the controller with direct `navigate()` calls for destination changes |
| `src/app/store.ts` | Transient UI state | Add transient fields (menu open, focused item index) | Store anything the URL already encodes |
| `src/app/shell/` | Layout, focus, document sync, error boundaries | Replace `SiteNav`/`SiteFooter` visuals | Remove the skip link, `#main` focus target, or `ErrorBoundary` |
| `src/index/` | Index pages | Everything visual | Content text (lives in `src/content/`) |
| `src/pilgrimage/` | Immersive mode | Everything | Importing from it anywhere in `src/index/` or `src/app/` except via `lazy()` |
| `src/styles/tokens.css` | Design tokens | Values, new tokens | Hardcoding colors in components |
| `src/content/` | Content | Add fields, add entries | Wording, without updating the parity tests deliberately |

## Extension points

### Transitions

```ts
const nav = useNavigation()
useEffect(() => nav.onLeave(async ({ to, signal, reducedMotion }) => {
  if (reducedMotion) return
  const tl = gsap.timeline()
  signal.addEventListener('abort', () => tl.kill())
  tl.to(menuRef.current, { xPercent: -100, duration: 0.3 })
  await tl
}), [nav])
```

- Leave hooks run before the URL changes; enter hooks run after the new page has rendered.
- Every hook gets an `AbortSignal`. Kill timelines on abort: a newer click, back/forward, or unmount aborts the in-flight navigation.
- A hook that throws is logged and ignored. Never rely on a hook for correctness.
- With `reducedMotion`, resolve immediately or do a non-motion change (opacity cut, focus move).
- `useUiStore(s => s.transition)` exposes `idle | leaving | entering` for components that need to react (for example disabling hover effects mid-transition). `pendingPath` gives the destination.
- Use `useGSAP` with a `scope` so GSAP contexts revert on unmount.

### Persona-style menus

- Build the kinetic menu as a replacement for `SiteNav`. Keep each item a `DestinationLink` so it renders a real `<a href>`, works without JS, and gets `aria-current`.
- Keyboard model: roving `tabIndex` over the menu items, arrow keys move focus, Enter activates (native link behavior). Keep the focused index in the store if multiple components need it; it is transient, not navigational.
- The prerendered HTML is what search engines and no-JS users see. Anything decorative that depends on JS should render nothing on the server (`useIsClient`) or render a static equivalent.

### Themes

Add or adjust per-theme values in `tokens.css` under `[data-theme='…']`. `html[data-theme]` is set by the prerender for the initial page and by `useDocumentSync` after every navigation. A realm crossfade can animate custom properties (register them with `@property` for interpolation) or overlay a full-screen layer at `--dv-z-overlay`.

### Fonts

Phase 0 uses system font stacks behind `--dv-font-sans`, `--dv-font-serif`, `--dv-font-mono`. Self-host subsetted woff2 files under `public/fonts/` or import them through Vite, preload only the weights used above the fold, and change only the token values.

### The Pilgrimage

- `PilgrimageRoot.tsx` is the lazy entry. Put realm routing, GSAP sequences, and HTML overlays here.
- `RealmStage.tsx` is the lazy WebGL entry, client-only, gated on `webglAvailable()`. Put R3F scenes here, ideally one lazy module per realm imported from `RealmStage` so entering Inferno does not download Paradiso assets.
- Load textures and models through Suspense inside the Canvas; keep assets in `public/pilgrimage/<realm>/` or import them so Vite hashes them.
- Every realm page must keep readable HTML content and an exit link to the Index. The WebGL layer is decoration over that content, never the only way to reach it.
- `frameloop="demand"` is the current setting. Switch to `"always"` only while something animates, and pause when `document.hidden`.

### New pages

1. Add the section to `SECTIONS` and `SECTION_FILES` in `routes.ts`.
2. Add a page component and register it in `SECTION_PAGES` in `Shell.tsx`.
3. Add metadata in `meta.ts`.
4. Add the nav item.

Prerendering, route tests (`routes.test.ts` round-trip), and `verify-dist` cover it automatically once the destination exists; add the file to `REQUIRED` in `scripts/verify-dist.ts` if it must never disappear.

## Known limitations

- Visual design is intentionally minimal. The legacy banner image is not shown (the asset is preserved at its URL).
- No light theme. `color-scheme: dark` only.
- Back/forward scroll restoration uses browser defaults; a custom restoration strategy may be needed once transitions delay rendering.
- Projects filter applies only after hydration.
- KaTeX fonts are emitted in woff2, woff, and ttf; only woff2 is requested by modern browsers, but all formats are in `dist/`.
- The entry chunk contains every Index page. Fine at this size; split by route if Phase 1 pages grow heavy.
- Markdown is processed twice per build (client and SSR passes).
- `legacy/` is kept for parity tests. Once Phase 1 deliberately changes content, the corresponding assertions in `tests/unit/content.test.ts` should be updated and `legacy/` can be removed.
- GitHub Actions versions in the workflow were not checked against the latest releases.
- TypeScript 7 (the native compiler) is used; editor tooling that bundles its own TypeScript 5.x may report slightly different diagnostics.

## Phase 1A status

Phase 1A (the Index) is implemented on top of these extension points without changing routing, prerendering, content or deployment. The transition hooks, `useIsClient`, theme tokens and `DestinationLink` were used as described above. See `phase-1a-*.md` for the design system, animation contracts and visual review, including the remaining limitations to pick up in Phase 1B.

# jad.moe

Source for my personal website: https://jad.moe

Static site built with Vite, React, and TypeScript, prerendered to plain HTML and published to GitHub Pages.

## Develop

```bash
pnpm install
```

```bash
pnpm dev
```

## Build and test

```bash
pnpm typecheck && pnpm test && pnpm build && pnpm verify:dist
```

```bash
pnpm exec playwright install chromium && pnpm test:e2e
```

```bash
pnpm preview
```

## Writing

Articles are `posts/YYYY-MM-DD-slug.md` with `Title:` and `Date:` on the first two lines. They are rendered at build time (GFM, KaTeX, Shiki) to `/posts/<slug>.html` and added to `/blog.html` and `/rss.xml`.

## Docs

`docs/divina/`: architecture, migration audit, content model, deployment, performance baseline, Phase 1 handoff.

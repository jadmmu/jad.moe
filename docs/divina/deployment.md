# Deployment

## Current state

The live site is served by GitHub Pages in "Deploy from a branch" mode from the root of `main`. Nothing in Phase 0 changes that. No push, merge, or deployment was performed.

## Target

GitHub Pages in "GitHub Actions" mode, publishing `dist/` built by `.github/workflows/pages.yml`.

## Workflow

`.github/workflows/pages.yml`:

| Trigger | Jobs |
|---|---|
| Pull request | build + tests, no deploy |
| Push to `feature/divina-overhaul` | build + tests, no deploy |
| Push to `main`, or manual dispatch on `main` | build + tests, then deploy |

Build job: checkout with full history (`fetch-depth: 0`, needed for per-article commit metadata), pnpm from `packageManager`, Node 24, `pnpm install --frozen-lockfile`, `typecheck`, `test`, `build`, `verify:dist`, Playwright Chromium install, `test:e2e`, then `actions/upload-pages-artifact` with `dist/`. Deploy job: `actions/deploy-pages` with `pages: write` and `id-token: write`.

## Required manual steps, in order

**Do these before merging into `main`.** If `main` receives this branch while Pages still deploys from the branch root, Pages will serve the Vite source `index.html` (which references `/src/main.tsx`) and the site breaks.

1. Push `feature/divina-overhaul` and confirm the workflow's build job passes.
2. Repository → Settings → Pages → Build and deployment → Source: **GitHub Actions**. This immediately stops branch-based publishing; the live site keeps serving the last deployment until the next Actions deployment.
3. Confirm the custom domain is still `jad.moe` under Settings → Pages. `dist/CNAME` is published for completeness, but with Actions deployments the domain setting is authoritative.
4. Settings → Environments → `github-pages`: allow deployments from `main` (default rule is fine).
5. Merge into `main`. The push triggers build and deploy.

Rollback: set Pages Source back to "Deploy from a branch", `main`, `/ (root)` and revert the merge, or re-run the last good workflow.

DNS is unchanged and needs no action.

## Local verification

```bash
pnpm install
```

```bash
pnpm build
```

```bash
pnpm verify:dist
```

```bash
pnpm preview
```

`pnpm preview` runs `scripts/serve.ts`, which mimics GitHub Pages: `/x` serves `x.html`, directories serve `index.html`, unknown paths serve `404.html` with status 404, text responses are gzipped.

## Output layout

```
dist/
  index.html about.html projects.html research.html interests.html
  reports.html blog.html contact.html 404.html
  posts/<slug>.html
  pilgrimage.html pilgrimage/{inferno,purgatorio,paradiso}.html
  rss.xml rss.xsl CNAME
  assets/** banners/**        (verbatim from public/)
  _app/**                     (hashed JS, CSS, KaTeX fonts)
```

## Action versions

The workflow pins major versions (`actions/checkout@v4`, `actions/setup-node@v4`, `pnpm/action-setup@v4`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`, `actions/upload-artifact@v4`). Check for newer majors before enabling deployment.

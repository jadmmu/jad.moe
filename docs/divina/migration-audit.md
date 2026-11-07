# Migration audit

Audit of the repository at commit `88281fb` (branch `main`), performed before any Phase 0 change.

## Current architecture

Hand-written static HTML served by GitHub Pages directly from the repository root of `main`. No bundler, no package manager.

| Layer | Implementation |
|---|---|
| Pages | Seven hand-written HTML files at the root, each duplicating `<head>`, nav, and footer |
| Styling | Single `style.css`, imports Inter / IBM Plex Serif / JetBrains Mono from Google Fonts |
| Blog | `build.py` (Python, `markdown` package) turns `posts/*.md` into `posts/*.html`, rewrites `blog.html` and `rss.xml`. Output is committed. |
| Highlighting | Prism 1.29 from cdnjs, client side (python, c, cpp, rust, haskell, llvm, bash). `codehilite` also emits Pygments classes that `style.css` does not theme. |
| Math | KaTeX 0.16.9 auto-render from jsDelivr, client side. Delimiters `$…$` and `$$…$$`. |
| Interactivity | Inline scripts: email copy-to-clipboard on `index.html`, category filter on `projects.html` |
| Domain | `CNAME` = `jad.moe` |

## Public routes

| URL | Source | Notes |
|---|---|---|
| `/`, `/index.html` | `index.html` | Hero, contact links, three featured projects |
| `/about.html` | `about.html` | Bio, technical interests, background, current work, current reading |
| `/projects.html` | `projects.html` | Seven projects, client-side category filter |
| `/research.html` | `research.html` | Two current research entries, phi PDF link |
| `/interests.html` | `interests.html` | Four areas of interest |
| `/reports.html` | `reports.html` | "Coming soon" placeholder. Not linked from the main nav of other pages. Its own nav omits Interests. |
| `/blog.html` | generated | Post index + RSS link |
| `/posts/2026-07-29-mathematical-menagerie.html` | generated | |
| `/posts/2026-07-27-ssa-construction.html` | generated | |
| `/posts/2026-07-26-what-was-actually-hard.html` | generated | |
| `/posts/2024-07-25-phi-verification-gap.html` | generated | |
| `/rss.xml` | generated | RSS 2.0 with `<?xml-stylesheet href="rss.xsl"?>` |
| `/rss.xsl` | static | Browser rendering of the feed |

GitHub Pages also serves every `x.html` at the extensionless `/x`.

There is no contact page; contact details live on `index.html`.

## Assets

| Path | Size | Referenced by |
|---|---|---|
| `assets/resume.pdf` | 56 KB | `index.html` |
| `assets/phi.pdf` | 308 KB | `projects.html`, `research.html` |
| `assets/aquadesic_thesis.pdf` | 1.1 MB | nothing |
| `assets/images/jadpfp.jpg` | 50 KB | `index.html` |
| `assets/images/oldjadpfp.jpg` | 33 KB | nothing (kept for reuse per commit `a48efa7`) |
| `assets/images/banner.jpg` | 248 KB | `style.css` (`.banner`) |
| `assets/images/tabicon.png` | 240 KB | favicon on every page and in `rss.xsl` |
| `banners/abanner.jpg` | 128 KB | nothing |

Unreferenced files are still public URLs and may be linked externally, so all of them are preserved at identical paths.

## Content dependencies

- Post metadata comes from the first two lines of each Markdown file (`Title: …`, `Date: YYYY-MM-DD`); body starts at line 4.
- Post order is filename descending; filenames start with the date.
- Project descriptions on `index.html` are shorter variants of the `projects.html` text. Both variants are real content.
- Research entries restate AQUADESIC and phi.
- The SSA post invokes `haskompile` directly, which establishes it as writing about that project. The phi posts and the menagerie post name their projects explicitly.
- External links: GitHub `jadmmu`, X `squallstrings`, LinkedIn `jad-assaf-6964b93a0`, email `assaf.jad230@gmail.com`, Discord `jadmmu`.

## Existing build behavior (`build.py`)

1. Lists `posts/*.md`, sorts descending.
2. Reading time: count of `\w+` matches / 200, Python `round` (half-to-even), minimum 1.
3. TOC: regex over `##`/`###` lines; anchors from a local slug function. Actual heading ids come from python-markdown's `toc` extension (NFKD → ASCII, strip `[^\w\s-]`, lowercase, collapse `[-\s]+` to `-`).
4. Math is stashed before Markdown conversion with `` (`[^`\n]*`)|\$\$.*?\$\$|\$[^$\n]+?\$ `` and restored afterward. Inline math that spans a line break is not stashed but still renders, because KaTeX auto-render runs on DOM text.
5. Extensions: `fenced_code`, `tables`, `toc`, `codehilite`.
6. Git metadata: last commit hash and date for the file. URL built as `https://github.com/jadmmu/jad-moe/commit/<hash>`. **This is wrong**: the repository is `jadmmu/jad.moe`.
7. Previous/next links ("← Older", "Newer →").
8. Writes `blog.html` and `rss.xml`.

### RSS defects

- `<pubDate>` is `YYYY-MM-DD`, not RFC 822. Strict validators reject it.
- No `<guid>`.
- Titles and descriptions are not XML-escaped.

## Migration risks

| Risk | Mitigation |
|---|---|
| GitHub Pages currently deploys `main` from the repo root. After merging, the root `index.html` becomes the Vite template and the live site breaks. | Pages source must be switched to "GitHub Actions" **before** merge. Documented in `deployment.md`. |
| Deep links to heading anchors | Reimplement python-markdown's slug function; a test asserts every legacy id still exists. |
| Math rendering differences between KaTeX auto-render and remark-math | `remark-math` parses multi-line inline math correctly. Single-line `$$…$$` display blocks are normalised at build time. Rendering is checked in Playwright. |
| Reading-time drift | Same formula, including half-to-even rounding; test compares with legacy `blog.html`. |
| Built JS chunks colliding with `/assets/*` public files | Vite `assetsDir` set to `_app`. |
| Client-side routes 404ing on direct load | Every route prerendered to a real file. |
| Git metadata missing in CI shallow clones | Workflow uses `fetch-depth: 0`. |
| `/x` vs `/x.html` both reachable on Pages | Router matches both forms. |
| Fonts: legacy pulls three Google Fonts families | Phase 0 uses system stacks behind tokens; Phase 1 decides on self-hosted subsets. |

## Proposed architecture

Vite + React 19 + React Router (declarative mode) + TypeScript strict, prerendered to static HTML at build time with `react-dom/static`. Details in `architecture.md`.

- `posts/*.md` stay where they are and stay authoritative.
- Markdown is compiled at build time by a Vite plugin (unified, remark-gfm, remark-math, rehype-katex, Shiki). The browser receives HTML only.
- Projects, About, Research, Interests, Reports, and profile data become typed modules under `src/content/`.
- Public files move to `public/` with unchanged URL paths.
- The legacy site (HTML pages, `style.css`, `build.py`, generated post HTML) moves to `legacy/` unchanged. It is no longer published, but tests read it to verify parity (heading ids, reading times, project text).

## Compatibility strategy

| Legacy | Replacement |
|---|---|
| `index.html` … `reports.html` | Prerendered `dist/<name>.html` from React routes with identical paths |
| `posts/*.html` | Prerendered `dist/posts/<slug>.html` |
| `blog.html` | Prerendered route, same path |
| `rss.xml` | Emitted by the content plugin, valid RFC 822 dates, `guid`, escaping |
| `rss.xsl`, `CNAME`, `assets/**`, `banners/**` | `public/`, copied verbatim to the output root |
| `build.py` | `vite-plugins/content.ts` + `scripts/prerender.ts` |
| Prism (client) | Shiki (build time) |
| KaTeX auto-render (client) | rehype-katex (build time) + KaTeX CSS loaded on article pages |
| Email copy script | Copy button on Home and Contact, plus a plain `mailto:` link |
| Projects filter script | Filter driven by `?category=` query string |
| Commit links to `jadmmu/jad-moe` | `jadmmu/jad.moe`, full hash |

New routes: `/contact.html`, `/pilgrimage.html`, `/pilgrimage/{inferno,purgatorio,paradiso}.html`, `/404.html`.

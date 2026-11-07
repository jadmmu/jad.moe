# Content model

All content is either a Markdown file under `posts/` or a typed TypeScript module under `src/content/`. Types live in `src/content/types.ts`.

## Articles

### Source format

```
Title: <title>
Date: YYYY-MM-DD

<markdown body starting on line 4>
```

Filename is `YYYY-MM-DD-<slug>.md`; the filename without `.md` is the slug and the URL is `/posts/<slug>.html`. Order is filename descending. `parseSource` rejects a file whose first two lines do not match.

### Pipeline (`tooling/content/`)

| Step | Implementation |
|---|---|
| Parse | `remark-parse`, `remark-gfm` (tables, strikethrough, autolinks, task lists) |
| Math | `remark-math`; a local plugin turns a paragraph consisting solely of `$$…$$` into display math, matching the legacy KaTeX auto-render behavior |
| HTML | `remark-rehype` |
| Math render | `rehype-katex`, `output: 'htmlAndMathml'`. Any KaTeX warning fails the build. |
| Highlighting | `@shikijs/rehype`, theme `github-dark-default`, unknown or missing language falls back to plain text. Inline styles; no client CSS or JS. |
| Heading ids | Local plugin reimplementing python-markdown's `toc` slugify (NFKD, ASCII, strip `[^\w\s-]`, lowercase, collapse `[-\s]+`), duplicates suffixed `_1`, `_2`. A `#` self-link is appended to every heading. |
| TOC | h2 and h3 entries collected during id assignment |
| Reading time | `\w+`-equivalent word count / 200, half-to-even rounding, minimum 1, identical to `build.py` |
| Git metadata | `git log -1 --format=%H%n%cs -- <file>`; URL `https://github.com/jadmmu/jad.moe/commit/<hash>` |
| Prev/next | `newer` / `older` links by position |
| RSS | `buildRss`: RFC 822 `pubDate`, `guid isPermaLink`, XML escaping, `lastBuildDate`, `rss.xsl` stylesheet PI |

### Delivery

`contentPlugin` exposes two virtual modules:

- `virtual:divina/posts`: `posts: PostMeta[]` (metadata and TOC, no bodies) and `bodies: Record<slug, () => import(...)>`.
- `virtual:divina/post/<slug>`: `export default '<html>'`, one chunk per article.

The browser never loads unified, remark, KaTeX JS, or Shiki. It receives prerendered HTML and, for client-side navigation, a JS chunk containing an HTML string.

`PostMeta`:

```ts
interface PostMeta {
  slug: string
  title: string
  date: string
  readingMinutes: number
  toc: readonly { id: string; text: string; depth: 2 | 3 }[]
  commit?: { hash: string; date: string; url: string }
  newer?: { slug: string; title: string }
  older?: { slug: string; title: string }
}
```

### Adding an article

Create `posts/YYYY-MM-DD-slug.md` with the header. Nothing else: the route, prerendered file, Blog listing, RSS item, and prev/next links follow. Commit it before building if you want the "Last updated" line.

## Projects (`src/content/projects.ts`)

```ts
interface Project {
  id: string
  title: string
  description: string
  summary?: string
  details?: string
  categories: readonly ProjectCategory[]
  technologies: readonly string[]
  status?: 'complete' | 'active'
  repositoryUrl?: string
  documentationUrl?: string
  image?: { src: string; alt: string }
  relatedPosts?: readonly string[]
  featured?: boolean
}
```

| Field | Origin |
|---|---|
| `description` | Text from legacy `projects.html` |
| `summary` | Shorter variant from legacy `index.html` (featured projects only) |
| `details` | The secondary "Status: / Features: / Techniques:" line from `projects.html`, label included |
| `categories` | Legacy `data-tags` filter values |
| `technologies` | Legacy badges |
| `status` | Only where the legacy page stated one: Menagerie was labeled `WIP` (`active`), phi `Status: Complete` (`complete`). Others are left unset. |
| `repositoryUrl` | Only where the legacy page linked one |
| `documentationUrl` | phi → `/assets/phi.pdf` |
| `relatedPosts` | Only where the article names the project: phi posts, menagerie post, SSA post (which runs `haskompile`) |
| `image` | Unset for all; no project imagery existed |
| `featured` | The three projects shown on the legacy homepage, in the same order |

Inline text uses `` `code` `` and `*emphasis*`, rendered by `Inline`.

`assets/aquadesic_thesis.pdf` is not linked from AQUADESIC because the legacy site never linked it. Linking it is a content decision, not a migration one.

## Other modules

| Module | Contents |
|---|---|
| `profile.ts` | name, portrait, homepage intro, email, resume path, `contactLinks` (GitHub, Discord, Email, Resume), `socialLinks` (GitHub, X, LinkedIn) |
| `about.ts` | intro paragraphs and four sections (Technical Interests, Technical Background, Current Work, Current Reading) |
| `research.ts` | intro and `currentResearch: ResearchEntry[]` (active work) |
| `interests.ts` | intro and `interests: Interest[]` (exploratory directions) |
| `reports.ts` | intro, pending note, `reports: Report[]` (empty) |

Completed, active, and exploratory work stay separate: `Project.status`, Research ("Current Research"), and Interests are distinct types and pages.

## Integrity tests

`tests/unit/content.test.ts` compares every migrated string against the files in `legacy/`: project descriptions, details, summaries, badges, repository links, About text, Research and Interests text, homepage intro, contact links, post titles, dates, reading times, and every legacy heading id. A wording change in `src/content` that diverges from the legacy page fails the test; when an intentional content edit is made, update or retire the corresponding assertion.

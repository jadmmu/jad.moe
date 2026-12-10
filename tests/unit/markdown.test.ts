import { describe, expect, it } from 'vitest'
import { readingMinutes, renderMarkdown, slugify } from '../../tooling/content/markdown.ts'
import { buildRss, escapeXml, rfc822 } from '../../tooling/content/rss.ts'
import { parseSource } from '../../tooling/content/posts.ts'

describe('slugify (python-markdown compatible)', () => {
  it.each([
    ["What's Working", 'whats-working'],
    ['1. Stack Machine Semantics', '1-stack-machine-semantics'],
    ["Lean's derived induction principle", 'leans-derived-induction-principle'],
    ['Three tools, not one', 'three-tools-not-one'],
    ['  Spaces   and -- dashes  ', 'spaces-and-dashes'],
    ['Café — résumé', 'cafe-resume'],
  ])('%s -> %s', (input, expected) => expect(slugify(input)).toBe(expected))
})

describe('readingMinutes', () => {
  const words = (n: number) => Array.from({ length: n }, () => 'w').join(' ')
  it('rounds half to even like Python', () => {
    expect(readingMinutes(words(500))).toBe(2)
    expect(readingMinutes(words(700))).toBe(4)
    expect(readingMinutes(words(301))).toBe(2)
  })
  it('never returns less than one', () => expect(readingMinutes('')).toBe(1))
})

describe('renderMarkdown', () => {
  it('renders single-line $$ paragraphs as display math', async () => {
    const { html } = await renderMarkdown('before\n\n$$x^2$$\n\nafter')
    expect(html).toContain('katex-display')
  })

  it('renders inline math that spans a line break', async () => {
    const { html } = await renderMarkdown('sum $\\sum_j\n\\varphi_j$ done')
    expect(html).toContain('class="katex"')
    expect(html).not.toContain('$')
  })

  it('leaves dollar signs inside code alone', async () => {
    const { html } = await renderMarkdown('`$x$` and\n\n```\n$ cmd\n```')
    expect(html).not.toContain('katex')
  })

  it('highlights fenced code with Shiki and falls back for unknown languages', async () => {
    const { html } = await renderMarkdown('```haskell\nmain = pure ()\n```\n\n```nosuchlang\nx\n```')
    expect(html.match(/class="shiki/g)?.length).toBe(2)
  })

  it('renders GFM tables', async () => {
    const { html } = await renderMarkdown('| a | b |\n|---|---|\n| 1 | 2 |')
    expect(html).toContain('<table>')
  })

  it('adds heading ids, anchors and a TOC of h2/h3 with deduplication', async () => {
    const { html, toc } = await renderMarkdown('## Intro\n\n### Detail\n\n#### Deep\n\n## Intro')
    expect(toc).toEqual([
      { id: 'intro', text: 'Intro', depth: 2 },
      { id: 'detail', text: 'Detail', depth: 3 },
      { id: 'intro_1', text: 'Intro', depth: 2 },
    ])
    expect(html).toContain('<h2 id="intro">')
    expect(html).toContain('href="#intro_1"')
  })

  it('fails the build on invalid TeX', async () => {
    await expect(renderMarkdown('$\\frac{$')).rejects.toThrow()
  })
})

describe('parseSource', () => {
  it('reads the Title/Date header', () => {
    expect(parseSource('Title: T\r\nDate: 2026-01-02\r\n\r\nBody', 'x.md')).toEqual({ title: 'T', date: '2026-01-02', body: 'Body' })
  })
  it('rejects malformed headers', () => expect(() => parseSource('# T\n', 'x.md')).toThrow())
})

describe('rss', () => {
  it('formats RFC 822 dates', () => expect(rfc822('2026-07-29')).toBe('Wed, 29 Jul 2026 00:00:00 GMT'))
  it('escapes XML', () => expect(escapeXml(`a<b>&"'`)).toBe('a&#60;b&#62;&#38;&#34;&#39;'))
  it('emits guid and pubDate per item', () => {
    const xml = buildRss([{ slug: 's', title: 'A & B', date: '2026-01-01', readingMinutes: 1, toc: [] }])
    expect(xml).toContain('<guid isPermaLink="true">https://jad.moe/posts/s.html</guid>')
    expect(xml).toContain('<title>A &#38; B</title>')
    expect(xml).toContain('<pubDate>Thu, 01 Jan 2026 00:00:00 GMT</pubDate>')
  })
})

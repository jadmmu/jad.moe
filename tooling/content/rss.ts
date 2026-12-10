import type { PostMeta } from '../../src/content/types.ts'

export const SITE_URL = 'https://jad.moe'

const FEED_TITLE = 'Jad Assaf'
const FEED_DESCRIPTION = 'Systems software, compilers, and low-level programming'

export function escapeXml(text: string): string {
  return text.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)
}

export function rfc822(date: string): string {
  return new Date(`${date}T00:00:00Z`).toUTCString()
}

export function postUrl(slug: string): string {
  return `${SITE_URL}/posts/${slug}.html`
}

export function buildRss(posts: readonly PostMeta[]): string {
  const items = posts.map((p) => {
    const url = postUrl(p.slug)
    const title = escapeXml(p.title)
    return `    <item>
        <title>${title}</title>
        <link>${url}</link>
        <guid isPermaLink="true">${url}</guid>
        <pubDate>${rfc822(p.date)}</pubDate>
        <description>${title}</description>
    </item>`
  })
  const lastBuild = posts[0] ? `\n    <lastBuildDate>${rfc822(posts[0].date)}</lastBuildDate>` : ''
  return `<?xml version="1.0" encoding="UTF-8" ?>
<?xml-stylesheet type="text/xsl" href="rss.xsl"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>${FEED_TITLE}</title>
    <link>${SITE_URL}</link>
    <description>${FEED_DESCRIPTION}</description>
    <language>en</language>${lastBuild}
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
</channel>
</rss>
`
}

import { readdir, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import type { CommitInfo, PostMeta } from '../../src/content/types.ts'
import { readingMinutes, renderMarkdown } from './markdown.ts'

export const REPOSITORY_URL = 'https://github.com/jadmmu/jad.moe'

export interface Post {
  meta: PostMeta
  html: string
  sourcePath: string
}

export interface ParsedSource {
  title: string
  date: string
  body: string
}

export function parseSource(source: string, file: string): ParsedSource {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const title = /^Title:\s*(.+)$/.exec(lines[0] ?? '')?.[1]?.trim()
  const date = /^Date:\s*(\d{4}-\d{2}-\d{2})\s*$/.exec(lines[1] ?? '')?.[1]
  if (!title || !date) throw new Error(`${file}: expected "Title:" and "Date: YYYY-MM-DD" on the first two lines`)
  return { title, date, body: lines.slice(3).join('\n') }
}

export function commitInfo(file: string): CommitInfo | undefined {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%H%n%cs', '--', path.basename(file)], {
      cwd: path.dirname(file),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    const [hash, date] = out.split('\n')
    if (!hash || !date) return undefined
    return { hash, date, url: `${REPOSITORY_URL}/commit/${hash}` }
  } catch {
    return undefined
  }
}

export async function loadPosts(dir: string): Promise<Post[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md')).sort().reverse()
  const posts = await Promise.all(
    files.map(async (file) => {
      const sourcePath = path.join(dir, file)
      const { title, date, body } = parseSource(await readFile(sourcePath, 'utf8'), file)
      const { html, toc } = await renderMarkdown(body)
      const meta: PostMeta = {
        slug: file.slice(0, -'.md'.length),
        title,
        date,
        readingMinutes: readingMinutes(body),
        toc,
        commit: commitInfo(sourcePath),
      }
      return { meta, html, sourcePath }
    }),
  )
  posts.forEach(({ meta }, i) => {
    const newer = posts[i - 1]?.meta
    const older = posts[i + 1]?.meta
    if (newer) meta.newer = { slug: newer.slug, title: newer.title }
    if (older) meta.older = { slug: older.slug, title: older.title }
  })
  return posts
}

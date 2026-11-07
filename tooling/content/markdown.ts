import { unified, type Plugin } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkRehype from 'remark-rehype'
import rehypeKatex from 'rehype-katex'
import rehypeShiki from '@shikijs/rehype'
import rehypeStringify from 'rehype-stringify'
import { toString } from 'hast-util-to-string'
import { visit } from 'unist-util-visit'
import type { Root as MdRoot, Paragraph } from 'mdast'
import type { Root as HastRoot, Element } from 'hast'
import type { TocEntry } from '../../src/content/types.ts'

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[^\x00-\x7f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '-')
}

function roundHalfEven(x: number): number {
  const floor = Math.floor(x)
  const diff = x - floor
  if (diff > 0.5) return floor + 1
  if (diff < 0.5) return floor
  return floor % 2 === 0 ? floor : floor + 1
}

export function readingMinutes(markdown: string): number {
  const words = markdown.match(/[\p{L}\p{N}\p{Mn}_]+/gu)?.length ?? 0
  return Math.max(1, roundHalfEven(words / 200))
}

const doubleDollarParagraphsAsDisplay: Plugin<[], MdRoot> = () => (tree, file) => {
  const source = String(file.value)
  visit(tree, 'paragraph', (node: Paragraph, index, parent) => {
    const [only] = node.children
    if (!parent || index === undefined || node.children.length !== 1 || only?.type !== 'inlineMath') return
    const start = only.position?.start.offset
    if (start === undefined || !source.startsWith('$$', start)) return
    parent.children[index] = {
      type: 'math',
      value: only.value,
      position: node.position,
      data: {
        hName: 'pre',
        hChildren: [
          {
            type: 'element',
            tagName: 'code',
            properties: { className: ['language-math', 'math-display'] },
            children: [{ type: 'text', value: only.value }],
          },
        ],
      },
    }
  })
}

const headingIds: Plugin<[TocEntry[]], HastRoot> = (toc) => (tree) => {
  const seen = new Map<string, number>()
  visit(tree, 'element', (node: Element) => {
    const match = /^h([1-6])$/.exec(node.tagName)
    if (!match) return
    const text = toString(node).trim()
    const base = slugify(text) || 'section'
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    const id = count === 0 ? base : `${base}_${count}`
    node.properties.id = id
    const depth = Number(match[1])
    if (depth === 2 || depth === 3) toc.push({ id, text, depth })
    node.children.push({
      type: 'element',
      tagName: 'a',
      properties: { className: ['heading-anchor'], href: `#${id}`, ariaLabel: `Link to section: ${text}` },
      children: [{ type: 'text', value: '#' }],
    })
  })
}

export interface RenderedMarkdown {
  html: string
  toc: TocEntry[]
}

export async function renderMarkdown(markdown: string): Promise<RenderedMarkdown> {
  const toc: TocEntry[] = []
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(doubleDollarParagraphsAsDisplay)
    .use(remarkRehype)
    .use(rehypeKatex, { output: 'htmlAndMathml' })
    .use(rehypeShiki, { theme: 'github-dark-default', defaultLanguage: 'text', fallbackLanguage: 'text' })
    .use(headingIds, toc)
    .use(rehypeStringify)
    .process(markdown)
  if (file.messages.length > 0) throw new Error(file.messages.map(String).join('\n'))
  return { html: String(file), toc }
}

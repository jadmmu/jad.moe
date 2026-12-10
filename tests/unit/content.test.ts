import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { bodies, posts } from '../../src/content/posts.ts'
import { projects } from '../../src/content/projects.ts'
import { currentResearch } from '../../src/content/research.ts'
import { interests } from '../../src/content/interests.ts'
import { aboutExperience, aboutInterests, aboutOutside, aboutReading, aboutStudy, academic } from '../../src/content/about.ts'
import { reports } from '../../src/content/reports.ts'
import { DOMAIN_INFO } from '../../src/content/domains.ts'
import { PRIMARY_MENU } from '../../src/index/menu/items.ts'
import { contactLinks, profile, socialLinks } from '../../src/content/profile.ts'

const root = path.resolve(import.meta.dirname, '../..')
const legacy = (file: string) => readFileSync(path.join(root, 'legacy', file), 'utf8')
const normalize = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
const plain = (text: string) => text.replace(/[`*]/g, '')

const LEGACY_POSTS = [
  '2026-07-29-mathematical-menagerie',
  '2026-07-27-ssa-construction',
  '2026-07-26-what-was-actually-hard',
  '2024-07-25-phi-verification-gap',
]

describe('articles', () => {
  it('includes every legacy article, newest first', () => {
    expect(posts.map((p) => p.slug)).toEqual(LEGACY_POSTS)
  })

  it('matches legacy titles, dates and reading times', () => {
    const blog = normalize(legacy('blog.html'))
    for (const p of posts) expect(blog).toContain(`${p.title} ${p.date} • ${p.readingMinutes} min read`)
  })

  it('preserves every legacy heading anchor', () => {
    for (const p of posts) {
      const legacyIds = [...legacy(`posts/${p.slug}.html`).matchAll(/<h[1-6] id="([^"]+)"/g)].map((m) => m[1])
      expect(legacyIds.length).toBeGreaterThan(0)
      expect(p.toc.map((t) => t.id)).toEqual(expect.arrayContaining(legacyIds))
    }
  })

  it('links commits to jadmmu/jad.moe', () => {
    for (const p of posts) {
      expect(p.commit?.url).toMatch(/^https:\/\/github\.com\/jadmmu\/jad\.moe\/commit\/[0-9a-f]{40}$/)
    }
  })

  it('chains newer/older links', () => {
    posts.forEach((p, i) => {
      expect(p.newer?.slug).toBe(posts[i - 1]?.slug)
      expect(p.older?.slug).toBe(posts[i + 1]?.slug)
    })
  })

  it('has a lazily loadable body for every article', async () => {
    for (const p of posts) {
      const load = bodies[p.slug]
      expect(load).toBeTypeOf('function')
      const { default: html } = await load!()
      expect(html.length).toBeGreaterThan(1000)
    }
  })
})

describe('projects', () => {
  const legacyProjects = normalize(legacy('projects.html'))
  const legacyHome = normalize(legacy('index.html'))

  it('migrates every legacy project', () => {
    const titles = [...legacy('projects.html').matchAll(/<h3>(.*?)<\/h3>/g)].map((m) => normalize(m[1]!).replace(/^WIP /, '').trim())
    expect(titles).toHaveLength(7)
    expect(projects.map((p) => p.title).sort()).toEqual(titles.sort())
  })

  it('preserves description, details and summary text verbatim, except the reworded Menagerie status', () => {
    const reworded = new Set(['mathematical-menagerie'])
    for (const p of projects) {
      expect(legacyProjects).toContain(plain(p.description))
      if (p.details && !reworded.has(p.id)) expect(legacyProjects).toContain(plain(p.details))
      if (p.summary) expect(legacyHome).toContain(plain(p.summary))
      for (const t of p.technologies) expect(legacyProjects).toContain(t)
    }
  })

  it('preserves repository links and documentation files', () => {
    for (const p of projects) {
      if (p.repositoryUrl) expect(legacy('projects.html')).toContain(`href="${p.repositoryUrl}"`)
      if (p.documentationUrl) expect(existsSync(path.join(root, 'public', p.documentationUrl))).toBe(true)
    }
  })

  it('features the same projects as the legacy homepage', () => {
    expect(projects.filter((p) => p.featured).map((p) => p.title)).toEqual(['AQUADESIC', 'phi', 'haskompile'])
  })

  it('only references posts that exist', () => {
    const slugs = new Set(posts.map((p) => p.slug))
    for (const p of projects) for (const s of p.relatedPosts ?? []) expect(slugs.has(s)).toBe(true)
  })

  it('has unique ids', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length)
  })
})

describe('static page content', () => {
  it('keeps the technical background, reading list and personal note from the legacy About page', () => {
    const about = normalize(legacy('about.html'))
    for (const text of [aboutExperience, aboutOutside, ...aboutReading.map((r) => r.title)]) expect(about).toContain(text)
    const legacyInterests = ['PDE analysis and classical analysis', 'Compiler architecture and optimization', 'Kernel programming and operating systems', 'Graphics programming and rendering techniques']
    const current = aboutInterests.flatMap((g) => g.items)
    for (const item of legacyInterests) expect(current).toContain(item)
  })

  it('preserves Research and Interests text', () => {
    const research = normalize(legacy('research.html'))
    const derived = new Set(['incompressible-regularity-tooling'])
    for (const r of currentResearch) {
      if (derived.has(r.id)) expect(projects.find((p) => p.id === r.projectId)?.details).toMatch(/dyadic-besov-analyzer is built and working/)
      else expect(research).toContain(plain(r.body))
    }
    const interestsPage = normalize(legacy('interests.html'))
    for (const i of interests) expect(interestsPage).toContain(i.body)
  })

  it('preserves the homepage contact details', () => {
    const home = normalize(legacy('index.html'))
    for (const link of [...contactLinks, ...socialLinks]) {
      if (link.href?.startsWith('http')) expect(legacy('index.html')).toContain(link.href)
    }
    expect(home).toContain(profile.email)
  })
})

describe('academic identity', () => {
  const sources = [aboutStudy, profile.intro, ...PRIMARY_MENU.map((m) => m.meta)]

  it('never claims a completed degree', () => {
    for (const text of sources) expect(text).not.toMatch(/(B\.?S\.?|B\.?A\.?|bachelor|degree|graduated|minor)/i)
  })

  it('states undergraduate status and the intended dual major', () => {
    expect(academic).toEqual({ institution: 'Youngstown State University', status: 'Undergraduate student', intendedMajor: 'Philosophy and Mechanical Engineering' })
    expect(aboutStudy).toMatch(/working toward a dual major in Philosophy and Mechanical Engineering/)
    expect(profile.intro).toContain(academic.institution)
  })

  it('organizes exploratory interests by the three disciplines', () => {
    expect(DOMAIN_INFO.philosophia.subjects).toContain('Philosophy of science')
    expect(DOMAIN_INFO.mechanica.subjects).toContain('Dynamic soaring')
    expect(DOMAIN_INFO.scientia.subjects).toContain('Mathematical modeling')
  })

  it('uses no internal audit vocabulary in public copy', () => {
    const copy = JSON.stringify([currentResearch, projects, interests, reports, DOMAIN_INFO])
    for (const phrase of [/manifests only/i, /status not stated/i, /no artifacts claimed/i, /none published/i]) expect(copy).not.toMatch(phrase)
  })
})

describe('reports', () => {
  it('lists every report that research links to', () => {
    for (const r of currentResearch) if (r.documentUrl) expect(reports.map((x) => x.url)).toContain(r.documentUrl)
    for (const r of reports) expect(existsSync(path.join(root, 'public', r.url))).toBe(true)
  })
})

describe('public assets', () => {
  it.each([
    'CNAME',
    'rss.xsl',
    'assets/resume.pdf',
    'assets/phi.pdf',
    'assets/aquadesic_thesis.pdf',
    'assets/images/jadpfp.jpg',
    'assets/images/oldjadpfp.jpg',
    'assets/images/banner.jpg',
    'assets/images/tabicon.png',
    'banners/abanner.jpg',
  ])('%s exists', (file) => expect(existsSync(path.join(root, 'public', file))).toBe(true))

  it('keeps CNAME as jad.moe', () => {
    expect(readFileSync(path.join(root, 'public/CNAME'), 'utf8').trim()).toBe('jad.moe')
  })
})

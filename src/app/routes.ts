export const SECTIONS = ['home', 'about', 'projects', 'research', 'interests', 'writing', 'reports', 'contact'] as const
export type Section = (typeof SECTIONS)[number]

import { DOMAINS, type Domain } from '../content/domains.ts'
import { projects } from '../content/projects.ts'

export { DOMAINS, type Domain }

const LEGACY_REALMS = new Map<string, Domain>([
  ['inferno', 'philosophia'],
  ['purgatorio', 'mechanica'],
  ['paradiso', 'scientia'],
])

export type ExperienceMode = 'index' | 'pilgrimage'

export type Destination =
  | { kind: 'section'; section: Section }
  | { kind: 'post'; slug: string }
  | { kind: 'project'; id: string }
  | { kind: 'pilgrimage'; domain: Domain | null }
  | { kind: 'not-found'; pathname: string }

const SECTION_FILES: Record<Section, string> = {
  home: 'index',
  about: 'about',
  projects: 'projects',
  research: 'research',
  interests: 'interests',
  writing: 'blog',
  reports: 'reports',
  contact: 'contact',
}

const FILE_SECTIONS = new Map(Object.entries(SECTION_FILES).map(([s, f]) => [f, s as Section]))

const PROJECT_IDS: ReadonlySet<string> = new Set(projects.map((p) => p.id))

const isDomain = (value: string): value is Domain => (DOMAINS as readonly string[]).includes(value)

export function pathFor(dest: Destination): string {
  switch (dest.kind) {
    case 'section':
      return dest.section === 'home' ? '/' : `/${SECTION_FILES[dest.section]}.html`
    case 'post':
      return `/posts/${dest.slug}.html`
    case 'project':
      return `/projects/${dest.id}.html`
    case 'pilgrimage':
      return dest.domain ? `/studiolo/${dest.domain}.html` : '/studiolo.html'
    case 'not-found':
      return dest.pathname
  }
}

export function resolvePath(pathname: string, knownPosts: ReadonlySet<string>): Destination {
  const segments = pathname
    .replace(/\/{2,}/g, '/')
    .replace(/^\/|\/$/g, '')
    .split('/')
    .filter(Boolean)
    .map((s) => s.replace(/\.html$/, ''))
  const [first, second, ...rest] = segments
  if (rest.length > 0) return { kind: 'not-found', pathname }
  if (first === undefined) return { kind: 'section', section: 'home' }
  if (second === undefined) {
    const section = FILE_SECTIONS.get(first)
    if (section) return { kind: 'section', section }
    if (first === 'studiolo' || first === 'pilgrimage') return { kind: 'pilgrimage', domain: null }
    return { kind: 'not-found', pathname }
  }
  if (first === 'posts' && knownPosts.has(second)) return { kind: 'post', slug: second }
  if (first === 'projects' && PROJECT_IDS.has(second)) return { kind: 'project', id: second }
  if (first === 'studiolo' && isDomain(second)) return { kind: 'pilgrimage', domain: second }
  const legacy = first === 'pilgrimage' ? LEGACY_REALMS.get(second) : undefined
  if (legacy) return { kind: 'pilgrimage', domain: legacy }
  return { kind: 'not-found', pathname }
}

export function modeOf(dest: Destination): ExperienceMode {
  return dest.kind === 'pilgrimage' ? 'pilgrimage' : 'index'
}

export type ThemeId = 'index' | Domain

export function themeOf(dest: Destination): ThemeId {
  return dest.kind === 'pilgrimage' && dest.domain ? dest.domain : 'index'
}

export function sameDestination(a: Destination, b: Destination): boolean {
  return pathFor(a) === pathFor(b)
}

export function staticDestinations(postSlugs: readonly string[]): Destination[] {
  return [
    ...SECTIONS.map((section): Destination => ({ kind: 'section', section })),
    ...postSlugs.map((slug): Destination => ({ kind: 'post', slug })),
    ...projects.map((p): Destination => ({ kind: 'project', id: p.id })),
    { kind: 'pilgrimage', domain: null },
    ...DOMAINS.map((domain): Destination => ({ kind: 'pilgrimage', domain })),
  ]
}

export const LEGACY_ALIASES: readonly { path: string; dest: Destination }[] = [
  { path: '/pilgrimage.html', dest: { kind: 'pilgrimage', domain: null } },
  ...[...LEGACY_REALMS].map(([realm, domain]) => ({ path: `/pilgrimage/${realm}.html`, dest: { kind: 'pilgrimage', domain } as Destination })),
]

export function outputFileFor(dest: Destination): string {
  if (dest.kind === 'not-found') return '404.html'
  const path = pathFor(dest)
  return path === '/' ? 'index.html' : path.slice(1)
}

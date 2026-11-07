export const SECTIONS = ['home', 'about', 'projects', 'research', 'interests', 'writing', 'reports', 'contact'] as const
export type Section = (typeof SECTIONS)[number]

export const REALMS = ['inferno', 'purgatorio', 'paradiso'] as const
export type Realm = (typeof REALMS)[number]

export type ExperienceMode = 'index' | 'pilgrimage'

export type Destination =
  | { kind: 'section'; section: Section }
  | { kind: 'post'; slug: string }
  | { kind: 'pilgrimage'; realm: Realm | null }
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

const isRealm = (value: string): value is Realm => (REALMS as readonly string[]).includes(value)

export function pathFor(dest: Destination): string {
  switch (dest.kind) {
    case 'section':
      return dest.section === 'home' ? '/' : `/${SECTION_FILES[dest.section]}.html`
    case 'post':
      return `/posts/${dest.slug}.html`
    case 'pilgrimage':
      return dest.realm ? `/pilgrimage/${dest.realm}.html` : '/pilgrimage.html'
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
    if (first === 'pilgrimage') return { kind: 'pilgrimage', realm: null }
    return { kind: 'not-found', pathname }
  }
  if (first === 'posts' && knownPosts.has(second)) return { kind: 'post', slug: second }
  if (first === 'pilgrimage' && isRealm(second)) return { kind: 'pilgrimage', realm: second }
  return { kind: 'not-found', pathname }
}

export function modeOf(dest: Destination): ExperienceMode {
  return dest.kind === 'pilgrimage' ? 'pilgrimage' : 'index'
}

export type ThemeId = 'index' | Realm

export function themeOf(dest: Destination): ThemeId {
  return dest.kind === 'pilgrimage' && dest.realm ? dest.realm : 'index'
}

export function sameDestination(a: Destination, b: Destination): boolean {
  return pathFor(a) === pathFor(b)
}

export function staticDestinations(postSlugs: readonly string[]): Destination[] {
  return [
    ...SECTIONS.map((section): Destination => ({ kind: 'section', section })),
    ...postSlugs.map((slug): Destination => ({ kind: 'post', slug })),
    { kind: 'pilgrimage', realm: null },
    ...REALMS.map((realm): Destination => ({ kind: 'pilgrimage', realm })),
  ]
}

export function outputFileFor(dest: Destination): string {
  if (dest.kind === 'not-found') return '404.html'
  const path = pathFor(dest)
  return path === '/' ? 'index.html' : path.slice(1)
}

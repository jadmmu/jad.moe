import type { Destination, Section } from '../../app/routes.ts'
import { projects } from '../../content/projects.ts'
import { currentResearch } from '../../content/research.ts'
import { posts } from '../../content/posts.ts'
import { contactLinks, profile } from '../../content/profile.ts'

export interface MenuItem {
  section: Section
  label: string
  numeral: string
  meta: string
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export const PRIMARY_MENU: readonly MenuItem[] = [
  { section: 'about', label: 'About', numeral: '01', meta: 'Philosophy & Mech. Eng.' },
  { section: 'projects', label: 'Projects', numeral: '02', meta: plural(projects.length, 'artifact') },
  { section: 'research', label: 'Research', numeral: '03', meta: `${currentResearch.length} lines of inquiry` },
  { section: 'writing', label: 'Writings', numeral: '04', meta: plural(posts.length, 'essay') },
  { section: 'contact', label: 'Contact', numeral: '05', meta: plural(contactLinks.length, 'channel') },
]

export interface SecondaryLink {
  label: string
  to: Destination | string
  external?: boolean
}

export const SECONDARY_LINKS: readonly SecondaryLink[] = [
  { label: 'Interests', to: { kind: 'section', section: 'interests' } },
  { label: 'Reports', to: { kind: 'section', section: 'reports' } },
  { label: 'Résumé', to: profile.resume, external: true },
  { label: 'RSS', to: '/rss.xml', external: true },
]

export function sectionForMenu(dest: Destination): Section | null {
  if (dest.kind === 'post') return 'writing'
  if (dest.kind === 'project') return 'projects'
  if (dest.kind !== 'section') return null
  return PRIMARY_MENU.some((m) => m.section === dest.section) ? dest.section : null
}

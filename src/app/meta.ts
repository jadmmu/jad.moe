import { findPost } from '../content/posts.ts'
import { researchIntro } from '../content/research.ts'
import { interestsIntro } from '../content/interests.ts'
import { reportsIntro } from '../content/reports.ts'
import { aboutIntro } from '../content/about.ts'
import { profile } from '../content/profile.ts'
import { findProject } from '../content/projects.ts'
import { DOMAIN_INFO } from '../content/domains.ts'
import type { Destination, Section } from './routes.ts'

export const SITE_NAME = 'jad.moe'
export const SITE_ORIGIN = 'https://jad.moe'

export interface PageMeta {
  title: string
  description: string
}

const SECTION_META: Record<Section, PageMeta> = {
  home: { title: 'Jad Assaf — jad.moe', description: profile.intro },
  about: { title: 'About — Jad Assaf', description: aboutIntro[0] ?? '' },
  projects: { title: 'Projects — Jad Assaf', description: 'Projects by Jad Assaf: compilers, kernel programming, GPU simulation, and analysis tooling.' },
  research: { title: 'Research — Jad Assaf', description: researchIntro },
  interests: { title: 'Interests — Jad Assaf', description: interestsIntro },
  writing: { title: 'Writings — Jad Assaf', description: 'Articles by Jad Assaf.' },
  reports: { title: 'Technical Reports — Jad Assaf', description: reportsIntro },
  contact: { title: 'Contact — Jad Assaf', description: 'How to reach Jad Assaf.' },
}

const plainText = (s: string) => s.replace(/[`*_]/g, '')

export function pageMeta(dest: Destination): PageMeta {
  switch (dest.kind) {
    case 'section':
      return SECTION_META[dest.section]
    case 'post': {
      const post = findPost(dest.slug)
      return post ? { title: `${post.title} — Jad Assaf`, description: post.title } : notFoundMeta
    }
    case 'project': {
      const project = findProject(dest.id)
      return project ? { title: `${project.title} — Projects — Jad Assaf`, description: plainText(project.summary ?? project.description) } : notFoundMeta
    }
    case 'pilgrimage': {
      const name = dest.domain ? DOMAIN_INFO[dest.domain].name : 'The Studiolo'
      return { title: `${name} — jad.moe`, description: `${name}. Placeholder for the optional immersive experience.` }
    }
    case 'not-found':
      return notFoundMeta
  }
}

const notFoundMeta: PageMeta = { title: 'Page not found — jad.moe', description: 'There is no page at this address.' }

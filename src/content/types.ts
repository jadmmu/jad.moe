import type { Domain } from './domains.ts'

export type ProjectCategory = 'compiler' | 'kernel' | 'systems' | 'graphics' | 'math'

export type ProjectStatus = 'complete' | 'active'

export interface ImageRef {
  src: string
  alt: string
}

export interface Project {
  id: string
  title: string
  description: string
  summary?: string
  details?: string
  categories: readonly ProjectCategory[]
  technologies: readonly string[]
  status?: ProjectStatus
  repositoryUrl?: string
  documentationUrl?: string
  image?: ImageRef
  relatedPosts?: readonly string[]
  domains: readonly Domain[]
  featured?: boolean
}

export type ResearchStage = 'complete' | 'in-progress'

export interface ResearchEntry {
  id: string
  title: string
  body: string
  stage?: ResearchStage
  projectId?: string
  documentUrl?: string
}

export interface Interest {
  title: string
  body: string
  projectIds: readonly string[]
}

export type ContactKind = 'github' | 'discord' | 'email' | 'x' | 'linkedin' | 'resume'

export interface ContactLink {
  kind: ContactKind
  label: string
  value: string
  href?: string
}

export interface TocEntry {
  id: string
  text: string
  depth: 2 | 3
}

export interface CommitInfo {
  hash: string
  date: string
  url: string
}

export interface PostLink {
  slug: string
  title: string
}

export interface PostMeta {
  slug: string
  title: string
  date: string
  readingMinutes: number
  toc: readonly TocEntry[]
  commit?: CommitInfo
  newer?: PostLink
  older?: PostLink
}

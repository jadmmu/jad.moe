import * as generated from 'virtual:divina/posts'
import type { PostMeta } from './types.ts'
import type { Domain } from './domains.ts'

export const posts = generated.posts as readonly PostMeta[]

export const bodies = generated.bodies as Readonly<Record<string, () => Promise<{ default: string }>>>

export const postSlugs: ReadonlySet<string> = new Set(posts.map((p) => p.slug))

export const findPost = (slug: string): PostMeta | undefined => posts.find((p) => p.slug === slug)

export const POST_DOMAINS: Readonly<Record<string, readonly Domain[]>> = {
  '2026-07-29-mathematical-menagerie': ['scientia'],
  '2026-07-27-ssa-construction': ['mechanica'],
  '2026-07-26-what-was-actually-hard': ['scientia', 'mechanica'],
  '2024-07-25-phi-verification-gap': ['scientia', 'mechanica'],
}

export const domainsOf = (slug: string): readonly Domain[] => POST_DOMAINS[slug] ?? []

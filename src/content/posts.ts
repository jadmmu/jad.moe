import * as generated from 'virtual:divina/posts'
import type { PostMeta } from './types.ts'

export const posts = generated.posts as readonly PostMeta[]

export const bodies = generated.bodies as Readonly<Record<string, () => Promise<{ default: string }>>>

export const postSlugs: ReadonlySet<string> = new Set(posts.map((p) => p.slug))

export const findPost = (slug: string): PostMeta | undefined => posts.find((p) => p.slug === slug)

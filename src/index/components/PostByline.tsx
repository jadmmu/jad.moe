import type { PostMeta } from '../../content/types.ts'

export function PostByline({ post, className = '' }: { post: PostMeta; className?: string }) {
  return (
    <p className={`text-sm text-fg-subtle ${className}`}>
      <time dateTime={post.date}>{post.date}</time> • {post.readingMinutes} min read
    </p>
  )
}

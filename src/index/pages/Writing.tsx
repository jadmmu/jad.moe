import { Rss } from 'lucide-react'
import { posts } from '../../content/posts.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { PostByline } from '../components/PostByline.tsx'

export default function Writing() {
  return (
    <>
      <PageHeader title="Blog">
        <a href="/rss.xml" className="inline-flex items-center gap-1.5">
          <Rss aria-hidden="true" size={16} />
          RSS Feed
        </a>
      </PageHeader>
      {posts.length === 0 ? (
        <p>Posts coming soon.</p>
      ) : (
        <ol className="space-y-6">
          {posts.map((post) => (
            <li key={post.slug} className="card">
              <h2 className="text-xl">
                <DestinationLink to={{ kind: 'post', slug: post.slug }} className="text-fg hover:text-accent-strong">
                  {post.title}
                </DestinationLink>
              </h2>
              <PostByline post={post} className="mt-2" />
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

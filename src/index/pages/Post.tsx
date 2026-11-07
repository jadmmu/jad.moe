import { lazy, Suspense, type ComponentType } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { bodies, findPost } from '../../content/posts.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { PostByline } from '../components/PostByline.tsx'
import NotFound from './NotFound.tsx'

const bodyComponents = new Map<string, ComponentType>()

function bodyFor(slug: string): ComponentType | undefined {
  const load = bodies[slug]
  if (!load) return undefined
  let Body = bodyComponents.get(slug)
  if (!Body) {
    Body = lazy(async () => {
      const [{ default: PostBody }, { default: html }] = await Promise.all([import('./PostBody.tsx'), load()])
      return { default: () => <PostBody html={html} /> }
    })
    bodyComponents.set(slug, Body)
  }
  return Body
}

export default function Post({ slug }: { slug: string }) {
  const post = findPost(slug)
  const Body = bodyFor(slug)
  if (!post || !Body) return <NotFound />

  return (
    <>
      <article aria-labelledby="post-title">
        <header className="mb-8">
          <h1 id="post-title" className="text-3xl">
            {post.title}
          </h1>
          <PostByline post={post} className="mt-3" />
          {post.commit && (
            <p className="mt-1 text-sm text-fg-subtle">
              Last updated: <time dateTime={post.commit.date}>{post.commit.date}</time> •{' '}
              <ExternalLink href={post.commit.url}>Commit {post.commit.hash.slice(0, 7)}</ExternalLink>
            </p>
          )}
        </header>
        {post.toc.length > 0 && (
          <nav aria-labelledby="toc-heading" className="card mb-10">
            <h2 id="toc-heading" className="mb-3 text-lg">
              Table of Contents
            </h2>
            <ul className="space-y-1.5">
              {post.toc.map((entry) => (
                <li key={entry.id} className={entry.depth === 3 ? 'pl-4' : undefined}>
                  <a href={`#${entry.id}`} className="text-fg-muted hover:text-accent">
                    {entry.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <Suspense fallback={<p aria-busy="true">Loading article…</p>}>
          <Body />
        </Suspense>
      </article>
      {(post.older || post.newer) && (
        <nav aria-label="More posts" className="mt-12 flex justify-between gap-4 border-t border-border pt-8 text-sm">
          {post.older ? (
            <DestinationLink to={{ kind: 'post', slug: post.older.slug }} className="inline-flex items-center gap-1.5" rel="prev">
              <ArrowLeft aria-hidden="true" size={16} /> Older<span className="sr-only">: {post.older.title}</span>
            </DestinationLink>
          ) : (
            <span />
          )}
          {post.newer && (
            <DestinationLink to={{ kind: 'post', slug: post.newer.slug }} className="inline-flex items-center gap-1.5" rel="next">
              Newer<span className="sr-only">: {post.newer.title}</span> <ArrowRight aria-hidden="true" size={16} />
            </DestinationLink>
          )}
        </nav>
      )}
    </>
  )
}

import { lazy, Suspense, type ComponentType } from 'react'
import { bodies, findPost } from '../../content/posts.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { Avatar } from '../components/Chrome.tsx'
import { identity } from '../../content/identity.ts'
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
    <div className="ch-article-layout">
      <article aria-labelledby="post-title" className="ch-article">
        <header className="ch-article__header">
          <p className="ch-head__kicker" data-reveal>
            <DestinationLink to={{ kind: 'section', section: 'writing' }} className="ch-head__back">
              Writings
            </DestinationLink>
          </p>
          <h1 id="post-title" className="ch-article__title" data-reveal>
            {post.title}
          </h1>
          <p className="ch-article__byline" data-reveal>
            <Avatar size="xs" />
            <span>{identity.name}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.date}>{post.date}</time>
            <span aria-hidden="true">·</span>
            <span>{post.readingMinutes} min read</span>
          </p>
          {post.commit && (
            <p className="ch-article__commit" data-reveal>
              Last updated <time dateTime={post.commit.date}>{post.commit.date}</time> ·{' '}
              <ExternalLink href={post.commit.url} className="ch-link">
                commit {post.commit.hash.slice(0, 7)}
              </ExternalLink>
            </p>
          )}
        </header>
        {post.toc.length > 0 && (
          <nav aria-labelledby="toc-heading" className="ch-toc">
            <h2 id="toc-heading" className="ch-toc__heading">
              Contents
            </h2>
            <ol className="ch-toc__list">
              {post.toc.map((entry) => (
                <li key={entry.id} data-depth={entry.depth}>
                  <a href={`#${entry.id}`} className="ch-toc__link">
                    {entry.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="ch-article__body">
          <Suspense fallback={<p aria-busy="true">Loading article…</p>}>
            <Body />
          </Suspense>
        </div>
      </article>
      {(post.older || post.newer) && (
        <nav aria-label="More posts" className="ch-pager">
          {post.older ? (
            <DestinationLink to={{ kind: 'post', slug: post.older.slug }} className="ch-pager__link" rel="prev">
              <span className="ch-pager__dir">Older</span>
              <span className="ch-pager__title">
                <span className="sr-only">: </span>
                {post.older.title}
              </span>
            </DestinationLink>
          ) : (
            <span />
          )}
          {post.newer && (
            <DestinationLink to={{ kind: 'post', slug: post.newer.slug }} className="ch-pager__link ch-pager__link--next" rel="next">
              <span className="ch-pager__dir">Newer</span>
              <span className="ch-pager__title">
                <span className="sr-only">: </span>
                {post.newer.title}
              </span>
            </DestinationLink>
          )}
        </nav>
      )}
    </div>
  )
}

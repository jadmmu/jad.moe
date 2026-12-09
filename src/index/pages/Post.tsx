import { lazy, Suspense, type ComponentType } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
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
    <div className="dv-article-layout">
      <article aria-labelledby="post-title" className="dv-article">
        <header className="dv-article__header">
          <p className="dv-page-header__kicker dv-annotation" data-reveal>
            <span className="dv-page-header__numeral">04</span>
            <span>
              Writings · <time dateTime={post.date}>{post.date}</time> · {post.readingMinutes} min read
            </span>
          </p>
          <h1 id="post-title" className="dv-article__title dv-literary" data-reveal>
            {post.title}
          </h1>
          <p className="dv-article__author" data-reveal>
            <Avatar size="xs" />
            <span>{identity.name}</span>
          </p>
          {post.commit && (
            <p className="dv-article__commit dv-annotation" data-reveal>
              Last updated: <time dateTime={post.commit.date}>{post.commit.date}</time> ·{' '}
              <ExternalLink href={post.commit.url} className="dv-link">
                Commit {post.commit.hash.slice(0, 7)}
              </ExternalLink>
            </p>
          )}
        </header>
        {post.toc.length > 0 && (
          <nav aria-labelledby="toc-heading" className="dv-toc" data-reveal>
            <h2 id="toc-heading" className="dv-toc__heading dv-annotation">
              Table of Contents
            </h2>
            <ol className="dv-toc__list">
              {post.toc.map((entry) => (
                <li key={entry.id} data-depth={entry.depth}>
                  <a href={`#${entry.id}`} className="dv-toc__link">
                    {entry.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="dv-article__body">
          <Suspense fallback={<p aria-busy="true">Loading article…</p>}>
            <Body />
          </Suspense>
        </div>
      </article>
      {(post.older || post.newer) && (
        <nav aria-label="More posts" className="dv-pager">
          {post.older ? (
            <DestinationLink to={{ kind: 'post', slug: post.older.slug }} className="dv-pager__link" rel="prev">
              <span className="dv-annotation">
                <ArrowLeft aria-hidden="true" size={12} /> Older
              </span>
              <span className="dv-pager__title dv-literary">
                <span className="sr-only">: </span>
                {post.older.title}
              </span>
            </DestinationLink>
          ) : (
            <span />
          )}
          {post.newer && (
            <DestinationLink to={{ kind: 'post', slug: post.newer.slug }} className="dv-pager__link dv-pager__link--next" rel="next">
              <span className="dv-annotation">
                Newer <ArrowRight aria-hidden="true" size={12} />
              </span>
              <span className="dv-pager__title dv-literary">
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

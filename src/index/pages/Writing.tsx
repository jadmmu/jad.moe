import { Rss } from 'lucide-react'
import { domainsOf, posts } from '../../content/posts.ts'
import { DOMAIN_INFO } from '../../content/domains.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

export default function Writing() {
  return (
    <>
      <PageHeader title="Writings" kicker={`Litterae · ${posts.length} essays`} />
      <p className="dv-feed" data-reveal>
        <a href="/rss.xml" className="dv-feed__link">
          <Rss aria-hidden="true" size={14} />
          RSS Feed
        </a>
      </p>
      {posts.length === 0 ? (
        <p>Posts coming soon.</p>
      ) : (
        <ol className="dv-codex">
          {posts.map((post, i) => (
            <li key={post.slug} className="dv-codex__entry" data-reveal>
              <p className="dv-codex__folio" aria-hidden="true">
                {String(posts.length - i).padStart(2, '0')}
              </p>
              <h2 className="dv-codex__title dv-literary">
                <DestinationLink to={{ kind: 'post', slug: post.slug }} className="dv-codex__link">
                  {post.title}
                </DestinationLink>
              </h2>
              <p className="dv-codex__meta dv-annotation">
                <time dateTime={post.date}>{post.date}</time>
                <span aria-hidden="true">·</span>
                {post.readingMinutes} min read
                {domainsOf(post.slug).map((d) => (
                  <span key={d} className="dv-codex__domain">
                    {DOMAIN_INFO[d].name}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

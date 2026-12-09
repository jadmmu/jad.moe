import { domainsOf, posts } from '../../content/posts.ts'
import { DOMAIN_INFO } from '../../content/domains.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ChapterHeader, ChapterPlateArt } from '../chapter/Chapter.tsx'
import { WRITING_CANDIDATES } from '../scene/specs.ts'
import { useWritingArt } from '../scene/useWritingArt.ts'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const dayMonth = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[(m ?? 1) - 1]}`
}

const byYear = posts.reduce<[string, (typeof posts)[number][]][]>((groups, post) => {
  const year = post.date.slice(0, 4)
  const last = groups.at(-1)
  if (last?.[0] === year) last[1].push(post)
  else groups.push([year, [post]])
  return groups
}, [])

export default function Writing() {
  const writingArt = useWritingArt()
  return (
    <div className="ch-library">
      <ChapterPlateArt plate="writing" spec={WRITING_CANDIDATES[writingArt].plate} key={writingArt} sizes="(min-width: 64rem) 80vw, 100vw" className="ch-library__band" />
      <ChapterHeader
        numeral="IV"
        kicker="Chapter"
        title="Writings"
        lead={
          <>
            Essays and technical articles, newest first.{' '}
            <a href="/rss.xml" className="ch-link">
              Subscribe by RSS
            </a>
            .
          </>
        }
        className="ch-library__head"
      />
      {posts.length === 0 ? (
        <p className="ch-appendix__note">Posts coming soon.</p>
      ) : (
        byYear.map(([year, entries]) => (
          <section key={year} className="ch-library__year" aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`} className="ch-library__year-label" data-reveal>
              {year}
            </h2>
            <ol className="ch-library__list">
              {entries.map((post) => (
                <li key={post.slug} className="ch-library__entry" data-reveal>
                  <time dateTime={post.date} className="ch-library__date">
                    {dayMonth(post.date)}
                  </time>
                  <h3 className="ch-library__title">
                    <DestinationLink to={{ kind: 'post', slug: post.slug }} className="ch-library__link">
                      {post.title}
                    </DestinationLink>
                  </h3>
                  <p className="ch-library__meta">
                    {post.readingMinutes} min read
                    {domainsOf(post.slug).map((d) => (
                      <span key={d}> · {DOMAIN_INFO[d].plain}</span>
                    ))}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  )
}

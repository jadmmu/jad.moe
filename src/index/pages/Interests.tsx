import { interests, interestsIntro, practiceIntro } from '../../content/interests.ts'
import { DOMAINS, DOMAIN_INFO, type Domain } from '../../content/domains.ts'
import { findProject, projects } from '../../content/projects.ts'
import { domainsOf, posts } from '../../content/posts.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ChapterHeader } from '../chapter/Chapter.tsx'

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function WorkIn({ domain }: { domain: Domain }) {
  const filed = projects.filter((x) => x.domains.includes(domain))
  const essays = posts.filter((x) => domainsOf(x.slug).includes(domain)).length
  if (filed.length + essays === 0) return <p className="ch-domains__tally">Reading so far; no projects or essays yet.</p>
  return (
    <p className="ch-domains__tally">
      Filed here so far:{' '}
      {filed.map((p, i) => (
        <span key={p.id}>
          {i > 0 && ', '}
          <DestinationLink to={{ kind: 'project', id: p.id }} className="ch-link">
            {p.title}
          </DestinationLink>
        </span>
      ))}
      {essays > 0 && `${filed.length ? '; ' : ''}${plural(essays, 'essay')}`}.
    </p>
  )
}

export default function Interests() {
  return (
    <div className="ch-appendix">
      <ChapterHeader kicker="Research · Appendix" back={{ kind: 'section', section: 'research' }} title="Areas of Interest" lead={interestsIntro} />
      <section aria-labelledby="domains-heading" className="ch-domains">
        <h2 id="domains-heading" className="ch-section-title" data-reveal>
          Exploratory directions
        </h2>
        <ol className="ch-domains__list">
          {DOMAINS.map((d) => {
            const info = DOMAIN_INFO[d]
            return (
              <li key={d} className="ch-domains__entry" data-reveal>
                <p className="ch-domains__numeral" aria-hidden="true">
                  {info.numeral}
                </p>
                <h3 className="ch-domains__name">{info.name}</h3>
                <p className="ch-domains__verb">
                  {info.verb} <span className="ch-domains__plain">{info.plain}</span>
                </p>
                <ul className="ch-domains__subjects">
                  {info.subjects.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <WorkIn domain={d} />
              </li>
            )
          })}
        </ol>
      </section>
      <section aria-labelledby="practice-heading" className="ch-practice">
        <h2 id="practice-heading" className="ch-section-title" data-reveal>
          Established practice
        </h2>
        <p className="ch-appendix__note" data-reveal>
          {practiceIntro}
        </p>
        <ol className="ch-interests">
          {interests.map((interest, i) => (
            <li key={interest.title} className="ch-interests__entry" data-reveal>
              <p className="ch-interests__mark" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="ch-interests__title">{interest.title}</h3>
              <p className="ch-interests__body">{interest.body}</p>
              <p className="ch-interests__evidence">
                <span>See </span>
                {interest.projectIds.map((id, j) => (
                  <span key={id}>
                    {j > 0 && ', '}
                    <DestinationLink to={{ kind: 'project', id }} className="ch-link">
                      {findProject(id)?.title ?? id}
                    </DestinationLink>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

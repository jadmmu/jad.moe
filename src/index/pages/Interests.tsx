import { interests, interestsIntro } from '../../content/interests.ts'
import { DOMAINS, DOMAIN_INFO } from '../../content/domains.ts'
import { projects } from '../../content/projects.ts'
import { domainsOf, posts } from '../../content/posts.ts'
import { ChapterHeader } from '../chapter/Chapter.tsx'

const workIn = (d: (typeof DOMAINS)[number]) => ({
  projects: projects.filter((p) => p.domains.includes(d)).length,
  essays: posts.filter((p) => domainsOf(p.slug).includes(d)).length,
})

const tally = (n: number, word: string) => (n === 0 ? `No ${word}s yet` : `${n} ${word}${n === 1 ? '' : 's'}`)

export default function Interests() {
  return (
    <div className="ch-appendix">
      <ChapterHeader kicker="Research · Appendix" back={{ kind: 'section', section: 'research' }} title="Areas of Interest" lead={interestsIntro} />
      <p className="ch-appendix__note" data-reveal>
        Exploratory. These are directions of reading and practice, not completed research.
      </p>
      <ol className="ch-interests">
        {interests.map((interest, i) => (
          <li key={interest.title} className="ch-interests__entry" data-reveal>
            <p className="ch-interests__mark" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </p>
            <h2 className="ch-interests__title">{interest.title}</h2>
            <p className="ch-interests__body">{interest.body}</p>
          </li>
        ))}
      </ol>
      <section aria-labelledby="domains-heading" className="ch-domains">
        <h2 id="domains-heading" className="ch-section-title" data-reveal>
          Domains
        </h2>
        <ol className="ch-domains__list">
          {DOMAINS.map((d) => {
            const info = DOMAIN_INFO[d]
            const work = workIn(d)
            return (
              <li key={d} className="ch-domains__entry" data-reveal>
                <p className="ch-domains__numeral" aria-hidden="true">
                  {info.numeral}
                </p>
                <h3 className="ch-domains__name">{info.name}</h3>
                <p className="ch-domains__verb">
                  {info.verb} <span className="ch-domains__plain">{info.plain}</span>
                </p>
                <p className="ch-domains__subjects">{info.subjects.join(' · ')}</p>
                <p className="ch-domains__tally">
                  {tally(work.projects, 'project')} · {tally(work.essays, 'essay')}
                </p>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

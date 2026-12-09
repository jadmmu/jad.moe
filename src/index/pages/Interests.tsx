import { interests, interestsIntro } from '../../content/interests.ts'
import { DOMAINS, DOMAIN_INFO } from '../../content/domains.ts'
import { projects } from '../../content/projects.ts'
import { domainsOf, posts } from '../../content/posts.ts'
import { PageHeader } from '../components/PageHeader.tsx'

const workIn = (d: (typeof DOMAINS)[number]) => ({
  projects: projects.filter((p) => p.domains.includes(d)).length,
  essays: posts.filter((p) => domainsOf(p.slug).includes(d)).length,
})

const tally = (n: number, word: string) => (n === 0 ? `No ${word}s yet` : `${n} ${word}${n === 1 ? '' : 's'}`)

export default function Interests() {
  return (
    <>
      <PageHeader title="Areas of Interest" kicker="Studia · Exploratory">
        {interestsIntro}
      </PageHeader>
      <div className="dv-studia">
        {interests.map((interest, i) => (
          <section key={interest.title} className="dv-studia__entry" data-reveal>
            <p className="dv-studia__mark" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </p>
            <h2 className="dv-studia__title dv-literary">{interest.title}</h2>
            <p className="dv-studia__body">{interest.body}</p>
          </section>
        ))}
      </div>
      <section aria-labelledby="domains-heading" className="dv-domains">
        <h2 id="domains-heading" className="dv-section-heading" data-reveal>
          Domains
        </h2>
        <ol className="dv-domains__list">
          {DOMAINS.map((d) => {
            const info = DOMAIN_INFO[d]
            const work = workIn(d)
            return (
              <li key={d} className="dv-domains__entry" data-reveal>
                <p className="dv-domains__numeral" aria-hidden="true">
                  {info.numeral}
                </p>
                <h3 className="dv-domains__name dv-display">{info.name}</h3>
                <p className="dv-domains__verb dv-literary">
                  {info.verb} <span className="dv-domains__plain">{info.plain}</span>
                </p>
                <p className="dv-domains__subjects">{info.subjects.join(' · ')}</p>
                <p className="dv-domains__tally dv-annotation">
                  {tally(work.projects, 'project')} · {tally(work.essays, 'essay')}
                </p>
              </li>
            )
          })}
        </ol>
      </section>
    </>
  )
}

import { interests, interestsIntro } from '../../content/interests.ts'
import { PageHeader } from '../components/PageHeader.tsx'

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
    </>
  )
}

import { aboutIntro, aboutSections } from '../../content/about.ts'
import { Inline } from '../components/Inline.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

export default function About() {
  const [lead, ...rest] = aboutIntro
  return (
    <>
      <PageHeader title="About" kicker="Auctor">
        {lead}
      </PageHeader>
      {rest.map((p) => (
        <p key={p} className="dv-aside-note" data-reveal>
          {p}
        </p>
      ))}
      <div className="dv-chapters">
        {aboutSections.map((section, i) => (
          <section key={section.heading} className="dv-chapter" data-reveal aria-labelledby={`about-${i}`}>
            <p className="dv-chapter__mark" aria-hidden="true">
              {ROMAN[i]}
            </p>
            <h2 id={`about-${i}`} className="dv-chapter__heading dv-display">
              {section.heading}
            </h2>
            <div className="dv-chapter__body">
              {section.paragraphs?.map((p) => (
                <p key={p}>
                  <Inline text={p} />
                </p>
              ))}
              {section.list && (
                <ol className="dv-chapter__list">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}

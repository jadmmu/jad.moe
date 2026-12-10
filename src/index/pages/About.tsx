import { aboutBackground, aboutCurrentWork, aboutDirection, aboutFocus, aboutInterests, aboutOutside, aboutReading, aboutStudy } from '../../content/about.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ChapterHeader, ChapterPlateArt, Meta } from '../chapter/Chapter.tsx'
import { Inline } from '../components/Inline.tsx'

export default function About() {
  return (
    <div className="ch-about">
      <ChapterPlateArt plate="about" sizes="(min-width: 64rem) 46vw, 100vw" className="ch-about__portrait" />
      <div className="ch-about__text">
        <ChapterHeader numeral="I" kicker="Chapter" title="About" lead={aboutFocus} />

        <dl className="ch-about__standing" data-reveal>
          <Meta label="Study">{aboutStudy}</Meta>
          <Meta label="Direction">{aboutDirection}</Meta>
          <Meta label="Current work">
            <Inline text={aboutCurrentWork} />
          </Meta>
          <Meta label="Background">{aboutBackground}</Meta>
        </dl>

        <section className="ch-about__section" aria-labelledby="about-interests" data-reveal>
          <h2 id="about-interests" className="ch-section-title">
            Interests
          </h2>
          <dl className="ch-about__groups">
            {aboutInterests.map((group) => (
              <div key={group.heading} className="ch-about__group">
                <dt className="ch-about__group-name">{group.heading}</dt>
                <dd className="ch-about__group-items">
                  <ul className="ch-about__interests">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ch-about__section" aria-labelledby="about-reading" data-reveal>
          <h2 id="about-reading" className="ch-section-title">
            Current Reading
          </h2>
          <ul className="ch-about__reading">
            {aboutReading.map((r) => (
              <li key={r.title}>
                <cite>{r.title}</cite>
                {r.author && <span className="ch-about__author">{r.author}</span>}
              </li>
            ))}
          </ul>
        </section>

        <section className="ch-about__section" aria-labelledby="about-outside" data-reveal>
          <h2 id="about-outside" className="ch-section-title">
            Elsewhere
          </h2>
          <p className="ch-about__outside">{aboutOutside}</p>
        </section>

        <p className="ch-about__invitation" data-reveal>
          If you&apos;re interested in my work or just want to get in touch, the{' '}
          <DestinationLink to={{ kind: 'section', section: 'contact' }} className="ch-link">
            Contact
          </DestinationLink>{' '}
          chapter lists every way to reach me.
        </p>
      </div>
    </div>
  )
}

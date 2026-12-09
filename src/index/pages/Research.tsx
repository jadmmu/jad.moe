import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { projects } from '../../content/projects.ts'
import { RESEARCH_STAGES, UNSTATED_STAGE, currentResearch, researchIntro } from '../../content/research.ts'
import { reports } from '../../content/reports.ts'
import { interests } from '../../content/interests.ts'
import { ChapterHeader, ChapterPlateArt } from '../chapter/Chapter.tsx'
import { Inline } from '../components/Inline.tsx'
import { ManuscriptFigure } from '../scene/Figures.tsx'

export default function Research() {
  return (
    <div className="ch-research">
      <ChapterPlateArt plate="research" sizes="(min-width: 64rem) 60vw, 100vw" className="ch-research__drawing" />
      <ChapterHeader numeral="III" kicker="Chapter" title="Research" lead={researchIntro} className="ch-research__head" />

      <section aria-labelledby="lines-heading" className="ch-inquiry">
        <h2 id="lines-heading" className="ch-section-title" data-reveal>
          Lines of inquiry
        </h2>
        <ol className="ch-inquiry__list">
          {currentResearch.map((entry, i) => {
            const project = projects.find((p) => p.id === entry.projectId)
            const stage = entry.stage ? RESEARCH_STAGES[entry.stage] : UNSTATED_STAGE
            return (
              <li key={entry.id} className="ch-inquiry__entry" data-reveal data-stage={entry.stage ?? 'unstated'}>
                <p className="ch-inquiry__mark" aria-hidden="true">
                  § {i + 1}
                </p>
                <article aria-labelledby={`research-${entry.id}`} className="ch-inquiry__body">
                  <p className="ch-inquiry__stage">
                    <span className="ch-inquiry__stage-label">{stage.label}</span>
                    <span className="ch-inquiry__stage-gloss">{stage.gloss}</span>
                  </p>
                  <h3 id={`research-${entry.id}`} className="ch-inquiry__title">
                    {entry.title}
                  </h3>
                  <p className="ch-inquiry__text">
                    <Inline text={entry.body} />
                  </p>
                  <ul className="ch-inquiry__apparatus">
                    {project && (
                      <li>
                        Artifact:{' '}
                        <DestinationLink to={{ kind: 'project', id: project.id }} className="ch-link">
                          {project.title}
                        </DestinationLink>
                      </li>
                    )}
                    {entry.documentUrl && (
                      <li>
                        <a href={entry.documentUrl} className="ch-link">
                          Read the full report (PDF)
                        </a>
                      </li>
                    )}
                  </ul>
                </article>
                {entry.id === 'gpu-fluid-dynamics' && <ManuscriptFigure id="vortex" number="1" className="ch-inquiry__figure" />}
              </li>
            )
          })}
        </ol>
      </section>

      <section aria-labelledby="appendices-heading" className="ch-appendices" data-reveal>
        <h2 id="appendices-heading" className="ch-section-title">
          Appendices
        </h2>
        <ul className="ch-appendices__list">
          <li>
            <DestinationLink to={{ kind: 'section', section: 'reports' }} className="ch-appendices__link">
              Technical Reports
            </DestinationLink>
            <span>{reports.length === 0 ? 'None published yet' : `${reports.length} published`}</span>
          </li>
          <li>
            <DestinationLink to={{ kind: 'section', section: 'interests' }} className="ch-appendices__link">
              Areas of Interest
            </DestinationLink>
            <span>{interests.length} exploratory directions, no artifacts claimed</span>
          </li>
        </ul>
      </section>
    </div>
  )
}

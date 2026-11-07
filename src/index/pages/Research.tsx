import { FileText } from 'lucide-react'
import { currentResearch, researchIntro } from '../../content/research.ts'
import { projects } from '../../content/projects.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { Inline } from '../components/Inline.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

export default function Research() {
  return (
    <>
      <PageHeader title="Research" kicker="Ratio · Current lines">
        {researchIntro}
      </PageHeader>
      <section aria-labelledby="current-research" className="dv-treatise">
        <h2 id="current-research" className="dv-section-heading" data-reveal>
          Current Research
        </h2>
        <ol className="dv-treatise__list">
          {currentResearch.map((entry, i) => {
            const project = projects.find((p) => p.id === entry.projectId)
            return (
              <li key={entry.id} className="dv-treatise__entry" data-reveal>
                <p className="dv-treatise__mark" aria-hidden="true">
                  § {i + 1}
                </p>
                <article aria-labelledby={`research-${entry.id}`} className="dv-treatise__body">
                  <h3 id={`research-${entry.id}`} className="dv-treatise__title dv-literary">
                    {entry.title}
                  </h3>
                  <p className="dv-treatise__text">
                    <Inline text={entry.body} />
                  </p>
                  <div className="dv-treatise__apparatus">
                    {project && (
                      <p className="dv-annotation">
                        Artifact ·{' '}
                        <DestinationLink to={{ kind: 'section', section: 'projects' }} className="dv-link">
                          {project.title}
                        </DestinationLink>
                      </p>
                    )}
                    {entry.documentUrl && (
                      <ExternalLink href={entry.documentUrl} className="dv-document">
                        <FileText aria-hidden="true" size={16} />
                        View Full Report (PDF)
                      </ExternalLink>
                    )}
                  </div>
                </article>
              </li>
            )
          })}
        </ol>
      </section>
      <p className="dv-continue" data-reveal>
        <DestinationLink to={{ kind: 'section', section: 'interests' }} className="dv-continue__link">
          See Areas of Interest →
        </DestinationLink>
      </p>
    </>
  )
}

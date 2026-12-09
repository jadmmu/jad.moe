import { reports, reportsIntro, reportsPendingNote } from '../../content/reports.ts'
import { currentResearch } from '../../content/research.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { ChapterHeader } from '../chapter/Chapter.tsx'

const attached = currentResearch.filter((r) => r.documentUrl)

export default function Reports() {
  return (
    <div className="ch-appendix">
      <ChapterHeader kicker="Research · Appendix" back={{ kind: 'section', section: 'research' }} title="Technical Reports" lead={reportsIntro} />
      {reports.length === 0 ? (
        <p className="ch-appendix__note" data-reveal>
          {reportsPendingNote}
        </p>
      ) : (
        <ol className="ch-interests">
          {reports.map((r) => (
            <li key={r.id} className="ch-interests__entry" data-reveal>
              <h2 className="ch-interests__title">
                <ExternalLink href={r.url} className="ch-link">
                  {r.title}
                </ExternalLink>
              </h2>
              <p className="ch-interests__body">{r.summary}</p>
            </li>
          ))}
        </ol>
      )}
      {attached.length > 0 && (
        <section aria-labelledby="attached-heading" className="ch-appendix__attached" data-reveal>
          <h2 id="attached-heading" className="ch-section-title">
            Reports attached to research
          </h2>
          <ul>
            {attached.map((r) => (
              <li key={r.id}>
                <a href={r.documentUrl} className="ch-link">
                  {r.title} (PDF)
                </a>
                <span>
                  {' '}
                  · from{' '}
                  <DestinationLink to={{ kind: 'section', section: 'research' }} className="ch-link">
                    Research
                  </DestinationLink>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

import { reports, reportsIntro } from '../../content/reports.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ChapterHeader } from '../chapter/Chapter.tsx'

const formatDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function Reports() {
  return (
    <div className="ch-appendix">
      <ChapterHeader kicker="Research · Appendix" back={{ kind: 'section', section: 'research' }} title="Technical Reports" lead={reportsIntro} />
      <ol className="ch-interests">
        {reports.map((r, i) => (
          <li key={r.id} className="ch-interests__entry" data-reveal data-report={r.id}>
            <p className="ch-interests__mark" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </p>
            <h2 className="ch-interests__title">
              <a href={r.url} className="ch-link">
                {r.title}
              </a>
            </h2>
            <p className="ch-interests__meta">
              <time dateTime={r.date}>{formatDate(r.date)}</time> · {r.pages} pages · PDF
            </p>
            <p className="ch-interests__body">{r.summary}</p>
            {r.projectId && (
              <p className="ch-interests__evidence">
                Accompanies{' '}
                <DestinationLink to={{ kind: 'project', id: r.projectId }} className="ch-link">
                  the {r.projectId} project
                </DestinationLink>
                .
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

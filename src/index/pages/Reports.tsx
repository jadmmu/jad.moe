import { reports, reportsIntro, reportsPendingNote } from '../../content/reports.ts'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

export default function Reports() {
  return (
    <>
      <PageHeader title="Technical Reports" kicker="Relatio">
        {reportsIntro}
      </PageHeader>
      {reports.length === 0 ? (
        <p className="dv-pending" data-reveal>
          {reportsPendingNote}
        </p>
      ) : (
        <ol className="dv-codex">
          {reports.map((r) => (
            <li key={r.id} className="dv-codex__entry" data-reveal>
              <h2 className="dv-codex__title dv-literary">
                <ExternalLink href={r.url} className="dv-codex__link">
                  {r.title}
                </ExternalLink>
              </h2>
              <p className="dv-codex__meta">{r.summary}</p>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

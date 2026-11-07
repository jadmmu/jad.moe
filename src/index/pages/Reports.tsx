import { reports, reportsIntro, reportsPendingNote } from '../../content/reports.ts'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

export default function Reports() {
  return (
    <>
      <PageHeader title="Technical Reports">{reportsIntro}</PageHeader>
      {reports.length === 0 ? (
        <p className="italic text-fg-subtle">{reportsPendingNote}</p>
      ) : (
        <ul className="space-y-6">
          {reports.map((r) => (
            <li key={r.id} className="card">
              <h2 className="text-xl">
                <ExternalLink href={r.url}>{r.title}</ExternalLink>
              </h2>
              <p className="mt-3 text-fg-muted">{r.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

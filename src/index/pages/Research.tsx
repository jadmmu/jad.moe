import { FileText } from 'lucide-react'
import { currentResearch, researchIntro } from '../../content/research.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { Inline } from '../components/Inline.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

export default function Research() {
  return (
    <>
      <PageHeader title="Research">{researchIntro}</PageHeader>
      <section aria-labelledby="current-research">
        <h2 id="current-research" className="mb-6 text-2xl">
          Current Research
        </h2>
        <div className="space-y-6">
          {currentResearch.map((entry) => (
            <article key={entry.id} className="card" aria-labelledby={`research-${entry.id}`}>
              <h3 id={`research-${entry.id}`} className="text-xl">
                {entry.title}
              </h3>
              <p className="mt-3 text-fg-muted">
                <Inline text={entry.body} />
              </p>
              {entry.documentUrl && (
                <p className="mt-4 text-sm">
                  <ExternalLink href={entry.documentUrl} className="inline-flex items-center gap-1.5">
                    <FileText aria-hidden="true" size={16} />
                    View Full Report (PDF)
                  </ExternalLink>
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
      <p className="mt-10 text-center">
        <DestinationLink to={{ kind: 'section', section: 'interests' }}>See Areas of Interest →</DestinationLink>
      </p>
    </>
  )
}

import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import type { Destination } from '../../app/routes.ts'
import { ChapterHeader } from '../chapter/Chapter.tsx'

const SUGGESTIONS: readonly { label: string; to: Destination }[] = [
  { label: 'Home', to: { kind: 'section', section: 'home' } },
  { label: 'Projects', to: { kind: 'section', section: 'projects' } },
  { label: 'Writings', to: { kind: 'section', section: 'writing' } },
]

export default function NotFound() {
  return (
    <div className="ch-appendix">
      <ChapterHeader kicker="Not found" title="Page not found" lead="There is no page at this address." />
      <ul className="ch-appendices__list" data-reveal>
        {SUGGESTIONS.map((s) => (
          <li key={s.label}>
            <DestinationLink to={s.to} className="ch-appendices__link">
              {s.label}
            </DestinationLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

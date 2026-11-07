import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import type { Destination } from '../../app/routes.ts'
import { PageHeader } from '../components/PageHeader.tsx'

const SUGGESTIONS: readonly { label: string; to: Destination }[] = [
  { label: 'Home', to: { kind: 'section', section: 'home' } },
  { label: 'Projects', to: { kind: 'section', section: 'projects' } },
  { label: 'Writings', to: { kind: 'section', section: 'writing' } },
]

export default function NotFound() {
  return (
    <>
      <PageHeader title="Page not found" kicker="Selva oscura">
        There is no page at this address.
      </PageHeader>
      <ul className="dv-channels">
        {SUGGESTIONS.map((s) => (
          <li key={s.label} className="dv-channels__row" data-reveal>
            <span className="dv-channels__label dv-annotation">Return</span>
            <span className="dv-channels__value">
              <DestinationLink to={s.to} className="dv-channels__link">
                {s.label}
              </DestinationLink>
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

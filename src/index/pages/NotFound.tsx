import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import type { Destination } from '../../app/routes.ts'
import { PageHeader } from '../components/PageHeader.tsx'

const SUGGESTIONS: readonly { label: string; to: Destination }[] = [
  { label: 'Home', to: { kind: 'section', section: 'home' } },
  { label: 'Projects', to: { kind: 'section', section: 'projects' } },
  { label: 'Blog', to: { kind: 'section', section: 'writing' } },
]

export default function NotFound() {
  return (
    <>
      <PageHeader title="Page not found">There is no page at this address.</PageHeader>
      <ul className="list-disc space-y-1 pl-6">
        {SUGGESTIONS.map((s) => (
          <li key={s.label}>
            <DestinationLink to={s.to}>{s.label}</DestinationLink>
          </li>
        ))}
      </ul>
    </>
  )
}

import { DestinationLink } from '../navigation/NavigationProvider.tsx'
import type { Section } from '../routes.ts'

const ITEMS: readonly { section: Section; label: string }[] = [
  { section: 'home', label: 'Home' },
  { section: 'about', label: 'About' },
  { section: 'projects', label: 'Projects' },
  { section: 'research', label: 'Research' },
  { section: 'interests', label: 'Interests' },
  { section: 'writing', label: 'Blog' },
  { section: 'reports', label: 'Reports' },
  { section: 'contact', label: 'Contact' },
]

export function SiteNav() {
  return (
    <nav aria-label="Primary" className="border-b border-border">
      <ul className="mx-auto flex max-w-measure flex-wrap gap-x-6 gap-y-2 px-6 py-5 font-mono text-sm">
        {ITEMS.map((item) => (
          <li key={item.section}>
            <DestinationLink
              to={{ kind: 'section', section: item.section }}
              className="text-fg-muted no-underline hover:text-fg aria-[current=page]:text-fg aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
            >
              {item.label}
            </DestinationLink>
          </li>
        ))}
        <li className="ml-auto">
          <DestinationLink to={{ kind: 'pilgrimage', realm: null }} className="text-fg-subtle no-underline hover:text-fg">
            Pilgrimage
          </DestinationLink>
        </li>
      </ul>
    </nav>
  )
}

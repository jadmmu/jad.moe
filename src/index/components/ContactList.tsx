import type { ContactLink } from '../../content/types.ts'
import { CopyEmail } from './CopyEmail.tsx'
import { ExternalLink } from './ExternalLink.tsx'

export function ContactList({ links, className = '' }: { links: readonly ContactLink[]; className?: string }) {
  return (
    <ul className={className}>
      {links.map((link) => (
        <li key={link.kind} className="flex flex-wrap items-center gap-2">
          <span className="text-fg-muted">{link.label}:</span>
          {link.href ? (
            link.kind === 'email' ? (
              <a href={link.href}>{link.value}</a>
            ) : (
              <ExternalLink href={link.href}>{link.value}</ExternalLink>
            )
          ) : (
            <span>{link.value}</span>
          )}
          {link.kind === 'email' && <CopyEmail email={link.value} />}
        </li>
      ))}
    </ul>
  )
}

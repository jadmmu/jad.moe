import { ArrowUpRight, MoveRight } from 'lucide-react'
import './chrome.css'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { useUiStore, type MotionPreference } from '../../app/store.ts'
import { useIsClient } from '../../app/useIsClient.ts'
import { socialLinks } from '../../content/profile.ts'
import { SECONDARY_LINKS } from '../menu/items.ts'
import { ExternalLink } from './ExternalLink.tsx'

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <DestinationLink to={{ kind: 'section', section: 'home' }} className="dv-wordmark">
      <span className="dv-wordmark__name dv-display">Jad Assaf</span>
      <span className="sr-only">(home)</span>
      {!compact && (
        <span className="dv-annotation dv-wordmark__sub" aria-hidden="true">
          Divina · The Index
        </span>
      )}
    </DestinationLink>
  )
}

export function SecondaryNav({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Secondary" className={`dv-secondary ${className}`}>
      <ul>
        {SECONDARY_LINKS.map((link) => (
          <li key={link.label}>
            {link.external && typeof link.to === 'string' ? (
              <a href={link.to} className="dv-secondary__link">
                {link.label}
              </a>
            ) : (
              <DestinationLink to={link.to} className="dv-secondary__link">
                {link.label}
              </DestinationLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function PilgrimageInvitation({ size = 'full' }: { size?: 'full' | 'compact' }) {
  return (
    <DestinationLink to={{ kind: 'pilgrimage', realm: null }} className={`dv-invitation dv-invitation--${size}`}>
      <span className="dv-invitation__kicker dv-annotation" aria-hidden="true">
        Optional · Immersive
      </span>
      <span className="dv-invitation__label">
        Enter the Pilgrimage
        <MoveRight aria-hidden="true" className="dv-invitation__arrow" />
      </span>
    </DestinationLink>
  )
}

export function SocialLinks({ className = '' }: { className?: string }) {
  return (
    <ul className={`dv-socials ${className}`}>
      {socialLinks.map((link) => (
        <li key={link.kind}>
          <ExternalLink href={link.href} className="dv-socials__link">
            {link.label}
            <ArrowUpRight aria-hidden="true" size={12} />
          </ExternalLink>
        </li>
      ))}
    </ul>
  )
}

const MOTION_OPTIONS: readonly { value: MotionPreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'reduce', label: 'Reduced' },
  { value: 'full', label: 'Full' },
]

export function MotionControl() {
  const isClient = useIsClient()
  const motion = useUiStore((s) => s.motion)
  const setMotion = useUiStore((s) => s.setMotion)
  if (!isClient) return null
  return (
    <label className="dv-motion dv-annotation">
      Motion
      <select value={motion} onChange={(e) => setMotion(e.target.value as MotionPreference)}>
        {MOTION_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Quotation({ className = '' }: { className?: string }) {
  return (
    <figure className={`dv-quote ${className}`}>
      <blockquote lang="it" className="dv-quote__text">
        Nel mezzo del cammin di nostra vita
      </blockquote>
      <figcaption className="dv-annotation">
        Dante Alighieri · <cite>Inferno</cite> I.1
      </figcaption>
    </figure>
  )
}

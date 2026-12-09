import type { CSSProperties } from 'react'
import './chrome.css'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { useUiStore, type MotionPreference } from '../../app/store.ts'
import { useIsClient } from '../../app/useIsClient.ts'
import { profile, socialLinks } from '../../content/profile.ts'
import { AVATARS, identity } from '../../content/identity.ts'
import type { Quotation as QuotationData } from '../../content/quotations.ts'
import { useAvatarId } from '../identity/useAvatar.ts'
import { SECONDARY_LINKS } from '../menu/items.ts'
import { CopyEmail } from './CopyEmail.tsx'
import { ExternalLink } from './ExternalLink.tsx'

export function Avatar({ size, className = '' }: { size: 'xs' | 'sm' | 'md' | 'lg'; className?: string }) {
  const avatar = AVATARS[useAvatarId()]
  const style = { '--avatar-src': `url("${avatar.ink}")`, '--avatar-aspect': avatar.aspect } as CSSProperties
  return (
    <span className={`dv-avatar dv-avatar--${size} ${className}`} style={style} aria-hidden="true" data-avatar={avatar.id}>
      <span className="dv-avatar__lines" />
    </span>
  )
}

export function Wordmark() {
  return (
    <DestinationLink to={{ kind: 'section', section: 'home' }} className="dv-wordmark">
      <Avatar size="xs" className="dv-wordmark__avatar" />
      <span className="dv-wordmark__name">{identity.name}</span>
      <span className="sr-only">(home)</span>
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

export function StudioloLink({ className = '' }: { className?: string }) {
  return (
    <DestinationLink to={{ kind: 'pilgrimage', domain: null }} className={`dv-studiolo ${className}`}>
      Enter the Studiolo <span aria-hidden="true">→</span>
    </DestinationLink>
  )
}

export function ContactLine({ className = '' }: { className?: string }) {
  return (
    <div className={`dv-contact-line ${className}`}>
      <p>
        <a href={`mailto:${profile.email}`} className="dv-contact-line__email">
          {profile.email}
        </a>
        <CopyEmail email={profile.email} />
      </p>
      <p>
        <a href={profile.resume}>Résumé (PDF)</a>
        <span aria-hidden="true"> · </span>
        Discord jadmmu
      </p>
    </div>
  )
}

export function SocialLinks({ className = '' }: { className?: string }) {
  return (
    <ul className={`dv-socials ${className}`}>
      {socialLinks.map((link) => (
        <li key={link.kind}>
          <ExternalLink href={link.href} className="dv-socials__link">
            {link.label}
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
    <label className="dv-motion">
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

export function Quotation({ quote, className = '' }: { quote: QuotationData; className?: string }) {
  return (
    <figure className={`dv-quote ${className}`}>
      <blockquote lang={quote.lang} className="dv-quote__text">
        {quote.text}
      </blockquote>
      <figcaption className="dv-quote__source">
        {quote.author}, <cite>{quote.work}</cite> {quote.locus}
        <span className="dv-quote__gloss">{quote.translation}</span>
      </figcaption>
    </figure>
  )
}

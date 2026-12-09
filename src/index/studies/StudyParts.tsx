import { Fragment } from 'react'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { identity } from '../../content/identity.ts'
import { profile } from '../../content/profile.ts'
import { homeQuotation } from '../../content/quotations.ts'
import { CopyEmail } from '../components/CopyEmail.tsx'
import { PRIMARY_MENU } from '../menu/items.ts'
import type { StudyKey } from './config.ts'

export function Disciplines({ className, separator = '/' }: { className: string; separator?: string }) {
  return (
    <p className={className}>
      {identity.disciplines.map((d, i) => (
        <Fragment key={d}>
          {i > 0 && (
            <span className="st-sep" aria-hidden="true">
              {` ${separator} `}
            </span>
          )}
          <span>{d}</span>
        </Fragment>
      ))}
    </p>
  )
}

export function ContactLine({ className }: { className: string }) {
  return (
    <div className={className}>
      <p>
        <a href={`mailto:${profile.email}`}>{profile.email}</a> <CopyEmail email={profile.email} />
      </p>
      <p>
        <a href={profile.resume}>Résumé (PDF)</a>
        <span aria-hidden="true"> · </span>
        Discord jadmmu
      </p>
    </div>
  )
}

export function StudioloLink({ className }: { className: string }) {
  return (
    <DestinationLink to={{ kind: 'pilgrimage', domain: null }} className={className}>
      Enter the Studiolo <span aria-hidden="true">→</span>
    </DestinationLink>
  )
}

export function Quote({ className }: { className: string }) {
  return (
    <figure className={className}>
      <blockquote lang={homeQuotation.lang}>{homeQuotation.text}</blockquote>
      <figcaption>
        {homeQuotation.author}, <cite>{homeQuotation.work}</cite> {homeQuotation.locus}
      </figcaption>
    </figure>
  )
}

export const labelFor = (key: StudyKey) => PRIMARY_MENU.find((m) => m.section === key)?.label ?? 'Index'

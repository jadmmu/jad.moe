import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import type { Destination } from '../../app/routes.ts'
import { profile } from '../../content/profile.ts'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import { sectionForMenu } from '../menu/items.ts'
import { MotionControl, SecondaryNav, SocialLinks, StudioloLink, Wordmark } from '../components/Chrome.tsx'
import './interior.css'
import '../chapter/chapters.css'

function MobileMenu() {
  const details = useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()
  const close = () => details.current?.removeAttribute('open')

  useEffect(close, [pathname])

  return (
    <details
      ref={details}
      className="ch-sheet"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !details.current?.open) return
        close()
        details.current.querySelector('summary')?.focus()
      }}
    >
      <summary className="ch-sheet__toggle">Menu</summary>
      <div className="ch-sheet__panel">
        <KineticMenu variant="sheet" onNavigate={close} />
        <SecondaryNav className="ch-sheet__secondary" />
        <StudioloLink />
        <SocialLinks />
      </div>
    </details>
  )
}

const chapterOf = (dest: Destination) => (dest.kind === 'post' ? 'article' : (sectionForMenu(dest) ?? (dest.kind === 'section' ? dest.section : 'other')))

export function InteriorFrame({ dest, children }: { dest: Destination; children: ReactNode }) {
  return (
    <div className="ch-interior" data-chapter={chapterOf(dest)}>
      <header className="ch-masthead">
        <Wordmark />
        <div className="ch-masthead__nav">
          <KineticMenu variant="masthead" />
        </div>
        <a href={profile.resume} className="ch-masthead__resume">
          Résumé
        </a>
        <MobileMenu />
      </header>
      <main id="main" tabIndex={-1} className="ch-interior__main">
        <div className="ch-interior__content" data-route-content>
          {children}
        </div>
      </main>
      <footer className="ch-colophon">
        <SecondaryNav />
        <SocialLinks />
        <StudioloLink className="ch-colophon__studiolo" />
        <MotionControl />
      </footer>
    </div>
  )
}

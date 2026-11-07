import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import type { Destination } from '../../app/routes.ts'
import { useUiStore } from '../../app/store.ts'
import { Composition } from '../composition/Composition.tsx'
import { compositionKeyFor } from '../composition/compositions.ts'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import { MotionControl, PilgrimageInvitation, SecondaryNav, SocialLinks, Wordmark } from '../components/Chrome.tsx'
import './interior.css'
import './pages.css'

function MobileMenu() {
  const details = useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()
  const close = () => details.current?.removeAttribute('open')

  useEffect(close, [pathname])

  return (
    <details
      ref={details}
      className="dv-sheet"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !details.current?.open) return
        close()
        details.current.querySelector('summary')?.focus()
      }}
    >
      <summary className="dv-sheet__toggle">
        <span className="dv-sheet__bars" aria-hidden="true" />
        Menu
      </summary>
      <div className="dv-sheet__panel">
        <KineticMenu variant="sheet" onNavigate={close} />
        <SecondaryNav className="dv-sheet__secondary" />
        <PilgrimageInvitation size="compact" />
        <SocialLinks />
      </div>
    </details>
  )
}

export function InteriorFrame({ dest, children }: { dest: Destination; children: ReactNode }) {
  const preview = useUiStore((s) => s.previewSection)

  return (
    <div className="dv-interior">
      <header className="dv-topbar">
        <Wordmark compact />
        <MobileMenu />
      </header>
      <aside className="dv-rail">
        <Wordmark />
        <KineticMenu variant="rail" />
        <SecondaryNav className="dv-rail__secondary" />
        <PilgrimageInvitation size="compact" />
        <div className="dv-rail__foot">
          <SocialLinks />
          <MotionControl />
        </div>
      </aside>
      <main id="main" tabIndex={-1} className="dv-interior__main">
        <div className="dv-interior__art" data-intensity={dest.kind === 'post' ? 'low' : undefined}>
          <Composition compositionKey={preview ?? compositionKeyFor(dest)} variant="header" />
        </div>
        <div className="dv-interior__content" data-route-content>
          {children}
        </div>
        <footer className="dv-interior__footer">
          <SocialLinks />
          <MotionControl />
        </footer>
      </main>
    </div>
  )
}

import { lazy, Suspense, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { DOMAINS, type Domain } from '../app/routes.ts'
import { DestinationLink } from '../app/navigation/NavigationProvider.tsx'
import { selectReducedMotion, useUiStore } from '../app/store.ts'
import { useIsClient } from '../app/useIsClient.ts'
import { DOMAIN_INFO, adjacentDomains } from '../content/domains.ts'
import { webglAvailable } from './webgl.ts'
import { Composition } from '../index/composition/Composition.tsx'
import type { CompositionKey } from '../index/composition/compositions.ts'

const PREVIEW: Record<Domain, CompositionKey> = { philosophia: 'writing', mechanica: 'home', scientia: 'research' }

gsap.registerPlugin(useGSAP)

const RealmStage = lazy(() => import('./RealmStage.tsx'))

function cssSeconds(el: Element, token: string): number {
  const ms = parseFloat(getComputedStyle(el).getPropertyValue(token))
  return Number.isFinite(ms) ? ms / 1000 : 0
}

export default function PilgrimageRoot({ domain }: { domain: Domain | null }) {
  const isClient = useIsClient()
  const reducedMotion = useUiStore(selectReducedMotion)
  const scope = useRef<HTMLDivElement>(null)
  const info = domain ? DOMAIN_INFO[domain] : null
  const { previous, next } = domain ? adjacentDomains(domain) : { previous: null, next: DOMAINS[0] }

  useGSAP(
    () => {
      const el = scope.current
      if (!el || reducedMotion) return
      gsap.from('[data-realm-title]', { autoAlpha: 0, duration: cssSeconds(el, '--dv-duration-slow'), ease: 'power2.out' })
    },
    { scope, dependencies: [domain, reducedMotion], revertOnUpdate: true },
  )

  return (
    <div ref={scope} className="relative isolate flex min-h-dvh flex-col">
      {isClient && webglAvailable() && (
        <Suspense fallback={null}>
          <RealmStage domain={domain} />
        </Suspense>
      )}
      {domain && (
        <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[60%] opacity-70 lg:block" style={{ clipPath: 'polygon(22% 0, 100% 0, 100% 100%, 0 100%)' }}>
          <Composition key={domain} compositionKey={PREVIEW[domain]} variant="header" />
        </div>
      )}
      <header className="flex flex-wrap items-center justify-between gap-4 p-6 text-sm">
        <DestinationLink to={{ kind: 'section', section: 'home' }}>← Return to the Index</DestinationLink>
        <nav aria-label="Domains">
          <ul className="flex gap-4">
            {DOMAINS.map((d) => (
              <li key={d}>
                <DestinationLink to={{ kind: 'pilgrimage', domain: d }} className="aria-[current=page]:underline">
                  {DOMAIN_INFO[d].name}
                </DestinationLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-measure flex-1 flex-col justify-center px-6 py-12 outline-none">
        <p className="font-mono text-sm text-fg-subtle">{info ? `${info.numeral} · ${info.plain}` : 'The Studiolo'}</p>
        <h1 data-realm-title className="mt-2 text-3xl">
          {info ? info.name : 'The Studiolo'}
        </h1>
        {info && <p className="mt-2 font-serif text-2xl italic text-fg-muted">{info.verb}</p>}
        {info && (
          <>
            <p className="mt-6 max-w-xl text-fg-muted">{info.subjects.join(' · ')}</p>
            <p className="mt-6 max-w-xl border-l-2 border-accent pl-4 text-fg-muted">
              <span className="block font-mono text-xs uppercase tracking-widest text-fg-subtle">Planned environment</span>
              {info.environment}
            </p>
          </>
        )}
        <p className="mt-6 max-w-xl text-fg-muted">
          Placeholder. The immersive experience is not implemented yet. All content remains available in the Index.
        </p>
        <nav aria-label="Studiolo progression" className="mt-10 flex gap-6">
          {previous && (
            <DestinationLink to={{ kind: 'pilgrimage', domain: previous }}>← {DOMAIN_INFO[previous].name}</DestinationLink>
          )}
          {next && <DestinationLink to={{ kind: 'pilgrimage', domain: next }}>{domain ? `${DOMAIN_INFO[next].name} →` : 'Begin →'}</DestinationLink>}
        </nav>
      </main>
    </div>
  )
}

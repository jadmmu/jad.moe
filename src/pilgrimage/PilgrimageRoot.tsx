import { lazy, Suspense, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { REALMS, type Realm } from '../app/routes.ts'
import { DestinationLink } from '../app/navigation/NavigationProvider.tsx'
import { selectReducedMotion, useUiStore } from '../app/store.ts'
import { useIsClient } from '../app/useIsClient.ts'
import { REALM_INFO, adjacentRealms } from './realms.ts'
import { webglAvailable } from './webgl.ts'

gsap.registerPlugin(useGSAP)

const RealmStage = lazy(() => import('./RealmStage.tsx'))

function cssSeconds(el: Element, token: string): number {
  const ms = parseFloat(getComputedStyle(el).getPropertyValue(token))
  return Number.isFinite(ms) ? ms / 1000 : 0
}

export default function PilgrimageRoot({ realm }: { realm: Realm | null }) {
  const isClient = useIsClient()
  const reducedMotion = useUiStore(selectReducedMotion)
  const scope = useRef<HTMLDivElement>(null)
  const info = realm ? REALM_INFO[realm] : null
  const { previous, next } = realm ? adjacentRealms(realm) : { previous: null, next: REALMS[0] }

  useGSAP(
    () => {
      const el = scope.current
      if (!el || reducedMotion) return
      gsap.from('[data-realm-title]', { autoAlpha: 0, duration: cssSeconds(el, '--dv-duration-slow'), ease: 'power2.out' })
    },
    { scope, dependencies: [realm, reducedMotion], revertOnUpdate: true },
  )

  return (
    <div ref={scope} className="relative isolate flex min-h-dvh flex-col">
      {isClient && webglAvailable() && (
        <Suspense fallback={null}>
          <RealmStage realm={realm} />
        </Suspense>
      )}
      <header className="flex flex-wrap items-center justify-between gap-4 p-6 text-sm">
        <DestinationLink to={{ kind: 'section', section: 'home' }}>← Return to the Index</DestinationLink>
        <nav aria-label="Realms">
          <ul className="flex gap-4">
            {REALMS.map((r) => (
              <li key={r}>
                <DestinationLink to={{ kind: 'pilgrimage', realm: r }} className="aria-[current=page]:underline">
                  {REALM_INFO[r].name}
                </DestinationLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-measure flex-1 flex-col justify-center px-6 py-12 outline-none">
        <p className="font-mono text-sm text-fg-subtle">{info ? info.canticle : 'The Pilgrimage'}</p>
        <h1 data-realm-title className="mt-2 text-3xl">
          {info ? info.name : 'The Pilgrimage'}
        </h1>
        <p className="mt-4 text-fg-muted">
          Placeholder. The immersive experience is not implemented yet. All content remains available in the Index.
        </p>
        <nav aria-label="Pilgrimage progression" className="mt-10 flex gap-6">
          {previous && (
            <DestinationLink to={{ kind: 'pilgrimage', realm: previous }}>← {REALM_INFO[previous].name}</DestinationLink>
          )}
          {next && <DestinationLink to={{ kind: 'pilgrimage', realm: next }}>{realm ? `${REALM_INFO[next].name} →` : 'Begin →'}</DestinationLink>}
        </nav>
      </main>
    </div>
  )
}

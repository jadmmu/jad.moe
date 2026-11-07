import { lazy, Suspense, type ReactNode } from 'react'
import { useDestination } from '../navigation/NavigationProvider.tsx'
import { modeOf, pathFor, type Destination, type Section } from '../routes.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { SiteFooter } from './SiteFooter.tsx'
import { SiteNav } from './SiteNav.tsx'
import { useDocumentSync, useMotionPreferenceSync, useRouteFocus } from './effects.ts'
import Home from '../../index/pages/Home.tsx'
import About from '../../index/pages/About.tsx'
import Projects from '../../index/pages/Projects.tsx'
import Research from '../../index/pages/Research.tsx'
import Interests from '../../index/pages/Interests.tsx'
import Writing from '../../index/pages/Writing.tsx'
import Reports from '../../index/pages/Reports.tsx'
import Contact from '../../index/pages/Contact.tsx'
import Post from '../../index/pages/Post.tsx'
import NotFound from '../../index/pages/NotFound.tsx'

const PilgrimageRoot = lazy(() => import('../../pilgrimage/PilgrimageRoot.tsx'))

const SECTION_PAGES: Record<Section, () => ReactNode> = {
  home: Home,
  about: About,
  projects: Projects,
  research: Research,
  interests: Interests,
  writing: Writing,
  reports: Reports,
  contact: Contact,
}

function IndexPage({ dest }: { dest: Exclude<Destination, { kind: 'pilgrimage' }> }) {
  switch (dest.kind) {
    case 'section': {
      const Page = SECTION_PAGES[dest.section]
      return <Page />
    }
    case 'post':
      return <Post slug={dest.slug} />
    case 'not-found':
      return <NotFound />
  }
}

export function Shell() {
  const dest = useDestination()
  const resetKey = pathFor(dest)
  useDocumentSync(dest)
  useRouteFocus()
  useMotionPreferenceSync()

  return (
    <div data-mode={modeOf(dest)} className="min-h-dvh bg-bg text-fg">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {dest.kind === 'pilgrimage' ? (
        <ErrorBoundary resetKey={resetKey}>
          <Suspense fallback={<p className="p-6">Loading…</p>}>
            <PilgrimageRoot realm={dest.realm} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <>
          <SiteNav />
          <main id="main" tabIndex={-1} className="mx-auto max-w-measure px-6 py-12 outline-none">
            <ErrorBoundary resetKey={resetKey}>
              <IndexPage dest={dest} />
            </ErrorBoundary>
          </main>
          <SiteFooter />
        </>
      )}
    </div>
  )
}

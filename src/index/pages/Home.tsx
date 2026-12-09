import { lazy, Suspense } from 'react'
import { useSearchParams } from 'react-router'
import { useUiStore } from '../../app/store.ts'
import { useIsClient } from '../../app/useIsClient.ts'
import { identity } from '../../content/identity.ts'
import { homeQuotation } from '../../content/quotations.ts'
import { profile } from '../../content/profile.ts'
import { featuredProjects } from '../../content/projects.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { Composition } from '../composition/Composition.tsx'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import { Avatar, MotionControl, PilgrimageInvitation, Quotation, SecondaryNav, SocialLinks } from '../components/Chrome.tsx'
import { CopyEmail } from '../components/CopyEmail.tsx'
import { Inline } from '../components/Inline.tsx'
import { isStudyId } from '../studies/config.ts'
import '../layout/home.css'

const StudyRoot = lazy(() => import('../studies/StudyRoot.tsx'))

export default function Home() {
  const preview = useUiStore((s) => s.previewSection)
  const [params] = useSearchParams()
  const isClient = useIsClient()
  const base = isClient && params.get('direction') === 'atelier' ? 'home-atelier' : 'home'

  const study = isClient ? params.get('study') : null
  if (isStudyId(study)) {
    return (
      <Suspense fallback={null}>
        <StudyRoot id={study} />
      </Suspense>
    )
  }

  return (
    <>
      <section className="dv-home" aria-labelledby="hero-name">
        <div className="dv-home__art">
          <Composition key={base} compositionKey={preview ?? base} variant="stage" />
        </div>

        <header className="dv-home__top">
          <p className="dv-annotation dv-home__mark" data-reveal>
            <span className="dv-home__mark-title">jad.moe</span> · The Index
          </p>
          <SecondaryNav className="dv-home__secondary" />
        </header>

        <div className="dv-home__menu" data-reveal>
          <KineticMenu variant="stage" />
        </div>

        <div className="dv-home__identity">
          <div className="dv-home__signature" data-reveal>
            <Avatar size="md" framed />
            <p className="dv-annotation dv-home__kicker">
              <span className="dv-home__kicker-rule" aria-hidden="true" />
              Index of the works of
            </p>
          </div>
          <h1 id="hero-name" className="dv-home__name dv-display" data-reveal>
            <span className="dv-home__name-line">Jad</span>
            <span className="dv-home__name-line dv-home__name-line--offset">Assaf</span>
          </h1>
          <p className="dv-home__disciplines" data-reveal>
            {identity.disciplines.map((d, i) => (
              <span key={d}>
                {i > 0 && <span aria-hidden="true">/</span>}
                {d}
              </span>
            ))}
          </p>
        </div>

        <footer className="dv-home__bottom">
          <Quotation quote={homeQuotation} className="dv-home__quote" />
          <div className="dv-home__contact">
            <p className="dv-home__email">
              <a href={`mailto:${profile.email}`} className="dv-link">
                {profile.email}
              </a>
              <CopyEmail email={profile.email} />
            </p>
            <p className="dv-annotation">
              <a href={profile.resume} className="dv-link">
                Résumé (PDF)
              </a>
              <span aria-hidden="true"> · </span>
              Discord jadmmu
            </p>
          </div>
          <PilgrimageInvitation />
        </footer>
      </section>

      <section className="dv-dossier" aria-labelledby="recent-projects">
        <div className="dv-dossier__intro">
          <p className="dv-annotation">Dossier · Prologue</p>
          <p className="dv-dossier__lead dv-literary">{profile.intro}</p>
        </div>
        <div className="dv-dossier__works">
          <h2 id="recent-projects" className="dv-dossier__heading dv-display">
            Recent Projects
          </h2>
          <ol className="dv-dossier__list">
            {featuredProjects.map((p, i) => (
              <li key={p.id} className="dv-dossier__item" data-project={p.id}>
                <span className="dv-annotation" aria-hidden="true">
                  A-{String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="dv-dossier__title dv-display">
                  {p.repositoryUrl ? (
                    <a href={p.repositoryUrl} target="_blank" rel="noopener noreferrer">
                      {p.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    p.title
                  )}
                </h3>
                <p className="dv-dossier__summary">
                  <Inline text={p.summary ?? p.description} />
                </p>
                <p className="dv-annotation">{p.technologies.join(' · ')}</p>
              </li>
            ))}
          </ol>
          <DestinationLink to={{ kind: 'section', section: 'projects' }} className="dv-dossier__more dv-annotation">
            View all projects →
          </DestinationLink>
        </div>
        <div className="dv-dossier__colophon">
          <SocialLinks />
          <MotionControl />
        </div>
      </section>
    </>
  )
}

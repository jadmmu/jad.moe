import { Fragment, useMemo } from 'react'
import { useUiStore } from '../../app/store.ts'
import { identity } from '../../content/identity.ts'
import { homeQuotation } from '../../content/quotations.ts'
import { Avatar, ContactLine, Quotation, SecondaryNav, StudioloLink } from '../components/Chrome.tsx'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import { Scene } from '../scene/Scene.tsx'
import { HOME_SCENE, WRITING_CANDIDATES, creditOf, type SceneKey } from '../scene/specs.ts'
import { useWritingArt } from '../scene/useWritingArt.ts'
import '../layout/home.css'

const isSceneKey = (key: string | null): key is SceneKey => key !== null && key in HOME_SCENE

export default function Home() {
  const preview = useUiStore((s) => s.previewSection)
  const key: SceneKey = isSceneKey(preview) ? preview : 'home'
  const writingArt = useWritingArt()
  const scene = useMemo(() => ({ ...HOME_SCENE, writing: WRITING_CANDIDATES[writingArt].home }), [writingArt])

  return (
    <section className="ch-home" aria-labelledby="hero-name">
      <Scene specs={scene} active={key} sizes="(min-width: 64rem) 72vw, 100vw" className="ch-home__scene" />

      <header className="ch-home__top">
        <p className="ch-home__mark">
          <Avatar size="sm" />
          <span>jad.moe</span>
        </p>
        <SecondaryNav className="ch-home__secondary" />
      </header>

      <div className="ch-home__body">
        <h1 id="hero-name" className="ch-home__name">
          {identity.name}
        </h1>
        <p className="ch-home__disciplines">
          {identity.disciplines.map((d, i) => (
            <Fragment key={d}>
              {i > 0 && ' '}
              <span className="ch-home__discipline">
                {d}
                {i < identity.disciplines.length - 1 && <span aria-hidden="true"> ·</span>}
              </span>
            </Fragment>
          ))}
        </p>
        <span className="ch-home__rule" aria-hidden="true" />
        <div className="ch-home__menu">
          <KineticMenu variant="stage" />
        </div>
      </div>

      <footer className="ch-home__foot">
        <Quotation quote={homeQuotation} className="ch-home__quote" />
        <ContactLine className="ch-home__contact" />
        <div className="ch-home__end">
          <p className="ch-home__credit" data-credit>
            {creditOf(scene[key])}
          </p>
          <StudioloLink className="ch-home__studiolo" />
        </div>
      </footer>
    </section>
  )
}

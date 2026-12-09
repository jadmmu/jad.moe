import { identity } from '../../content/identity.ts'
import { Avatar, SecondaryNav } from '../components/Chrome.tsx'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import type { ArtMap } from './config.ts'
import { AirfoilDiagram, VortexDiagram } from './Diagrams.tsx'
import { ContactLine, Disciplines, StudioloLink, labelFor } from './StudyParts.tsx'
import { StudyArt, creditFor, useDiagramDraw, useStudyKey } from './StudyArt.tsx'
import './prussian.css'

const SHEET: ArtMap = {
  home: { art: 'atlanticus', variant: 'ink' },
  about: { art: 'ribera', variant: 'color', position: '50% 30%' },
  projects: { art: 'birds', variant: 'ink', position: '50% 40%' },
  research: { art: 'water', variant: 'ink' },
  writing: { art: 'athens', variant: 'color' },
  contact: { art: 'zurbaran', variant: 'color', position: '50% 30%' },
}

export default function Prussian() {
  const key = useStudyKey()
  const diagrams = useDiagramDraw(key)
  const [first, last] = identity.name.split(' ')

  return (
    <section className="st-pr" aria-labelledby="hero-name">
      <div className="st-pr__grid" aria-hidden="true" />
      <header className="st-pr__top">
        <p className="st-pr__mark">jad.moe / index</p>
        <SecondaryNav className="st-pr__secondary" />
      </header>

      <div className="st-pr__sheet">
        <StudyArt map={SHEET} reveal="wipe" sizes="(min-width: 64rem) 56vw, 100vw" className="st-pr__art" />
        <span className="st-pr__dim st-pr__dim--h" aria-hidden="true" />
        <span className="st-pr__dim st-pr__dim--v" aria-hidden="true" />
        <div ref={diagrams} className="st-pr__diagram">
          {key === 'projects' && (
            <div data-diagram="projects">
              <AirfoilDiagram />
            </div>
          )}
          {key === 'research' && (
            <div data-diagram="research">
              <VortexDiagram />
            </div>
          )}
        </div>
      </div>

      <div className="st-pr__identity">
        <h1 id="hero-name" className="st-pr__name" data-reveal>
          <span>{first}</span>
          <span>{last}</span>
        </h1>
        <Disciplines className="st-pr__disciplines" separator="+" />
      </div>

      <div className="st-pr__menu" data-reveal>
        <KineticMenu variant="stage" />
      </div>

      <dl className="st-pr__block">
        <div className="st-pr__cell st-pr__cell--avatar">
          <dt>Drawn by</dt>
          <dd>
            <Avatar size="sm" />
            <span>{identity.name}</span>
          </dd>
        </div>
        <div className="st-pr__cell">
          <dt>View</dt>
          <dd>{labelFor(key)}</dd>
        </div>
        <div className="st-pr__cell st-pr__cell--wide">
          <dt>Source</dt>
          <dd>{creditFor(SHEET, key)}</dd>
        </div>
        <div className="st-pr__cell st-pr__cell--wide">
          <dt>Correspondence</dt>
          <dd>
            <ContactLine className="st-pr__contact" />
          </dd>
        </div>
        <div className="st-pr__cell st-pr__cell--wide">
          <dt>Optional</dt>
          <dd>
            <StudioloLink className="st-pr__studiolo" />
          </dd>
        </div>
      </dl>
    </section>
  )
}

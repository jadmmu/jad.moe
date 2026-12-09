import { identity } from '../../content/identity.ts'
import { Avatar, SecondaryNav } from '../components/Chrome.tsx'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import type { ArtMap } from './config.ts'
import { AirfoilDiagram, GoldenConstruction, VortexDiagram } from './Diagrams.tsx'
import { ContactLine, Disciplines, Quote, StudioloLink } from './StudyParts.tsx'
import { StudyArt, creditFor, useDiagramDraw, useStudyKey } from './StudyArt.tsx'
import './ivory.css'

const TONDO: ArtMap = {
  home: { art: 'athens', variant: 'color', position: '52% 46%' },
  about: { art: 'ribera', variant: 'color', position: '50% 30%' },
  projects: { art: 'birds', variant: 'paper', position: '70% 40%' },
  research: { art: 'water', variant: 'paper', position: '72% 40%' },
  writing: { art: 'athens', variant: 'color', position: '30% 70%' },
  contact: { art: 'zurbaran', variant: 'color', position: '55% 30%' },
}

export default function Ivory() {
  const key = useStudyKey()
  const diagrams = useDiagramDraw(key)
  const [first, last] = identity.name.split(' ')

  return (
    <section className="st-iv" aria-labelledby="hero-name">
      <div className="st-iv__construction" aria-hidden="true">
        <GoldenConstruction />
      </div>
      <header className="st-iv__top">
        <p className="st-iv__mark">jad.moe</p>
        <SecondaryNav className="st-iv__secondary" />
      </header>

      <div className="st-iv__identity">
        <div className="st-iv__exlibris" aria-hidden="true">
          <Avatar size="sm" />
        </div>
        <h1 id="hero-name" className="st-iv__name" data-reveal>
          <span>{first}</span>
          <em>{last}</em>
        </h1>
        <Disciplines className="st-iv__disciplines" separator="—" />
      </div>

      <div className="st-iv__menu" data-reveal>
        <KineticMenu variant="stage" />
      </div>

      <figure className="st-iv__tondo-wrap">
        <StudyArt map={TONDO} reveal="iris" sizes="(min-width: 64rem) 40vw, 90vw" className="st-iv__tondo" />
        <figcaption className="st-iv__credit">{creditFor(TONDO, key)}</figcaption>
      </figure>

      <div ref={diagrams} className="st-iv__diagram">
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

      <footer className="st-iv__foot">
        <Quote className="st-iv__quote" />
        <ContactLine className="st-iv__contact" />
        <StudioloLink className="st-iv__studiolo" />
      </footer>
    </section>
  )
}

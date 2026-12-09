import { identity } from '../../content/identity.ts'
import { Avatar, SecondaryNav } from '../components/Chrome.tsx'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import type { ArtMap } from './config.ts'
import { AirfoilDiagram, VortexDiagram } from './Diagrams.tsx'
import { ContactLine, Disciplines, Quote, StudioloLink } from './StudyParts.tsx'
import { StudyArt, creditFor, useDiagramDraw, useStudyKey } from './StudyArt.tsx'
import './chiaroscuro.css'

const SCENE: ArtMap = {
  home: { art: 'zurbaran', variant: 'color', position: '50% 22%' },
  about: { art: 'ribera', variant: 'color', position: '50% 24%' },
  projects: { art: 'forge', variant: 'color', position: '30% 30%' },
  research: { art: 'water', variant: 'ink', position: '50% 50%' },
  writing: { art: 'athens', variant: 'color', position: '52% 52%' },
  contact: { art: 'zurbaran', variant: 'color', position: '56% 62%' },
}

export default function Chiaroscuro() {
  const key = useStudyKey()
  const diagrams = useDiagramDraw(key)

  return (
    <section className="st-ch" aria-labelledby="hero-name">
      <StudyArt map={SCENE} reveal="light" sizes="70vw" className="st-ch__scene" />
      <div className="st-ch__shade" aria-hidden="true" />
      <header className="st-ch__top">
        <p className="st-ch__mark">
          <Avatar size="sm" />
          <span>jad.moe</span>
        </p>
        <SecondaryNav className="st-ch__secondary" />
      </header>

      <div className="st-ch__body">
        <h1 id="hero-name" className="st-ch__name" data-reveal>
          {identity.name}
        </h1>
        <Disciplines className="st-ch__disciplines" separator="·" />
        <span className="st-ch__rule" aria-hidden="true" />
        <div className="st-ch__menu" data-reveal>
          <KineticMenu variant="stage" />
        </div>
      </div>

      <div ref={diagrams} className="st-ch__diagram">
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

      <footer className="st-ch__foot">
        <Quote className="st-ch__quote" />
        <ContactLine className="st-ch__contact" />
        <div className="st-ch__end">
          <p className="st-ch__credit">{creditFor(SCENE, key)}</p>
          <StudioloLink className="st-ch__studiolo" />
        </div>
      </footer>
    </section>
  )
}

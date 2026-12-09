import { identity } from '../../content/identity.ts'
import { Avatar, SecondaryNav } from '../components/Chrome.tsx'
import { KineticMenu } from '../menu/KineticMenu.tsx'
import type { ArtMap } from './config.ts'
import { AirfoilDiagram, VortexDiagram } from './Diagrams.tsx'
import { ContactLine, Disciplines, Quote, StudioloLink } from './StudyParts.tsx'
import { StudyArt, creditFor, useDiagramDraw, useStudyKey } from './StudyArt.tsx'
import './obsidian.css'

const SLIT: ArtMap = {
  home: { art: 'zurbaran', variant: 'color', position: '56% 9%' },
  about: { art: 'ribera', variant: 'color', position: '50% 14%' },
  projects: { art: 'birds', variant: 'ink', position: '82% 38%' },
  research: { art: 'water', variant: 'ink', position: '74% 32%' },
  writing: { art: 'athens', variant: 'color', position: '52% 50%' },
  contact: { art: 'zurbaran', variant: 'color', position: '58% 52%' },
}

const DETAIL: ArtMap = {
  home: { art: 'forge', variant: 'color', position: '24% 17%' },
  about: { art: 'ribera', variant: 'color', position: '34% 88%' },
  projects: { art: 'atlanticus', variant: 'ink', position: '30% 30%' },
  research: { art: 'water', variant: 'ink', position: '22% 40%' },
  writing: { art: 'athens', variant: 'color', position: '24% 72%' },
  contact: { art: 'zurbaran', variant: 'color', position: '62% 24%' },
}

export default function Obsidian() {
  const key = useStudyKey()
  const diagrams = useDiagramDraw(key)

  return (
    <section className="st-ob" aria-labelledby="hero-name">
      <header className="st-ob__top">
        <p className="st-ob__mark">
          <Avatar size="xs" />
          <span>jad.moe</span>
        </p>
        <SecondaryNav className="st-ob__secondary" />
      </header>

      <StudyArt map={SLIT} reveal="rise" sizes="18vw" className="st-ob__slit" />
      <span className="st-ob__rule" aria-hidden="true" />
      <p className="st-ob__credit" aria-hidden="true">
        {creditFor(SLIT, key)}
      </p>
      <StudyArt map={DETAIL} reveal="wipe" sizes="12vw" className="st-ob__detail" />

      <h1 id="hero-name" className="st-ob__name" data-reveal>
        <span>{identity.name.split(' ')[0]}</span>
        <span className="st-ob__name-2">{identity.name.split(' ')[1]}</span>
      </h1>

      <div className="st-ob__menu" data-reveal>
        <KineticMenu variant="stage" />
      </div>

      <aside className="st-ob__aside">
        <div ref={diagrams} className="st-ob__diagram">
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
        <Disciplines className="st-ob__disciplines" separator="·" />
        <Quote className="st-ob__quote" />
        <ContactLine className="st-ob__contact" />
        <StudioloLink className="st-ob__studiolo" />
      </aside>
    </section>
  )
}

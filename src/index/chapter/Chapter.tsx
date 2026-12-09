import type { ReactNode } from 'react'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import type { Destination } from '../../app/routes.ts'
import { Plate } from '../scene/Scene.tsx'
import { CHAPTER_PLATES, creditOf, type ChapterPlate, type SceneSpec } from '../scene/specs.ts'

export function ChapterHeader({
  numeral,
  kicker,
  title,
  lead,
  back,
  className = '',
}: {
  numeral?: string
  kicker: string
  title: ReactNode
  lead?: ReactNode
  back?: Destination
  className?: string
}) {
  const mark = (
    <>
      {kicker}
      {numeral && <span className="ch-head__numeral"> {numeral}</span>}
    </>
  )
  return (
    <header className={`ch-head ${className}`}>
      <p className="ch-head__kicker" data-reveal>
        {back ? (
          <DestinationLink to={back} className="ch-head__back">
            {mark}
          </DestinationLink>
        ) : (
          mark
        )}
      </p>
      <h1 className="ch-head__title" data-reveal>
        {title}
      </h1>
      {lead && (
        <div className="ch-head__lead" data-reveal>
          {lead}
        </div>
      )}
    </header>
  )
}

export function ChapterPlateArt({ plate, spec = CHAPTER_PLATES[plate], sizes, className }: { plate: ChapterPlate; spec?: SceneSpec; sizes: string; className: string }) {
  return (
    <div className={`ch-plate-wrap ${className}`}>
      <Plate spec={spec} sizes={sizes} priority className="ch-plate-wrap__stage" />
      <p className="ch-plate-wrap__credit">{creditOf(spec)}</p>
    </div>
  )
}

export function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ch-meta">
      <dt className="ch-meta__label">{label}</dt>
      <dd className="ch-meta__value">{children}</dd>
    </div>
  )
}

import { useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArtworkImage } from '../composition/ArtworkImage.tsx'
import { EASE, drawLines, duration } from '../motion/primitives.ts'
import { ManuscriptFigure } from './Figures.tsx'
import type { SceneSpec } from './specs.ts'
import './scene.css'

gsap.registerPlugin(useGSAP)

const varsOf = (s: SceneSpec) =>
  ({
    '--focus': s.focus,
    '--focus-m': s.focusMobile,
    '--scale': s.scale,
    '--tone': s.tone,
    '--mask': s.mask,
    '--mask-m': s.maskMobile,
    '--ink': s.ink,
    '--origin': s.origin,
  }) as CSSProperties

function PlateArt({ spec, sizes, priority, hidden }: { spec: SceneSpec; sizes: string; priority: boolean; hidden?: boolean }) {
  return (
    <figure
      className={`ch-plate ch-plate--${spec.variant}`}
      data-spec={spec.id}
      data-reveal-kind={spec.reveal}
      style={{ ...varsOf(spec), ...(hidden ? { opacity: 0, visibility: 'hidden' } : null) }}
    >
      <ArtworkImage art={spec.art} variant={spec.variant} sizes={sizes} priority={priority} />
    </figure>
  )
}

export function Plate({ spec, sizes, className, priority = false }: { spec: SceneSpec; sizes: string; className: string; priority?: boolean }) {
  return (
    <div className={`ch-stage ${className}`} aria-hidden="true">
      <PlateArt spec={spec} sizes={sizes} priority={priority} />
    </div>
  )
}

const HIDDEN = {
  light: { autoAlpha: 0, scale: 1.035 },
  draw: { autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' },
} as const

const SHOWN = {
  light: { autoAlpha: 1, scale: 1 },
  draw: { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)' },
} as const

export function Scene<K extends string>({ specs, active, sizes, className }: { specs: Record<K, SceneSpec>; active: K; sizes: string; className: string }) {
  const scope = useRef<HTMLDivElement>(null)
  const mounted = useRef(new Set<K>()).current
  const initial = useRef(active).current
  const first = useRef(true)
  mounted.add(active)
  const spec = specs[active]

  useGSAP(
    () => {
      if (first.current) {
        first.current = false
        return
      }
      const plates = gsap.utils.toArray<HTMLElement>('[data-spec]', scope.current)
      gsap.killTweensOf(plates)
      for (const el of plates) {
        if (el.dataset.spec === spec.id) {
          const kind = spec.reveal
          gsap.set(el, { zIndex: 2 })
          gsap.fromTo(el, HIDDEN[kind], { ...SHOWN[kind], duration: duration('slow'), delay: kind === 'light' ? duration('fast') * 0.5 : 0, ease: EASE.enter, clearProps: 'clipPath,transform' })
        } else {
          gsap.set(el, { zIndex: 1 })
          gsap.to(el, { autoAlpha: 0, duration: duration('fast'), ease: EASE.exit })
        }
      }
      drawLines(gsap.utils.toArray<Element>('[data-scene-figure] [data-draw]', scope.current))
    },
    { scope, dependencies: [spec.id] },
  )

  return (
    <div ref={scope} className={`ch-stage ${className}`} data-scene={active} aria-hidden="true">
      {(Object.keys(specs) as K[])
        .filter((k) => mounted.has(k))
        .map((k) => (
          <PlateArt key={specs[k].id} spec={specs[k]} sizes={sizes} priority={k === initial} hidden={k !== initial} />
        ))}
      {spec.figure && (
        <div className="ch-stage__figure" data-scene-figure key={spec.figure}>
          <ManuscriptFigure id={spec.figure} />
        </div>
      )}
    </div>
  )
}

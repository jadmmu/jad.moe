import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useUiStore } from '../../app/store.ts'
import { ARTWORKS, artworkCredit } from '../../content/artworks.ts'
import { ArtworkImage } from '../composition/ArtworkImage.tsx'
import { EASE, drawLines, duration } from '../motion/primitives.ts'
import type { ArtMap, ArtSpec, Reveal, StudyKey } from './config.ts'
import '../composition/composition.css'
import './studies.css'

gsap.registerPlugin(useGSAP)

export function useStudyKey(): StudyKey {
  return useUiStore((s) => s.previewSection) ?? 'home'
}

export const specFor = (map: ArtMap, key: StudyKey): ArtSpec => map[key] ?? map.home

export const creditFor = (map: ArtMap, key: StudyKey) => artworkCredit(ARTWORKS[specFor(map, key).art])

const HIDDEN: Record<Reveal, gsap.TweenVars> = {
  wipe: { clipPath: 'inset(0% 100% 0% 0%)' },
  rise: { clipPath: 'inset(100% 0% 0% 0%)' },
  iris: { clipPath: 'circle(0% at 50% 50%)' },
  light: { filter: 'brightness(0)', scale: 1.03 },
}

const SHOWN: Record<Reveal, gsap.TweenVars> = {
  wipe: { clipPath: 'inset(0% 0% 0% 0%)' },
  rise: { clipPath: 'inset(0% 0% 0% 0%)' },
  iris: { clipPath: 'circle(75% at 50% 50%)' },
  light: { filter: 'brightness(1)', scale: 1 },
}

export function StudyArt({ map, reveal, sizes, className }: { map: ArtMap; reveal: Reveal; sizes: string; className: string }) {
  const key = useStudyKey()
  const active = specFor(map, key)
  const scope = useRef<HTMLDivElement>(null)
  const mounted = useRef(new Set<string>()).current
  const first = useRef(true)
  const id = (s: ArtSpec) => `${s.art}-${s.variant}-${s.position ?? ''}`
  mounted.add(id(active))
  const specs = new Map<string, ArtSpec>()
  for (const s of [map.home, ...Object.values(map)]) if (s && mounted.has(id(s))) specs.set(id(s), s)
  const initial = useRef(id(active)).current

  useGSAP(
    () => {
      if (first.current) {
        first.current = false
        return
      }
      for (const el of gsap.utils.toArray<HTMLElement>('[data-art-id]', scope.current)) {
        const on = el.dataset.artId === id(active)
        if (on) {
          gsap.set(el, { autoAlpha: 1, zIndex: 2 })
          gsap.fromTo(el, HIDDEN[reveal], { ...SHOWN[reveal], duration: duration('slow'), ease: EASE.kinetic, overwrite: 'auto', clearProps: 'clipPath,filter,transform' })
        } else {
          gsap.to(el, { autoAlpha: 0, zIndex: 1, duration: duration('fast'), delay: duration('fast'), ease: EASE.exit, overwrite: 'auto' })
        }
      }
    },
    { scope, dependencies: [id(active)] },
  )

  return (
    <div ref={scope} className={className} aria-hidden="true" data-study-art={key}>
      {[...specs.values()].map((s) => (
        <figure
          key={id(s)}
          data-art-id={id(s)}
          className={`st-art st-art--${s.variant}`}
          data-plate-art={s.art}
          style={id(s) === initial ? undefined : { opacity: 0, visibility: 'hidden' }}
        >
          <ArtworkImage art={s.art} variant={s.variant} sizes={sizes} priority={id(s) === initial} position={s.position} />
        </figure>
      ))}
    </div>
  )
}

export function useDiagramDraw(key: StudyKey) {
  const scope = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  useGSAP(
    () => {
      if (first.current) {
        first.current = false
        return
      }
      drawLines(gsap.utils.toArray<Element>(`[data-diagram="${key}"] [data-draw]`, scope.current))
    },
    { scope, dependencies: [key] },
  )
  return scope
}

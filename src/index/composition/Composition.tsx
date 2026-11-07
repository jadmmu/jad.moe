import { useEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { COMPOSITIONS, toTransform, type CompositionKey, type GlyphKey } from './compositions.ts'
import { Arch, ArtDefs, Armillary, GlyphAbout, GlyphContact, GlyphProjects, GlyphResearch, GlyphWriting, Pilgrim, Rays } from './art.tsx'
import { EASE, duration, geometryShift, motionDisabled, parallax, textEntrance } from '../motion/primitives.ts'
import './composition.css'

gsap.registerPlugin(useGSAP)

const GLYPHS: Record<GlyphKey, (props: { showImage: boolean }) => ReactNode> = {
  about: GlyphAbout,
  projects: GlyphProjects,
  research: GlyphResearch,
  writing: GlyphWriting,
  contact: GlyphContact,
}

const GLYPH_KEYS = Object.keys(GLYPHS) as GlyphKey[]

const VIEWBOX = '0 0 1000 1000'

export function Composition({ compositionKey, variant }: { compositionKey: CompositionKey; variant: 'stage' | 'header' }) {
  const config = COMPOSITIONS[compositionKey]
  const [initial] = useState(config)
  const [portraitLoaded, setPortraitLoaded] = useState(config.glyph === 'about')
  const scope = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const layers = {
    back: useRef<HTMLDivElement>(null),
    mid: useRef<HTMLDivElement>(null),
    front: useRef<HTMLDivElement>(null),
    slab: useRef<HTMLDivElement>(null),
  }

  useEffect(() => {
    if (config.glyph === 'about') setPortraitLoaded(true)
  }, [config.glyph])

  useGSAP(
    () => {
      if (first.current) {
        first.current = false
        return
      }
      const q = gsap.utils.selector(scope)
      const art = (name: string) => q(`[data-art="${name}"]`)[0] ?? null
      geometryShift(art('sphere'), { attr: { transform: toTransform(config.sphere) } })
      geometryShift(art('rings'), { attr: { transform: `rotate(${config.ringTwist})` } })
      geometryShift(art('rays'), {
        attr: { transform: toTransform({ ...config.sphere, rotation: config.rays.rotation, scale: 1 }), opacity: config.rays.opacity },
      })
      geometryShift(art('arch'), { attr: { transform: `translate(${config.arch.x} 0)`, opacity: config.arch.opacity } })
      geometryShift(layers.slab.current, { xPercent: config.slab })
      for (const key of GLYPH_KEYS) {
        const active = key === config.glyph
        gsap.to(q(`[data-glyph="${key}"]`), {
          autoAlpha: active ? 1 : 0,
          y: active ? 0 : 24,
          duration: duration(active ? 'slow' : 'fast'),
          delay: active ? duration('fast') : 0,
          ease: active ? EASE.enter : EASE.exit,
          overwrite: 'auto',
        })
      }
      textEntrance(q('[data-art="word"], [data-art="caption"]'), { distance: 40 })
    },
    { scope, dependencies: [compositionKey] },
  )

  useEffect(() => {
    if (variant !== 'stage' || motionDisabled() || !window.matchMedia('(pointer: fine)').matches) return
    const p = parallax([
      { el: layers.back.current, depth: 8 },
      { el: layers.mid.current, depth: 18 },
      { el: layers.front.current, depth: 30 },
    ])
    const onMove = (e: PointerEvent) => p.move(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [variant, layers.back, layers.mid, layers.front])

  return (
    <div ref={scope} className={`dv-composition dv-composition--${variant}`} aria-hidden="true" data-composition={compositionKey}>
      <div ref={layers.slab} className="dv-composition__slab" style={{ transform: `translateX(${initial.slab}%)` }}>
        <span className="dv-composition__stripe" />
      </div>
      <p data-art="word" className="dv-composition__word dv-display">
        {config.word}
      </p>
      <div ref={layers.back} className="dv-composition__layer">
        <svg viewBox={VIEWBOX} preserveAspectRatio="xMidYMid slice" focusable="false">
          <ArtDefs />
          <g data-art="rays" opacity={initial.rays.opacity} transform={toTransform({ ...initial.sphere, rotation: initial.rays.rotation, scale: 1 })}>
            <Rays />
          </g>
        </svg>
      </div>
      <div ref={layers.mid} className="dv-composition__layer">
        <svg viewBox={VIEWBOX} preserveAspectRatio="xMidYMid slice" focusable="false">
          <g data-art="sphere" transform={toTransform(initial.sphere)}>
            <Armillary ringTwist={initial.ringTwist} />
          </g>
        </svg>
      </div>
      <div ref={layers.front} className="dv-composition__layer">
        <svg viewBox={VIEWBOX} preserveAspectRatio="xMidYMid slice" focusable="false">
          <g data-art="arch" opacity={initial.arch.opacity} transform={`translate(${initial.arch.x} 0)`}>
            <g transform="translate(380 -230)">
              <Arch />
              <Pilgrim />
            </g>
          </g>
          <g transform="translate(0 -170)">
          {GLYPH_KEYS.map((key) => {
            const Glyph = GLYPHS[key]
            const visible = key === initial.glyph
            return (
              <g key={key} data-glyph={key} style={{ opacity: visible ? 1 : 0, visibility: visible ? 'inherit' : 'hidden' }}>
                <Glyph showImage={portraitLoaded} />
              </g>
            )
          })}
          </g>
        </svg>
      </div>
      <p data-art="caption" className="dv-composition__caption dv-annotation">
        <span className="dv-composition__numeral">{config.numeral}</span>
        {config.caption}
      </p>
    </div>
  )
}

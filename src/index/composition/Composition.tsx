import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { COMPOSITIONS, layerVars, type CompositionKey, type GlyphKey, type LayerName } from './compositions.ts'
import { Arch, ArmillaryFrame, ArmillaryRings, ArtDefs, Globe, GlyphAbout, GlyphContact, GlyphProjects, GlyphResearch, GlyphWriting, Pilgrim, Rays } from './art.tsx'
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

const LAYERS: readonly LayerName[] = ['rays', 'sphere', 'rings', 'arch', 'slab']

function Svg({ box, children }: { box: string; children: ReactNode }) {
  return (
    <svg viewBox={box} focusable="false">
      {children}
    </svg>
  )
}

export function Composition({ compositionKey, variant }: { compositionKey: CompositionKey; variant: 'stage' | 'header' }) {
  const config = COMPOSITIONS[compositionKey]
  const [initial] = useState(() => layerVars(config))
  const [initialGlyph] = useState(config.glyph)
  const [portraitLoaded, setPortraitLoaded] = useState(config.glyph === 'about')
  const scope = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const depth = {
    back: useRef<HTMLDivElement>(null),
    mid: useRef<HTMLDivElement>(null),
    front: useRef<HTMLDivElement>(null),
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
      const vars = layerVars(config)
      for (const layer of LAYERS) geometryShift(q(`[data-layer="${layer}"]`)[0] ?? null, vars[layer])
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
      { el: depth.back.current, depth: 8 },
      { el: depth.mid.current, depth: 18 },
      { el: depth.front.current, depth: 30 },
    ])
    const onMove = (e: PointerEvent) => p.move(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [variant, depth.back, depth.mid, depth.front])

  const style = (layer: LayerName) => initial[layer] as CSSProperties

  return (
    <div ref={scope} className={`dv-composition dv-composition--${variant}`} aria-hidden="true" data-composition={compositionKey}>
      <svg className="dv-composition__defs" focusable="false">
        <ArtDefs />
      </svg>
      <div className="dv-composition__slab" data-layer="slab" style={style('slab')}>
        <span className="dv-composition__stripe" />
      </div>
      <p data-art="word" className="dv-composition__word dv-display">
        {config.word}
      </p>
      <div ref={depth.back} className="dv-composition__depth">
        <div className="dv-composition__stage">
          <div className="dv-layer dv-layer--rays" data-layer="rays" style={style('rays')}>
            <Svg box="-700 -700 1400 1400">
              <Rays />
            </Svg>
          </div>
        </div>
      </div>
      <div ref={depth.mid} className="dv-composition__depth">
        <div className="dv-composition__stage">
          <div className="dv-layer dv-layer--sphere" data-layer="sphere" style={style('sphere')}>
            <Svg box="-380 -380 760 760">
              <ArmillaryFrame />
            </Svg>
            <div className="dv-layer dv-layer--rings" data-layer="rings" style={style('rings')}>
              <Svg box="-310 -310 620 620">
                <ArmillaryRings />
              </Svg>
            </div>
            <div className="dv-layer dv-layer--globe">
              <Svg box="-60 -60 120 120">
                <Globe />
              </Svg>
            </div>
          </div>
        </div>
      </div>
      <div ref={depth.front} className="dv-composition__depth">
        <div className="dv-composition__stage">
          <div className="dv-layer dv-layer--full" data-layer="arch" style={style('arch')}>
            <Svg box="0 0 1000 1000">
              <g transform="translate(380 -230)">
                <Arch />
                <Pilgrim />
              </g>
            </Svg>
          </div>
          {GLYPH_KEYS.map((key) => {
            const Glyph = GLYPHS[key]
            const visible = key === initialGlyph
            return (
              <div key={key} className="dv-layer dv-layer--full" data-glyph={key} style={{ opacity: visible ? 1 : 0, visibility: visible ? 'inherit' : 'hidden' }}>
                <Svg box="0 0 1000 1000">
                  <g transform="translate(0 -170)">
                    <Glyph showImage={portraitLoaded} />
                  </g>
                </Svg>
              </div>
            )
          })}
        </div>
      </div>
      <p data-art="caption" className="dv-composition__caption dv-annotation">
        <span className="dv-composition__numeral">{config.numeral}</span>
        {config.caption}
      </p>
    </div>
  )
}

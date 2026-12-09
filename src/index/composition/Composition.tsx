import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ARTWORKS, artworkSrc, artworkSrcSet } from '../../content/artworks.ts'
import { COMPOSITIONS, captionFor, layerVars, type CompositionKey, type LayerName } from './compositions.ts'
import { Arch, ArmillaryFrame, ArmillaryRings, ArtDefs, Globe, Rays } from './art.tsx'
import { AirfoilStudy, CompassAndAvatar, ExplodedAssembly, OpenRing, Perspective, Ruler, VortexStreet, type OverlayKey } from './engineering.tsx'
import { PLATES, plateBox, type PlateId } from './plates.ts'
import { EASE, drawLines, duration, geometryShift, motionDisabled, parallax, plateReveal, textEntrance } from '../motion/primitives.ts'
import { useAvatarId } from '../identity/useAvatar.ts'
import './composition.css'

gsap.registerPlugin(useGSAP)

const LAYERS: readonly LayerName[] = ['rays', 'sphere', 'rings', 'arch', 'slab']
const OVERLAY_KEYS: readonly OverlayKey[] = ['ruler', 'compass', 'airfoil', 'vortex', 'perspective', 'ring', 'assembly']
const SIZES = '(min-width: 64rem) 46vw, 90vw'

function Svg({ box, children }: { box: string; children: ReactNode }) {
  return (
    <svg viewBox={box} focusable="false">
      {children}
    </svg>
  )
}

const pct = (n: number) => `${n / 10}%`

function PlateArt({ id, priority }: { id: PlateId; priority: boolean }) {
  const plate = PLATES[id]
  const art = ARTWORKS[plate.art]
  const img = useRef<HTMLImageElement>(null)
  const [mask, setMask] = useState<string | null>(null)
  const ink = plate.variant === 'ink'

  useEffect(() => {
    const el = img.current
    if (!el) return
    const ready = () => {
      el.dataset.loaded = ''
      if (ink) setMask(el.currentSrc || el.src)
    }
    if (el.complete && el.naturalWidth) ready()
    else el.addEventListener('load', ready, { once: true })
    return () => el.removeEventListener('load', ready)
  }, [ink])

  const box = plateBox(id)
  return (
    <div
      className={`dv-plate dv-plate--${plate.variant}`}
      data-plate-art={plate.art}
      style={{ left: pct(box.x), top: pct(box.y), width: pct(box.w), height: pct(box.h), clipPath: `url(#dv-clip-${plate.clip})` }}
    >
      <img
        ref={img}
        src={artworkSrc(art, plate.variant, art.widths[0]!)}
        srcSet={artworkSrcSet(art, plate.variant)}
        sizes={SIZES}
        alt=""
        decoding="async"
        fetchPriority={priority ? 'auto' : 'low'}
        className="dv-plate__img"
      />
      {ink && <div className="dv-plate__ink" style={mask ? { maskImage: `url("${mask}")`, WebkitMaskImage: `url("${mask}")` } : undefined} />}
    </div>
  )
}

function Overlay({ name }: { name: OverlayKey }) {
  const avatar = useAvatarId()
  switch (name) {
    case 'ruler':
      return <Ruler />
    case 'compass':
      return <CompassAndAvatar avatar={avatar} />
    case 'airfoil':
      return <AirfoilStudy />
    case 'vortex':
      return <VortexStreet />
    case 'perspective':
      return <Perspective />
    case 'ring':
      return <OpenRing />
    case 'assembly':
      return <ExplodedAssembly />
  }
}

export function Composition({ compositionKey, variant }: { compositionKey: CompositionKey; variant: 'stage' | 'header' }) {
  const config = COMPOSITIONS[compositionKey]
  const [initial] = useState(() => ({ vars: layerVars(config), plate: config.plate, overlay: config.overlay }))
  const plates = useRef(new Set<PlateId>()).current
  const overlays = useRef(new Set<OverlayKey>()).current
  plates.add(config.plate)
  if (config.overlay) overlays.add(config.overlay)
  const scope = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const depth = {
    back: useRef<HTMLDivElement>(null),
    mid: useRef<HTMLDivElement>(null),
    front: useRef<HTMLDivElement>(null),
  }

  useGSAP(
    () => {
      if (first.current) {
        first.current = false
        return
      }
      const q = gsap.utils.selector(scope)
      const vars = layerVars(config)
      for (const layer of LAYERS) geometryShift(q(`[data-layer="${layer}"]`)[0] ?? null, vars[layer])
      for (const el of q('[data-plate]')) plateReveal(el, el.getAttribute('data-plate') === config.plate)
      for (const el of q('[data-overlay]')) {
        const active = el.getAttribute('data-overlay') === config.overlay
        gsap.to(el, { autoAlpha: active ? 1 : 0, duration: duration(active ? 'fast' : 'instant'), ease: EASE.standard, overwrite: 'auto' })
        if (active) drawLines(q(`[data-overlay="${config.overlay}"] [data-draw]`))
      }
      textEntrance(q('[data-art="word"], [data-art="caption"]'), { distance: 40 })
    },
    { scope, dependencies: [compositionKey] },
  )

  useEffect(() => {
    if (variant !== 'stage' || motionDisabled() || !window.matchMedia('(pointer: fine)').matches) return
    const p = parallax([
      { el: depth.back.current, depth: 8 },
      { el: depth.mid.current, depth: 16 },
      { el: depth.front.current, depth: 26 },
    ])
    const onMove = (e: PointerEvent) => p.move(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [variant, depth.back, depth.mid, depth.front])

  const style = (layer: LayerName) => initial.vars[layer] as CSSProperties
  const shown = (visible: boolean): CSSProperties => ({ opacity: visible ? 1 : 0, visibility: visible ? 'inherit' : 'hidden' })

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
          {[...plates].map((id) => (
            <div key={id} className="dv-plate-slot" data-plate={id} style={shown(id === initial.plate)}>
              <PlateArt id={id} priority={id === initial.plate} />
            </div>
          ))}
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
              </g>
            </Svg>
          </div>
          {OVERLAY_KEYS.filter((k) => overlays.has(k)).map((key) => (
            <div key={key} className="dv-layer dv-layer--full" data-overlay={key} style={shown(key === initial.overlay)}>
              <Svg box="0 0 1000 1000">
                <Overlay name={key} />
              </Svg>
            </div>
          ))}
        </div>
      </div>
      <p data-art="caption" className="dv-composition__caption dv-annotation">
        <span className="dv-composition__numeral">{config.numeral}</span>
        {config.domain && <span className="dv-composition__domain">{config.domain}</span>}
        <span>{captionFor(config)}</span>
      </p>
    </div>
  )
}

import gsap from 'gsap'

export type DurationToken =
  | 'instant'
  | 'fast'
  | 'hover'
  | 'base'
  | 'route-out'
  | 'route-in'
  | 'slow'
  | 'composition'

export const EASE = {
  standard: 'power3.out',
  enter: 'expo.out',
  exit: 'power2.in',
  kinetic: 'expo.inOut',
} as const

export function duration(token: DurationToken): number {
  if (typeof document === 'undefined') return 0
  const raw = getComputedStyle(document.documentElement).getPropertyValue(`--dv-duration-${token}`).trim()
  const value = parseFloat(raw)
  if (!Number.isFinite(value)) return 0
  return raw.endsWith('ms') ? value / 1000 : value
}

export const motionDisabled = () => duration('base') === 0

type Targets = gsap.TweenTarget

export function textEntrance(targets: Targets, options: { stagger?: number; distance?: number } = {}): gsap.core.Tween {
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: options.distance ?? 26, skewY: 1.5 },
    {
      autoAlpha: 1,
      y: 0,
      skewY: 0,
      duration: duration('route-in'),
      ease: EASE.enter,
      stagger: options.stagger ?? 0.035,
      clearProps: 'opacity,visibility,transform',
    },
  )
}

export function menuSelect(previous: Element | null, next: Element | null): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { duration: duration('hover'), ease: EASE.standard, overwrite: 'auto' } })
  if (previous && previous !== next) tl.to(previous, { scaleX: 0, transformOrigin: '100% 50%' }, 0)
  if (next) tl.fromTo(next, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1 }, 0)
  return tl
}

export function panelReveal(targets: Targets, from: 'left' | 'bottom' = 'left'): gsap.core.Tween {
  const hidden = from === 'left' ? 'inset(0% 100% 0% 0%)' : 'inset(100% 0% 0% 0%)'
  return gsap.fromTo(
    targets,
    { clipPath: hidden },
    { clipPath: 'inset(0% 0% 0% 0%)', duration: duration('slow'), ease: EASE.kinetic, clearProps: 'clipPath' },
  )
}

export function maskWipe(curtain: Element, phase: 'cover' | 'reveal'): gsap.core.Tween {
  if (phase === 'cover') {
    return gsap.fromTo(
      curtain,
      { x: 0, xPercent: -115, autoAlpha: 1 },
      { xPercent: 0, duration: duration('route-out'), ease: EASE.exit },
    )
  }
  return gsap.to(curtain, {
    xPercent: 115,
    duration: duration('route-in'),
    ease: EASE.enter,
    onComplete: () => void gsap.set(curtain, { autoAlpha: 0, xPercent: -115 }),
  })
}

export function extinguish(curtain: Element, phase: 'cover' | 'reveal'): gsap.core.Tween {
  if (phase === 'cover') {
    return gsap.fromTo(curtain, { x: 0, xPercent: 0, autoAlpha: 0 }, { autoAlpha: 1, duration: duration('slow'), ease: EASE.exit })
  }
  return gsap.to(curtain, {
    autoAlpha: 0,
    duration: duration('composition'),
    ease: EASE.enter,
    onComplete: () => void gsap.set(curtain, { xPercent: -115 }),
  })
}

export function contentExit(targets: Targets): gsap.core.Tween {
  return gsap.to(targets, { autoAlpha: 0, x: -28, duration: duration('route-out'), ease: EASE.exit })
}

export function contentEnter(targets: Targets): gsap.core.Tween {
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, x: 28 },
    { autoAlpha: 1, x: 0, duration: duration('route-in'), ease: EASE.enter, clearProps: 'opacity,visibility,transform' },
  )
}

export function geometryShift(target: Element | null, vars: gsap.TweenVars): gsap.core.Tween | null {
  if (!target) return null
  const el = target as HTMLElement
  return gsap.to(target, {
    duration: duration('composition'),
    ease: EASE.kinetic,
    overwrite: 'auto',
    onStart: () => void (el.style.willChange = 'transform, opacity'),
    onComplete: () => void (el.style.willChange = ''),
    ...vars,
  })
}

export interface Parallax {
  move: (nx: number, ny: number) => void
}

export function parallax(layers: readonly { el: Element | null; depth: number }[]): Parallax {
  const movers = layers
    .filter((l): l is { el: Element; depth: number } => l.el !== null)
    .map(({ el, depth }) => ({
      depth,
      x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
    }))
  return {
    move: (nx, ny) => movers.forEach((m) => (m.x(nx * m.depth), m.y(ny * m.depth))),
  }
}

export function settle(targets: Targets): void {
  gsap.killTweensOf(targets)
  gsap.set(targets, { clearProps: 'opacity,visibility,transform,clipPath' })
}

export function drawLines(paths: readonly Element[]): gsap.core.Timeline {
  const tl = gsap.timeline()
  paths.forEach((path, i) => {
    const length = (path as SVGGeometryElement).getTotalLength?.() ?? 0
    if (!length) return
    tl.fromTo(
      path,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: duration('slow'), ease: EASE.kinetic, clearProps: 'strokeDasharray,strokeDashoffset' },
      i * 0.025,
    )
  })
  return tl
}

export function plateReveal(plate: Element, active: boolean): gsap.core.Tween {
  if (!active) return gsap.to(plate, { autoAlpha: 0, duration: duration('fast'), ease: EASE.exit, overwrite: 'auto' })
  return gsap.fromTo(
    plate,
    { autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration: duration('slow'), ease: EASE.kinetic, overwrite: 'auto', clearProps: 'clipPath' },
  )
}

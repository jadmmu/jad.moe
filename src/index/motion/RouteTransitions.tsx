import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useNavigation } from '../../app/navigation/NavigationProvider.tsx'
import { routeCommitted } from '../../app/navigation/routeSignal.ts'
import { resolvePath } from '../../app/routes.ts'
import { postSlugs } from '../../content/posts.ts'
import { useUiStore } from '../../app/store.ts'
import { contentEnter, contentExit, extinguish, maskWipe, settle, textEntrance } from './primitives.ts'

type Kind = 'frame' | 'content' | 'threshold'

const frameOf = (path: string) => {
  const dest = resolvePath(new URL(path, 'http://local').pathname, postSlugs)
  if (dest.kind === 'pilgrimage') return 'pilgrimage'
  return dest.kind === 'section' && dest.section === 'home' ? 'home' : 'interior'
}

const kindOf = (from: string, to: string): Kind => {
  const [a, b] = [frameOf(from), frameOf(to)]
  if ((a === 'pilgrimage') !== (b === 'pilgrimage')) return 'threshold'
  return a === b && b === 'interior' ? 'content' : 'frame'
}

const COVER: Record<Kind, (curtain: Element) => gsap.core.Tween> = {
  frame: (c) => maskWipe(c, 'cover'),
  threshold: (c) => extinguish(c, 'cover'),
  content: () => contentExit(ROUTE_CONTENT),
}

const REVEAL_WITH: Record<Kind, (curtain: Element) => gsap.core.Tween> = {
  frame: (c) => maskWipe(c, 'reveal'),
  threshold: (c) => extinguish(c, 'reveal'),
  content: () => contentEnter(ROUTE_CONTENT),
}

const ROUTE_CONTENT = '[data-route-content]'
const REVEAL = '[data-reveal]'

export function RouteTransitions() {
  const nav = useNavigation()
  const curtain = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let running: gsap.core.Animation | null = null
    const kinds = new Map<string, Kind>()
    const run = async (animation: gsap.core.Animation, signal: AbortSignal) => {
      running = animation
      signal.addEventListener('abort', () => animation.kill(), { once: true })
      await animation
    }

    const offLeave = nav.onLeave(async ({ from, to, signal, reducedMotion }) => {
      if (reducedMotion || !curtain.current) return
      running?.kill()
      const kind = kindOf(from, to)
      kinds.set(to, kind)
      await run(COVER[kind](curtain.current), signal)
    })

    const offEnter = nav.onEnter(async ({ to, signal, reducedMotion }) => {
      const kind = kinds.get(to)
      kinds.delete(to)
      if (reducedMotion || !kind || !curtain.current) return
      await routeCommitted(to, signal)
      if (signal.aborted) return
      const tl = gsap.timeline()
      tl.add(REVEAL_WITH[kind](curtain.current), 0)
      tl.add(textEntrance(REVEAL), kind === 'content' ? 0.04 : 0.08)
      await run(tl, signal)
    })

    const unsubscribe = useUiStore.subscribe((state, prev) => {
      if (state.transition !== 'idle' || prev.transition === 'idle') return
      running?.kill()
      running = null
      settle([ROUTE_CONTENT, REVEAL].flatMap((s) => [...document.querySelectorAll(s)]))
      if (curtain.current) gsap.set(curtain.current, { autoAlpha: 0, xPercent: -115 })
    })

    return () => {
      offLeave()
      offEnter()
      unsubscribe()
      running?.kill()
    }
  }, [nav])

  return (
    <div ref={curtain} className="dv-curtain" aria-hidden="true">
      <span className="dv-curtain__band" />
      <span className="dv-curtain__edge" />
    </div>
  )
}

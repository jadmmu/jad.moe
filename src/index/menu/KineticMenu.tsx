import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { DestinationLink, useDestination } from '../../app/navigation/NavigationProvider.tsx'
import { useUiStore } from '../../app/store.ts'
import { EASE, duration, menuSelect } from '../motion/primitives.ts'
import { PRIMARY_MENU, sectionForMenu, type MenuItem } from './items.ts'
import './menu.css'

gsap.registerPlugin(useGSAP)

const NAV_KEYS: Record<string, (i: number, n: number) => number> = {
  ArrowDown: (i, n) => (i + 1) % n,
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowUp: (i, n) => (i - 1 + n) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
}

export function KineticMenu({
  variant,
  items = PRIMARY_MENU,
  label = 'Primary',
  onNavigate,
}: {
  variant: 'stage' | 'masthead' | 'sheet'
  items?: readonly MenuItem[]
  label?: string
  onNavigate?: () => void
}) {
  const scope = useRef<HTMLElement>(null)
  const active = sectionForMenu(useDestination())
  const preview = useUiStore((s) => s.previewSection)
  const setPreview = useUiStore((s) => s.setPreviewSection)
  const indicated = preview && items.some((i) => i.section === preview) ? preview : active
  const previous = useRef(indicated)
  const [initialIndicated] = useState(indicated)

  useGSAP(
    () => {
      if (previous.current === indicated) return
      const q = gsap.utils.selector(scope)
      menuSelect(q(`[data-slab="${previous.current}"]`)[0] ?? null, q(`[data-slab="${indicated}"]`)[0] ?? null)
      gsap.fromTo(q('[data-readout] > *'), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: duration('hover'), stagger: 0.03, ease: EASE.standard, overwrite: 'auto' })
      previous.current = indicated
    },
    { scope, dependencies: [indicated] },
  )

  const links = () => [...(scope.current?.querySelectorAll<HTMLAnchorElement>('a[data-menu-link]') ?? [])]

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const all = links()
    const index = all.indexOf(document.activeElement as HTMLAnchorElement)
    if (index < 0) return
    if (e.key === ' ') {
      e.preventDefault()
      all[index]?.click()
      return
    }
    const move = NAV_KEYS[e.key]
    if (!move) return
    e.preventDefault()
    all[move(index, all.length)]?.focus()
  }

  const onPointerEnter = (section: MenuItem['section']) => (e: PointerEvent) => {
    if (e.pointerType !== 'touch') setPreview(section)
  }

  const onPointerDown = (section: MenuItem['section']) => (e: PointerEvent) => {
    if (e.pointerType === 'touch') setPreview(section)
  }

  return (
    <nav
      ref={scope}
      aria-label={label}
      className={`dv-menu dv-menu--${variant}`}
      onKeyDown={onKeyDown}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') setPreview(null)
      }}
      onPointerCancel={() => setPreview(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPreview(null)
      }}
    >
      <ul className="dv-menu__list">
        {items.map((item) => {
          const isIndicated = item.section === indicated
          return (
            <li key={item.section} className="dv-menu__item" data-indicated={isIndicated || undefined}>
              <DestinationLink
                to={{ kind: 'section', section: item.section }}
                className="dv-menu__link"
                data-menu-link
                onPointerEnter={onPointerEnter(item.section)}
                onPointerDown={onPointerDown(item.section)}
                onFocus={() => setPreview(item.section)}
                onClick={() => onNavigate?.()}
              >
                <span className="dv-menu__slab" data-slab={item.section} aria-hidden="true" style={{ transform: `scaleX(${item.section === initialIndicated ? 1 : 0})` }} />
                <span className="dv-menu__numeral" aria-hidden="true">
                  {item.numeral}
                </span>
                <span className="dv-menu__label">{item.label}</span>
                {variant !== 'masthead' && (
                  <span className="dv-menu__meta" aria-hidden="true">
                    {item.meta}
                  </span>
                )}
              </DestinationLink>
            </li>
          )
        })}
      </ul>
      {variant === 'stage' && <MenuReadout item={items.find((i) => i.section === indicated) ?? null} />}
    </nav>
  )
}

function MenuReadout({ item }: { item: MenuItem | null }) {
  return (
    <p className="dv-menu__readout dv-annotation" aria-hidden="true" data-readout>
      {item ? (
        <>
          <span className="dv-menu__readout-key">{item.numeral}</span>
          <span>{item.label}</span>
          <span className="dv-menu__readout-meta">{item.meta}</span>
        </>
      ) : (
        <>
          <span className="dv-menu__readout-key">↑↓</span>
          <span>Five chapters</span>
          <span className="dv-menu__readout-meta">Choose one</span>
        </>
      )}
    </p>
  )
}

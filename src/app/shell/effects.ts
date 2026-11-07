import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { pageMeta } from '../meta.ts'
import { themeOf, type Destination } from '../routes.ts'
import { initializeMotionPreference, useUiStore } from '../store.ts'
import { signalRouteCommitted } from '../navigation/routeSignal.ts'

export function useDocumentSync(dest: Destination): void {
  useEffect(() => {
    const { title, description } = pageMeta(dest)
    document.documentElement.dataset.theme = themeOf(dest)
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [dest])
}

export function useRouteFocus(): void {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef<string | null>(null)

  useEffect(() => {
    const previous = previousPath.current
    previousPath.current = pathname
    if (previous === null || navigationType === 'POP') return
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
      return
    }
    if (previous === pathname) return
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, hash, navigationType])
}

export function useMotionPreferenceSync(): void {
  const motion = useUiStore((s) => s.motion)

  useEffect(() => {
    initializeMotionPreference()
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => useUiStore.getState().setSystemPrefersReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.motion = motion
  }, [motion])
}

const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

export function useRouteCommitSignal(): void {
  const { pathname } = useLocation()
  useIsomorphicLayoutEffect(() => {
    useUiStore.getState().setPreviewSection(null)
    signalRouteCommitted(pathname)
  }, [pathname])
}

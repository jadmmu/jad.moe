import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { pathFor, resolvePath, type Destination } from '../routes.ts'
import { selectReducedMotion, useUiStore } from '../store.ts'
import { createNavigationController, type NavigationController } from './controller.ts'
import { postSlugs } from '../../content/posts.ts'

const NavigationContext = createContext<NavigationController | null>(null)

const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

export function NavigationProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const current = `${location.pathname}${location.search}${location.hash}`
  const live = useRef({ navigate, current })

  useIsomorphicLayoutEffect(() => {
    live.current = { navigate, current }
  })

  const [controller] = useState(() =>
    createNavigationController({
      currentPath: () => live.current.current,
      commit: (path, { replace }) => live.current.navigate(path, { replace }),
      reducedMotion: () => selectReducedMotion(useUiStore.getState()),
      onPhase: (phase, pendingPath) => useUiStore.getState().setTransition(phase, pendingPath),
      onHookError: (error) => console.error(error),
    }),
  )

  useEffect(() => controller.locationChanged(current), [controller, current])
  useEffect(() => () => controller.cancel(), [controller])

  return <NavigationContext value={controller}>{children}</NavigationContext>
}

export function useNavigation(): NavigationController {
  const controller = useContext(NavigationContext)
  if (!controller) throw new Error('useNavigation requires NavigationProvider')
  return controller
}

export function useDestination(): Destination {
  const { pathname } = useLocation()
  return useMemo(() => resolvePath(pathname, postSlugs), [pathname])
}

const isPlainClick = (e: MouseEvent<HTMLAnchorElement>) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

type DestinationLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: Destination | string
}

export function DestinationLink({ to, onClick, target, children, ...rest }: DestinationLinkProps) {
  const controller = useNavigation()
  const { pathname } = useLocation()
  const href = typeof to === 'string' ? to : pathFor(to)
  const current = resolvePath(pathname, postSlugs)
  const isCurrent = !href.includes('?') && !href.includes('#') && pathFor(current) === pathFor(resolvePath(href, postSlugs))

  return (
    <a
      {...rest}
      href={href}
      target={target}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || target || !isPlainClick(e)) return
        e.preventDefault()
        void controller.go(href)
      }}
    >
      {children}
    </a>
  )
}

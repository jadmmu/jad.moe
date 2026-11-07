import type { TransitionPhase } from '../store.ts'

export type NavigationOutcome = 'completed' | 'superseded' | 'cancelled'

export interface TransitionContext {
  from: string
  to: string
  signal: AbortSignal
  reducedMotion: boolean
}

export type TransitionHook = (ctx: TransitionContext) => void | Promise<void>

export interface NavigationControllerDeps {
  currentPath: () => string
  commit: (path: string, options: { replace: boolean }) => void
  reducedMotion: () => boolean
  onPhase: (phase: TransitionPhase, pendingPath: string | null) => void
  onHookError?: (error: unknown) => void
}

export interface NavigateOptions {
  replace?: boolean
}

export interface NavigationController {
  go: (path: string, options?: NavigateOptions) => Promise<NavigationOutcome>
  cancel: () => void
  locationChanged: (path: string) => void
  onLeave: (hook: TransitionHook) => () => void
  onEnter: (hook: TransitionHook) => () => void
  pendingPath: () => string | null
}

interface ActiveNavigation {
  path: string
  abort: AbortController
  promise: Promise<NavigationOutcome>
}

export function createNavigationController(deps: NavigationControllerDeps): NavigationController {
  const leaveHooks = new Set<TransitionHook>()
  const enterHooks = new Set<TransitionHook>()
  let active: ActiveNavigation | null = null

  const register = (hooks: Set<TransitionHook>) => (hook: TransitionHook) => {
    hooks.add(hook)
    return () => void hooks.delete(hook)
  }

  async function runHooks(hooks: Set<TransitionHook>, ctx: TransitionContext): Promise<void> {
    await Promise.all(
      [...hooks].map(async (hook) => {
        try {
          await hook(ctx)
        } catch (error) {
          if (!ctx.signal.aborted) deps.onHookError?.(error)
        }
      }),
    )
  }

  function settle(entry: ActiveNavigation): void {
    if (active !== entry) return
    active = null
    deps.onPhase('idle', null)
  }

  async function run(entry: ActiveNavigation, from: string, replace: boolean): Promise<NavigationOutcome> {
    const { signal } = entry.abort
    const ctx: TransitionContext = { from, to: entry.path, signal, reducedMotion: deps.reducedMotion() }
    const outcome = (): NavigationOutcome | null => (signal.aborted ? (signal.reason as NavigationOutcome) : null)
    try {
      deps.onPhase('leaving', entry.path)
      await runHooks(leaveHooks, ctx)
      const early = outcome()
      if (early) return early
      deps.commit(entry.path, { replace })
      deps.onPhase('entering', entry.path)
      await runHooks(enterHooks, ctx)
      return outcome() ?? 'completed'
    } finally {
      settle(entry)
    }
  }

  function go(path: string, options: NavigateOptions = {}): Promise<NavigationOutcome> {
    if (active?.path === path) return active.promise
    const from = deps.currentPath()
    if (path === from) {
      cancel()
      return Promise.resolve('completed')
    }
    active?.abort.abort('superseded' satisfies NavigationOutcome)
    const entry: ActiveNavigation = { path, abort: new AbortController(), promise: Promise.resolve('completed') }
    active = entry
    entry.promise = run(entry, from, options.replace ?? false)
    return entry.promise
  }

  function cancel(): void {
    if (!active) return
    const entry = active
    entry.abort.abort('cancelled' satisfies NavigationOutcome)
    settle(entry)
  }

  return {
    go,
    cancel,
    locationChanged: (path) => {
      if (active && active.path !== path) cancel()
    },
    onLeave: register(leaveHooks),
    onEnter: register(enterHooks),
    pendingPath: () => active?.path ?? null,
  }
}

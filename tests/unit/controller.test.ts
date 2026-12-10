import { describe, expect, it, vi } from 'vitest'
import { createNavigationController, type TransitionContext } from '../../src/app/navigation/controller.ts'
import type { TransitionPhase } from '../../src/app/store.ts'

function setup(reducedMotion = false) {
  let location = '/'
  const phases: TransitionPhase[] = []
  const commits: string[] = []
  const controller = createNavigationController({
    currentPath: () => location,
    commit: (path) => {
      commits.push(path)
      location = path
    },
    reducedMotion: () => reducedMotion,
    onPhase: (phase) => phases.push(phase),
    onHookError: vi.fn(),
  })
  return { controller, phases, commits, setLocation: (p: string) => (location = p) }
}

function deferred() {
  let resolve!: () => void
  const promise = new Promise<void>((r) => (resolve = r))
  return { promise, resolve }
}

describe('navigation controller', () => {
  it('commits without hooks and walks the phases', async () => {
    const { controller, phases, commits } = setup()
    await expect(controller.go('/about.html')).resolves.toBe('completed')
    expect(commits).toEqual(['/about.html'])
    expect(phases).toEqual(['leaving', 'entering', 'idle'])
  })

  it('waits for leave hooks before committing', async () => {
    const { controller, commits } = setup()
    const gate = deferred()
    controller.onLeave(() => gate.promise)
    const result = controller.go('/about.html')
    await Promise.resolve()
    expect(commits).toEqual([])
    gate.resolve()
    await expect(result).resolves.toBe('completed')
    expect(commits).toEqual(['/about.html'])
  })

  it('supersedes an in-flight navigation and commits only the latest', async () => {
    const { controller, commits } = setup()
    const signals: AbortSignal[] = []
    controller.onLeave(({ signal }) => {
      signals.push(signal)
      return new Promise<void>((r) => setTimeout(r, 5))
    })
    const first = controller.go('/about.html')
    const second = controller.go('/projects.html')
    await expect(first).resolves.toBe('superseded')
    await expect(second).resolves.toBe('completed')
    expect(commits).toEqual(['/projects.html'])
    expect(signals[0]?.aborted).toBe(true)
  })

  it('deduplicates repeated requests for the same destination', async () => {
    const { controller, commits } = setup()
    controller.onLeave(() => new Promise<void>((r) => setTimeout(r, 5)))
    const a = controller.go('/about.html')
    const b = controller.go('/about.html')
    expect(b).toBe(a)
    await a
    expect(commits).toEqual(['/about.html'])
  })

  it('treats navigation to the current location as a no-op', async () => {
    const { controller, commits } = setup()
    await expect(controller.go('/')).resolves.toBe('completed')
    expect(commits).toEqual([])
  })

  it('cancels when the location changes underneath it (back/forward)', async () => {
    const { controller, commits, phases, setLocation } = setup()
    const gate = deferred()
    controller.onLeave(() => gate.promise)
    const result = controller.go('/about.html')
    setLocation('/blog.html')
    controller.locationChanged('/blog.html')
    gate.resolve()
    await expect(result).resolves.toBe('cancelled')
    expect(commits).toEqual([])
    expect(phases.at(-1)).toBe('idle')
  })

  it('ignores location updates caused by its own commit', async () => {
    const { controller } = setup()
    let ctx: TransitionContext | undefined
    controller.onEnter((c) => {
      ctx = c
      controller.locationChanged('/about.html')
    })
    await expect(controller.go('/about.html')).resolves.toBe('completed')
    expect(ctx?.signal.aborted).toBe(false)
  })

  it('cancel() aborts the active navigation (unmount)', async () => {
    const { controller, commits } = setup()
    const gate = deferred()
    controller.onLeave(() => gate.promise)
    const result = controller.go('/about.html')
    controller.cancel()
    gate.resolve()
    await expect(result).resolves.toBe('cancelled')
    expect(commits).toEqual([])
  })

  it('still navigates when a hook throws', async () => {
    const { controller, commits } = setup()
    controller.onLeave(() => {
      throw new Error('animation failed')
    })
    await expect(controller.go('/about.html')).resolves.toBe('completed')
    expect(commits).toEqual(['/about.html'])
  })

  it('passes the reduced-motion preference to hooks', async () => {
    const { controller } = setup(true)
    const seen: boolean[] = []
    controller.onLeave(({ reducedMotion }) => void seen.push(reducedMotion))
    await controller.go('/about.html')
    expect(seen).toEqual([true])
  })

  it('unregisters hooks', async () => {
    const { controller } = setup()
    const hook = vi.fn()
    const off = controller.onLeave(hook)
    off()
    await controller.go('/about.html')
    expect(hook).not.toHaveBeenCalled()
  })
})

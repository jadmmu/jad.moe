const waiters = new Set<{ pathname: string; resolve: () => void }>()

export function signalRouteCommitted(pathname: string): void {
  for (const waiter of [...waiters]) {
    if (waiter.pathname !== pathname) continue
    waiters.delete(waiter)
    waiter.resolve()
  }
}

export function routeCommitted(path: string, signal: AbortSignal, timeoutMs = 400): Promise<void> {
  const pathname = new URL(path, 'http://local').pathname
  return new Promise((resolve) => {
    const waiter = { pathname, resolve: () => (clearTimeout(timer), resolve()) }
    const timer = setTimeout(() => (waiters.delete(waiter), resolve()), timeoutMs)
    signal.addEventListener('abort', () => (waiters.delete(waiter), waiter.resolve()), { once: true })
    waiters.add(waiter)
  })
}

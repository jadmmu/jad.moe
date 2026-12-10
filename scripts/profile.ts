import { chromium, type Page } from '@playwright/test'

const base = process.argv[2] ?? 'http://localhost:4173'

async function transfer(page: Page, path: string) {
  const sizes = new Map<string, number>()
  page.on('response', async (r) => {
    const type = r.request().resourceType()
    const length = Number((await r.allHeaders())['content-length'] ?? (await r.body().catch(() => Buffer.alloc(0))).length)
    sizes.set(type, (sizes.get(type) ?? 0) + length)
  })
  await page.goto(base + path, { waitUntil: 'networkidle' })
  const fonts = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.endsWith('.woff2')).map((e) => e.name.split('/').pop()))
  return { sizes: Object.fromEntries([...sizes].map(([k, v]) => [k, `${(v / 1024).toFixed(1)} KB`])), fonts }
}

async function frames(page: Page, action: () => Promise<void>) {
  await page.evaluate(() => {
    const w = window as unknown as { __frames: number[]; __stop: boolean }
    w.__frames = []
    w.__stop = false
    let last = performance.now()
    const tick = (t: number) => {
      w.__frames.push(t - last)
      last = t
      if (!w.__stop) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await action()
  const deltas = await page.evaluate(() => {
    const w = window as unknown as { __frames: number[]; __stop: boolean }
    w.__stop = true
    return w.__frames.slice(1)
  })
  const sorted = [...deltas].sort((a, b) => a - b)
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length
  return {
    frames: deltas.length,
    avgFps: Math.round(1000 / avg),
    p95ms: Math.round(sorted[Math.floor(sorted.length * 0.95)] ?? 0),
    over33ms: deltas.filter((d) => d > 33.4).length,
  }
}

const headed = process.argv.includes('--headed')
const browser = await chromium.launch({ headless: !headed })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
console.log('home transfer', await transfer(page, '/'))

const cls = await page.evaluate(
  () =>
    new Promise<number>((resolve) => {
      let total = 0
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) total += e.value
      }).observe({ type: 'layout-shift', buffered: true })
      setTimeout(() => resolve(total), 500)
    }),
)
console.log('home CLS', cls.toFixed(4))

const cdp = await page.context().newCDPSession(page)
for (const rate of [1, 4]) {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate })
  await page.goto(base + '/', { waitUntil: 'networkidle' })
  const sweep = await frames(page, async () => {
    for (const label of ['About', 'Projects', 'Research', 'Writings', 'Contact', 'About']) {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label, exact: true }).hover()
      await page.waitForTimeout(350)
    }
  })
  console.log(`menu sweep @${rate}x CPU`, sweep)
  const hoverLatency = await page.evaluate(async () => {
    const link = [...document.querySelectorAll<HTMLAnchorElement>('.dv-menu__link')][2]!
    const start = performance.now()
    link.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    link.dispatchEvent(new PointerEvent('pointerover', { pointerType: 'mouse', bubbles: true }))
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    return Math.round(performance.now() - start)
  })
  console.log(`hover to second frame @${rate}x CPU`, `${hoverLatency} ms`)
  const route = await frames(page, async () => {
    const started = Date.now()
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Projects', exact: true }).click()
    await page.waitForURL('**/projects.html')
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.dv-curtain')!).visibility === 'hidden')
    console.log(`  home -> projects settled in ${Date.now() - started} ms @${rate}x`)
  })
  console.log(`frame transition @${rate}x CPU`, route)
  const content = await frames(page, async () => {
    const started = Date.now()
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Research', exact: true }).click()
    await page.waitForURL('**/research.html')
    await page.waitForFunction(() => !document.querySelector<HTMLElement>('[data-route-content]')?.style.opacity)
    console.log(`  projects -> research settled in ${Date.now() - started} ms @${rate}x`)
  })
  console.log(`content transition @${rate}x CPU`, content)
}
await browser.close()

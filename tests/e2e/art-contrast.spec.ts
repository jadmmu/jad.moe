import { expect, test, type Page } from '@playwright/test'

async function measure(page: Page) {
  const boxes = await page.evaluate(() => {
    const out: { text: string; color: string; size: number; weight: number; r: number[] }[] = []
    const seen = new Set<Element>()
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (w.nextNode()) {
      const el = w.currentNode.parentElement!
      if (!w.currentNode.textContent!.trim() || seen.has(el)) continue
      seen.add(el)
      if (el.closest('[aria-hidden="true"], .sr-only')) continue
      const cs = getComputedStyle(el)
      const b = el.getBoundingClientRect()
      if (cs.visibility !== 'visible' || b.width === 0 || b.bottom < 0 || b.top > innerHeight || Number(cs.opacity) === 0) continue
      out.push({ text: el.textContent!.trim().slice(0, 36), color: cs.color, size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight), r: [b.left, b.top, b.width, b.height] })
    }
    return out
  })
  await page.addStyleTag({ content: '* { color: transparent !important; -webkit-text-stroke: 0 !important; border-color: transparent !important; } svg, img:not(.ch-plate img, .ch-plate__img) { visibility: hidden !important; }' })
  await page.waitForTimeout(200)
  const png = (await page.screenshot()).toString('base64')
  return page.evaluate(
    async ({ png, boxes }) => {
      const img = new Image()
      img.src = `data:image/png;base64,${png}`
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      const g = c.getContext('2d')!
      g.drawImage(img, 0, 0)
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      const lum = (r: number, gg: number, b: number) => 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b)
      return boxes.map((x) => {
        const k = c.width / innerWidth
        const [l = 0, t = 0, w = 1, h = 1] = x.r.map((v) => Math.round(v * k))
        const d = g.getImageData(Math.max(0, l), Math.max(0, t), Math.max(1, Math.min(w, c.width - l)), Math.max(1, Math.min(h, c.height - t))).data
        const ls: number[] = []
        for (let i = 0; i < d.length; i += 4) ls.push(lum(d[i]!, d[i + 1]!, d[i + 2]!))
        ls.sort((a, b) => a - b)
        const bg = ls[Math.floor(ls.length * 0.95)]!
        const fc = (x.color.match(/[\d.]+/g) ?? []).map(Number)
        const fg = lum(fc[0]!, fc[1]!, fc[2]!)
        const [hi, lo] = [fg, bg].sort((a, b) => b - a)
        const ratio = (hi! + 0.05) / (lo! + 0.05)
        const large = x.size >= 24 || (x.size >= 18.66 && x.weight >= 700)
        return { text: x.text, ratio: Number(ratio.toFixed(2)), need: large ? 3 : 4.5 }
      })
    },
    { png, boxes },
  )
}

const CASES: [string, string, number][] = [
  ['home', '/', 1440],
  ['home', '/', 390],
  ['chapter', '/blog.html', 1440],
  ['chapter', '/blog.html', 390],
]

for (const [name, path, width] of CASES) {
  test(`text over the Writings artwork meets WCAG AA (${name}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: width > 500 ? 900 : 844 })
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    if (name === 'home') {
      const link = page.locator('.dv-menu--stage a', { hasText: 'Writings' }).first()
      if (width > 500) await link.hover()
      else await link.focus()
    }
    await page.waitForTimeout(2200)
    const failing = (await measure(page)).filter((r) => r.ratio < r.need)
    expect(failing).toEqual([])
  })
}

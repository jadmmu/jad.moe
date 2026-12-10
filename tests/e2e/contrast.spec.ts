import { expect, test } from '@playwright/test'

const PAGES = ['/', '/about.html', '/projects.html', '/projects/phi.html', '/research.html', '/blog.html', '/posts/2026-07-27-ssa-construction.html', '/contact.html', '/interests.html', '/reports.html', '/nowhere']

const lowContrastText = () => {
  const lum = (c: number[]) => {
    const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!)
  }
  const ground = [20, 18, 20]
  const failures: string[] = []
  const seen = new Set<Element>()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement!
    if (!walker.currentNode.textContent!.trim() || seen.has(el)) continue
    seen.add(el)
    if (el.closest('[aria-hidden="true"], .sr-only, pre, code, .katex, .dv-curtain')) continue
    const cs = getComputedStyle(el)
    if (cs.visibility !== 'visible' || el.getBoundingClientRect().width === 0) continue
    if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && !cs.backgroundColor.endsWith(', 0)')) continue
    const c = (cs.color.match(/[\d.]+/g) ?? []).map(Number)
    const a = c[3] ?? 1
    const fg = c.slice(0, 3).map((v, i) => v * a + ground[i]! * (1 - a))
    const [hi, lo] = [lum(fg), lum(ground)].sort((x, y) => y - x)
    const ratio = (hi! + 0.05) / (lo! + 0.05)
    const size = parseFloat(cs.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700)
    if (ratio < (large ? 3 : 4.5)) failures.push(`${ratio.toFixed(2)} ${cs.color} "${el.textContent!.trim().slice(0, 40)}"`)
  }
  return failures
}

for (const width of [1440, 390]) {
  test(`functional text meets WCAG AA against the ground at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of PAGES) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(1400)
      expect(await page.evaluate(lowContrastText), `${path} at ${width}`).toEqual([])
    }
  })
}

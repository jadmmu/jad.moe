import { chromium, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = process.argv[2] ?? 'http://localhost:4173'
const out = path.resolve(process.argv[3] ?? 'docs/chiaroscuro/screenshots')
const only = process.argv[4]

interface Shot {
  name: string
  path: string
  width: number
  height: number
  act?: (page: Page) => Promise<void>
  fullPage?: boolean
}

const hover = (label: string) => async (page: Page) => {
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label, exact: true }).hover()
  await page.waitForTimeout(900)
}

const openMenu = async (page: Page) => {
  await page.getByText('Menu', { exact: true }).click()
  await page.waitForTimeout(400)
}

const VIEWPORTS = {
  w1920: [1920, 1080],
  w1440: [1440, 900],
  w1024: [1024, 768],
  w768: [768, 1024],
  w430: [430, 932],
  w390: [390, 844],
  w320: [320, 640],
  land: [844, 390],
} as const

type ViewportId = keyof typeof VIEWPORTS

const view = (name: string, path: string, viewport: ViewportId, extra: Partial<Shot> = {}): Shot => {
  const [width, height] = VIEWPORTS[viewport]
  return { name: `${name}-${viewport}`, path, width, height, ...extra }
}

const PAGES: readonly [string, string][] = [
  ['10-about', '/about.html'],
  ['11-projects', '/projects.html'],
  ['12-project-phi', '/projects/phi.html'],
  ['13-research', '/research.html'],
  ['14-writings', '/blog.html'],
  ['15-article', '/posts/2026-07-27-ssa-construction.html'],
  ['16-contact', '/contact.html'],
  ['17-interests', '/interests.html'],
  ['18-reports', '/reports.html'],
  ['19-not-found', '/nowhere'],
  ['20-studiolo', '/studiolo/mechanica.html'],
]

const SHOTS: Shot[] = [
  ...(['w1920', 'w1440', 'w1024', 'w768', 'w430', 'w390', 'w320', 'land'] as const).map((v) => view('01-home', '/', v)),
  ...(['About', 'Projects', 'Research', 'Writings', 'Contact'] as const).map((label, i) => view(`0${i + 2}-home-${label.toLowerCase()}`, '/', 'w1440', { act: hover(label) })),
  view('07-home-full', '/', 'w390', { fullPage: true }),
  view('08-mobile-menu', '/projects.html', 'w390', { act: openMenu }),
  ...PAGES.flatMap(([name, path]) => [view(name, path, 'w1440'), view(`${name}-full`, path, 'w1440', { fullPage: true }), view(name, path, 'w390', { fullPage: true })]),
  view('11-projects', '/projects.html', 'w768'),
  view('10-about', '/about.html', 'w1920'),
  ...(['athens', 'rembrandt', 'jerome'] as const).flatMap((art) =>
    (['w1440', 'w390'] as const).flatMap((v) => [
      view(`30-writings-${art}-home`, `/?writings=${art}`, v, { act: hover('Writings') }),
      view(`31-writings-${art}-chapter`, `/blog.html?writings=${art}`, v),
    ]),
  ),
]

await mkdir(out, { recursive: true })
const browser = await chromium.launch()
for (const shot of SHOTS.filter((s) => !only || s.name.includes(only))) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height }, deviceScaleFactor: 1 })
  await page.goto(base + shot.path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(2, 2)
  await page.waitForTimeout(1300)
  await shot.act?.(page)
  await page.screenshot({ path: path.join(out, `${shot.name}.jpg`), type: 'jpeg', quality: 82, fullPage: shot.fullPage ?? false })
  await page.close()
  console.log(shot.name)
}
await browser.close()

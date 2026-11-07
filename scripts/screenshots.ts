import { chromium, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = process.argv[2] ?? 'http://localhost:4173'
const out = path.resolve(process.argv[3] ?? 'docs/divina/screenshots/phase-1a')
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

const SHOTS: Shot[] = [
  { name: '01-home-1440', path: '/', width: 1440, height: 900 },
  { name: '01-home-1920', path: '/', width: 1920, height: 1080 },
  { name: '02-home-projects-1440', path: '/', width: 1440, height: 900, act: hover('Projects') },
  { name: '03-home-research-1440', path: '/', width: 1440, height: 900, act: hover('Research') },
  { name: '03b-home-about-1440', path: '/', width: 1440, height: 900, act: hover('About') },
  { name: '03c-home-writings-1440', path: '/', width: 1440, height: 900, act: hover('Writings') },
  { name: '03d-home-contact-1440', path: '/', width: 1440, height: 900, act: hover('Contact') },
  { name: '04-projects-1440', path: '/projects.html', width: 1440, height: 900 },
  { name: '04b-projects-full-1440', path: '/projects.html', width: 1440, height: 900, fullPage: true },
  { name: '05-research-1440', path: '/research.html', width: 1440, height: 900, fullPage: true },
  { name: '05b-about-1440', path: '/about.html', width: 1440, height: 900, fullPage: true },
  { name: '05c-writings-1440', path: '/blog.html', width: 1440, height: 900 },
  { name: '05d-post-1440', path: '/posts/2026-07-27-ssa-construction.html', width: 1440, height: 900 },
  { name: '05e-contact-1440', path: '/contact.html', width: 1440, height: 900 },
  { name: '06-home-768', path: '/', width: 768, height: 1024 },
  { name: '06b-projects-768', path: '/projects.html', width: 768, height: 1024 },
  { name: '07-home-390', path: '/', width: 390, height: 844 },
  { name: '07b-home-390-full', path: '/', width: 390, height: 844, fullPage: true },
  { name: '08-mobile-menu-390', path: '/projects.html', width: 390, height: 844, act: openMenu },
  { name: '08b-projects-390', path: '/projects.html', width: 390, height: 844 },
  { name: '09-home-landscape-844', path: '/', width: 844, height: 390 },
]

await mkdir(out, { recursive: true })
const browser = await chromium.launch()
for (const shot of SHOTS.filter((s) => !only || s.name.includes(only))) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height }, deviceScaleFactor: 1 })
  await page.goto(base + shot.path, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(2, 2)
  await page.waitForTimeout(300)
  await shot.act?.(page)
  await page.screenshot({ path: path.join(out, `${shot.name}.jpg`), type: 'jpeg', quality: 82, fullPage: shot.fullPage ?? false })
  await page.close()
  console.log(shot.name)
}
await browser.close()

import { chromium, type Page } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = process.argv[2] ?? 'http://localhost:4173'
const out = path.resolve(process.argv[3] ?? 'docs/ingenium/screenshots')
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
  { name: 'A-home-atelier-1440', path: '/?direction=atelier', width: 1440, height: 900 },
  { name: 'B-home-observatory-1440', path: '/', width: 1440, height: 900 },
  { name: '01-home-1920', path: '/', width: 1920, height: 1080 },
  { name: '01-home-1440', path: '/', width: 1440, height: 900 },
  { name: '01-home-1280x720', path: '/', width: 1280, height: 720 },
  { name: '02-home-projects-1440', path: '/', width: 1440, height: 900, act: hover('Projects') },
  { name: '03-home-research-1440', path: '/', width: 1440, height: 900, act: hover('Research') },
  { name: '03b-home-writings-1440', path: '/', width: 1440, height: 900, act: hover('Writings') },
  { name: '03c-home-about-1440', path: '/', width: 1440, height: 900, act: hover('About') },
  { name: '03d-home-contact-1440', path: '/', width: 1440, height: 900, act: hover('Contact') },
  { name: '04-about-1440', path: '/about.html', width: 1440, height: 900 },
  { name: '05-projects-1440', path: '/projects.html', width: 1440, height: 900 },
  { name: '06-research-1440', path: '/research.html', width: 1440, height: 900 },
  { name: '07-article-1440', path: '/posts/2026-07-27-ssa-construction.html', width: 1440, height: 900 },
  { name: '07b-writings-1440', path: '/blog.html', width: 1440, height: 900 },
  { name: '07c-contact-1440', path: '/contact.html', width: 1440, height: 900 },
  { name: '07d-reports-1440', path: '/reports.html', width: 1440, height: 900 },
  { name: '07e-not-found-1440', path: '/nowhere', width: 1440, height: 900 },
  { name: '08-home-768', path: '/', width: 768, height: 1024 },
  { name: '08b-projects-768', path: '/projects.html', width: 768, height: 1024 },
  { name: '09-home-390', path: '/', width: 390, height: 844 },
  { name: '09b-home-390-full', path: '/', width: 390, height: 844, fullPage: true },
  { name: '09c-mobile-menu-390', path: '/projects.html', width: 390, height: 844, act: openMenu },
  { name: '10-avatar-stirner-1440', path: '/about.html', width: 1440, height: 900 },
  { name: '10b-avatar-voltaire-1440', path: '/about.html?avatar=voltaire', width: 1440, height: 900 },
  { name: '10c-avatar-voltaire-home-1440', path: '/?avatar=voltaire', width: 1440, height: 900 },
  { name: '11-studiolo-1440', path: '/studiolo/mechanica.html', width: 1440, height: 900 },
  { name: 'S1-obsidian-home-1440', path: '/?study=obsidian', width: 1440, height: 900 },
  { name: 'S1-obsidian-home-1920', path: '/?study=obsidian', width: 1920, height: 1080 },
  { name: 'S1-obsidian-projects-1440', path: '/?study=obsidian', width: 1440, height: 900, act: hover('Projects') },
  { name: 'S1-obsidian-research-1440', path: '/?study=obsidian', width: 1440, height: 900, act: hover('Research') },
  { name: 'S1-obsidian-about-1440', path: '/?study=obsidian', width: 1440, height: 900, act: hover('About') },
  { name: 'S1-obsidian-mobile-390', path: '/?study=obsidian', width: 390, height: 844 },
  { name: 'S2-prussian-home-1440', path: '/?study=prussian', width: 1440, height: 900 },
  { name: 'S2-prussian-home-1920', path: '/?study=prussian', width: 1920, height: 1080 },
  { name: 'S2-prussian-projects-1440', path: '/?study=prussian', width: 1440, height: 900, act: hover('Projects') },
  { name: 'S2-prussian-research-1440', path: '/?study=prussian', width: 1440, height: 900, act: hover('Research') },
  { name: 'S2-prussian-about-1440', path: '/?study=prussian', width: 1440, height: 900, act: hover('About') },
  { name: 'S2-prussian-mobile-390', path: '/?study=prussian', width: 390, height: 844 },
  { name: 'S3-ivory-home-1440', path: '/?study=ivory', width: 1440, height: 900 },
  { name: 'S3-ivory-home-1920', path: '/?study=ivory', width: 1920, height: 1080 },
  { name: 'S3-ivory-projects-1440', path: '/?study=ivory', width: 1440, height: 900, act: hover('Projects') },
  { name: 'S3-ivory-research-1440', path: '/?study=ivory', width: 1440, height: 900, act: hover('Research') },
  { name: 'S3-ivory-about-1440', path: '/?study=ivory', width: 1440, height: 900, act: hover('About') },
  { name: 'S3-ivory-mobile-390', path: '/?study=ivory', width: 390, height: 844 },
  { name: 'S4-chiaroscuro-home-1440', path: '/?study=chiaroscuro', width: 1440, height: 900 },
  { name: 'S4-chiaroscuro-home-1920', path: '/?study=chiaroscuro', width: 1920, height: 1080 },
  { name: 'S4-chiaroscuro-projects-1440', path: '/?study=chiaroscuro', width: 1440, height: 900, act: hover('Projects') },
  { name: 'S4-chiaroscuro-research-1440', path: '/?study=chiaroscuro', width: 1440, height: 900, act: hover('Research') },
  { name: 'S4-chiaroscuro-about-1440', path: '/?study=chiaroscuro', width: 1440, height: 900, act: hover('About') },
  { name: 'S4-chiaroscuro-mobile-390', path: '/?study=chiaroscuro', width: 390, height: 844 },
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

import { expect, test, type Page } from '@playwright/test'

function track(page: Page) {
  const urls: string[] = []
  page.on('request', (r) => urls.push(new URL(r.url()).pathname))
  return urls
}

const menuLink = (page: Page, label: string) => page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label, exact: true })

test.describe('artwork loading', () => {
  test('home loads only its own artwork and the active avatar', async ({ page }) => {
    const urls = track(page)
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const art = urls.filter((u) => u.startsWith('/art/'))
    expect(art.length).toBeGreaterThan(0)
    expect(art.every((u) => u.startsWith('/art/forge-'))).toBe(true)
    expect(urls).toContain('/identity/stirner-ink.webp')
    expect(urls.some((u) => u.includes('voltaire'))).toBe(false)
  })

  test('previewing a section loads its artwork on intent', async ({ page }) => {
    const urls = track(page)
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(urls.some((u) => u.startsWith('/art/birds-'))).toBe(false)
    await menuLink(page, 'Projects').hover()
    await expect.poll(() => urls.some((u) => u.startsWith('/art/birds-ink'))).toBe(true)
    await expect(page.locator('[data-composition]')).toContainText('Codex on the Flight of Birds')
  })

  test('each primary destination credits its artwork', async ({ page }) => {
    const credits: Record<string, string> = {
      About: 'Ribera · Archimedes',
      Projects: 'Leonardo · Codex on the Flight of Birds',
      Research: 'Leonardo · Studies of water',
      Writings: 'Raphael · The School of Athens',
      Contact: 'Zurbarán · Saint Francis in Meditation',
    }
    await page.goto('/')
    await expect(page.locator('[data-composition]')).toContainText('Velázquez · Apollo in the Forge of Vulcan')
    for (const [label, credit] of Object.entries(credits)) {
      await menuLink(page, label).hover()
      await expect(page.locator('[data-composition]')).toContainText(credit)
    }
  })

  test('engineering illustrations are labelled as schematic', async ({ page }) => {
    await page.goto('/projects.html')
    await expect(page.locator('[data-overlay="airfoil"]')).toContainText('not computed')
    await page.goto('/research.html')
    await expect(page.locator('[data-overlay="vortex"]')).toContainText('not simulated')
  })

  test('artwork never enters the accessibility tree', async ({ page }) => {
    await page.goto('/about.html')
    await expect(page.locator('[data-composition]')).toHaveAttribute('aria-hidden', 'true')
    await expect(page.getByRole('img')).toHaveCount(0)
  })
})

test.describe('avatar', () => {
  test('Stirner is the configured insignia on home, rail and article', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.dv-home__signature [data-avatar]')).toHaveAttribute('data-avatar', 'stirner')
    await page.goto('/posts/2026-07-27-ssa-construction.html')
    await expect(page.locator('.dv-article__author [data-avatar]')).toHaveAttribute('data-avatar', 'stirner')
    await expect(page.locator('.dv-rail .dv-wordmark [data-avatar]')).toHaveAttribute('data-avatar', 'stirner')
  })

  test('Voltaire can be compared with ?avatar=voltaire and is otherwise never requested', async ({ page }) => {
    const urls = track(page)
    await page.goto('/about.html')
    await page.waitForLoadState('networkidle')
    expect(urls.some((u) => u.includes('voltaire'))).toBe(false)
    await page.goto('/about.html?avatar=voltaire')
    await expect(page.locator('.dv-rail .dv-wordmark [data-avatar]')).toHaveAttribute('data-avatar', 'voltaire')
    await expect(page.locator('[data-overlay="compass"] [data-avatar]')).toHaveAttribute('data-avatar', 'voltaire')
    await expect.poll(() => urls.includes('/identity/voltaire-ink.webp')).toBe(true)
  })
})

test.describe('legacy immersive URLs', () => {
  const legacy: readonly [string, string, string][] = [
    ['/pilgrimage.html', 'The Studiolo', '/studiolo.html'],
    ['/pilgrimage/inferno.html', 'Philosophia', '/studiolo/philosophia.html'],
    ['/pilgrimage/purgatorio.html', 'Mechanica', '/studiolo/mechanica.html'],
    ['/pilgrimage/paradiso.html', 'Scientia', '/studiolo/scientia.html'],
  ]
  for (const [path, heading, canonical] of legacy) {
    test(`${path} still resolves`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://jad.moe${canonical}`)
    })
  }
})

test('Interests lists the three domains without inventing work', async ({ page }) => {
  await page.goto('/interests.html')
  for (const name of ['Philosophia', 'Mechanica', 'Scientia']) await expect(page.getByRole('heading', { level: 3, name })).toBeVisible()
  const philosophia = page.locator('.dv-domains__entry').filter({ hasText: 'Philosophia' })
  await expect(philosophia).toContainText('No projects yet')
  await expect(philosophia).toContainText('No essays yet')
})

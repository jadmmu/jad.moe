import { expect, test, type Page } from '@playwright/test'

const IMMERSIVE_CHUNK = /\/_app\/(RealmStage|PilgrimageRoot)-/

function trackRequests(page: Page): string[] {
  const urls: string[] = []
  page.on('request', (r) => urls.push(r.url()))
  return urls
}

const durationMs = (page: Page, token: string) =>
  page.evaluate((t) => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(t).trim()
    const value = parseFloat(raw)
    return raw.endsWith('ms') ? value : value * 1000
  }, token)

const threeLoaded = (page: Page) => page.evaluate(() => '__THREE__' in window)

test('browsing the Index never downloads the immersive renderer', async ({ page }) => {
  const requests = trackRequests(page)
  await page.goto('/')
  for (const label of ['About', 'Projects', 'Research', 'Writings', 'Contact']) {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label, exact: true }).hover()
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label, exact: true }).click()
    await expect(page.locator('h1')).toBeVisible()
  }
  for (const label of ['Interests', 'Reports']) {
    await page.getByRole('navigation', { name: 'Secondary' }).getByRole('link', { name: label, exact: true }).click()
    await expect(page.locator('h1')).toBeVisible()
  }
  await page.goto('/posts/2026-07-27-ssa-construction.html')
  await expect(page.locator('.prose')).toBeVisible()
  expect(requests.filter((u) => IMMERSIVE_CHUNK.test(u))).toEqual([])
  expect(await threeLoaded(page)).toBe(false)
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('entering the Studiolo lazy-loads the renderer and returning keeps the Index usable', async ({ page }) => {
  const requests = trackRequests(page)
  await page.goto('/')
  expect(await threeLoaded(page)).toBe(false)
  await page.getByRole('link', { name: 'Enter the Studiolo' }).click()
  await expect(page).toHaveURL('/studiolo.html')
  await expect(page.getByRole('heading', { level: 1, name: 'The Studiolo' })).toBeVisible()
  await expect.poll(() => requests.some((u) => /RealmStage-/.test(u))).toBe(true)
  await expect.poll(() => threeLoaded(page)).toBe(true)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'index')

  await page.getByRole('link', { name: 'Begin →' }).click()
  await expect(page).toHaveURL('/studiolo/philosophia.html')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'philosophia')

  await page.getByRole('link', { name: '← Return to the Index' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'index')
  await expect(page.locator('canvas')).toHaveCount(0)
})

test.describe('without WebGL', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type.startsWith('webgl')) return null
        return (original as (...a: unknown[]) => unknown).call(this, type, ...args)
      } as typeof original
    })
  })

  test('the Studiolo still renders its content and never loads three.js', async ({ page }) => {
    const requests = trackRequests(page)
    await page.goto('/studiolo/scientia.html')
    await expect(page.getByRole('heading', { level: 1, name: 'Scientia' })).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect(requests.filter((u) => /RealmStage-/.test(u))).toEqual([])
    await expect(page.locator('canvas')).toHaveCount(0)
  })
})

test.describe('keyboard and accessibility', () => {
  test('the first tab stop is a skip link that moves focus to main content', async ({ page }) => {
    await page.goto('/about.html')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
  })

  test('primary navigation is operable from the keyboard and moves focus to main', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Research' }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/research.html')
    await expect(page.locator('#main')).toBeFocused()
  })

  test('focus indicator is visible', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)
    expect(outline).not.toBe('none')
  })

  test('each page has exactly one h1 and no skipped heading levels', async ({ page }) => {
    for (const path of ['/', '/about.html', '/projects.html', '/research.html', '/blog.html', '/posts/2026-07-26-what-was-actually-hard.html', '/studiolo.html']) {
      await page.goto(path)
      const levels = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1])))
      expect(levels.filter((l) => l === 1), path).toHaveLength(1)
      levels.reduce((prev, level) => {
        expect(level - prev, `${path}: h${prev} -> h${level}`).toBeLessThanOrEqual(1)
        return level
      })
    }
  })

  test('layout has no horizontal overflow on a phone-sized viewport', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    for (const path of ['/', '/projects.html', '/posts/2026-07-26-what-was-actually-hard.html']) {
      await page.goto(path)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('studiolo titles are not animated when the system prefers reduced motion', async ({ page }) => {
    await page.goto('/studiolo/mechanica.html')
    const title = page.locator('[data-realm-title]')
    await expect(title).toBeVisible()
    expect(await title.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
    expect(await durationMs(page, '--dv-duration-base')).toBe(0)
  })

  test('the motion preference control overrides the system setting and persists', async ({ page }) => {
    await page.goto('/about.html')
    await page.getByLabel('Motion').selectOption('full')
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full')
    expect(await durationMs(page, '--dv-duration-base')).toBe(280)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full')
  })
})

import { expect, test, type Page } from '@playwright/test'

const NAV: readonly [string, string, string, 'Primary' | 'Secondary'][] = [
  ['About', '/about.html', 'About', 'Primary'],
  ['Projects', '/projects.html', 'Projects', 'Primary'],
  ['Research', '/research.html', 'Research', 'Primary'],
  ['Interests', '/interests.html', 'Areas of Interest', 'Secondary'],
  ['Writings', '/blog.html', 'Writings', 'Primary'],
  ['Reports', '/reports.html', 'Technical Reports', 'Secondary'],
  ['Contact', '/contact.html', 'Contact', 'Primary'],
]

const POSTS = [
  ['/posts/2026-07-29-mathematical-menagerie.html', 'The Mathematical Menagerie: One Tool Was Not Enough'],
  ['/posts/2026-07-27-ssa-construction.html', 'Two Definitions, One Use: Building SSA in a Haskell Compiler'],
  ['/posts/2026-07-26-what-was-actually-hard.html', 'What Was Actually Hard: Finishing a Verified Compiler in Lean 4'],
  ['/posts/2024-07-25-phi-verification-gap.html', 'The Verification Gap: Building a Proven-Correct Compiler in Lean 4'],
] as const

const primaryNav = (page: Page) => page.getByRole('navigation', { name: 'Primary' })

async function markDocument(page: Page) {
  await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 1))
}

const sameDocument = (page: Page) => page.evaluate(() => (window as unknown as { __marker?: number }).__marker === 1)

test('homepage loads with content and no console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle('Jad Assaf — jad.moe')
  await expect(page.getByRole('heading', { level: 1, name: 'Jad Assaf' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'AQUADESIC' })).toBeVisible()
  expect(errors).toEqual([])
})

test('main navigation works client-side and keeps aria-current in sync with the URL', async ({ page }) => {
  await page.goto('/')
  await markDocument(page)
  for (const [label, path, heading, nav] of NAV) {
    await page.getByRole('navigation', { name: nav }).getByRole('link', { name: label, exact: true }).click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible()
    await expect(page.getByRole('navigation', { name: nav }).getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('[aria-current="page"]:visible')).toHaveCount(1)
  }
  await page.getByRole('link', { name: 'Jad Assaf (home)' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Jad Assaf' })).toBeVisible()
  expect(await sameDocument(page)).toBe(true)
})

test('browser back and forward restore the right page', async ({ page }) => {
  await page.goto('/')
  await primaryNav(page).getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL('/about.html')
  await primaryNav(page).getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL('/projects.html')
  await page.goBack()
  await expect(page).toHaveURL('/about.html')
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1, name: 'Jad Assaf' })).toBeVisible()
  await page.goForward()
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
  await expect(page).toHaveTitle('About — Jad Assaf')
})

for (const [path, title] of POSTS) {
  test(`legacy article URL ${path} resolves`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.locator('.prose')).toBeVisible()
    await expect(page.getByRole('link', { name: /^Commit [0-9a-f]{7}/ })).toHaveAttribute('href', /github\.com\/jadmmu\/jad\.moe\/commit\//)
  })
}

test('article navigation moves between posts without a reload', async ({ page }) => {
  await page.goto(POSTS[1][0])
  await markDocument(page)
  await page.getByRole('link', { name: /Older/ }).click()
  await expect(page).toHaveURL(POSTS[2][0])
  await expect(page.getByRole('heading', { level: 1, name: POSTS[2][1] })).toBeVisible()
  await expect(page.locator('.prose .katex-display').first()).toBeVisible()
  expect(await sameDocument(page)).toBe(true)
})

test('table of contents links jump to heading anchors', async ({ page }) => {
  await page.goto(POSTS[0][0])
  await page.getByRole('navigation', { name: 'Table of Contents' }).getByRole('link', { name: 'What changed' }).click()
  await expect(page).toHaveURL(/#what-changed$/)
  await expect(page.locator('#what-changed')).toBeInViewport()
})

test.describe('direct deep links', () => {
  for (const path of ['/about', '/projects', '/blog', '/posts/2026-07-27-ssa-construction', '/studiolo/mechanica', '/pilgrimage/inferno']) {
    test(`extensionless ${path} hydrates`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
      expect(errors).toEqual([])
    })
  }

  test('project filter is restored from the query string and survives reload', async ({ page }) => {
    await page.goto('/projects.html?category=kernel')
    await expect(page.locator('[data-project]')).toHaveCount(1)
    await page.reload()
    await expect(page.locator('[data-project]')).toHaveCount(1)
    await page.getByRole('link', { name: 'All' }).click()
    await expect(page.locator('[data-project]')).toHaveCount(7)
    await page.goBack()
    await expect(page).toHaveURL('/projects.html?category=kernel')
    await expect(page.locator('[data-project]')).toHaveCount(1)
  })
})

test.describe('unknown routes', () => {
  for (const path of ['/does-not-exist', '/posts/missing.html', '/pilgrimage/limbo.html', '/a/b/c']) {
    test(`${path} returns the 404 page`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(404)
      await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
      await page.getByRole('main').getByRole('link', { name: 'Home' }).click()
      await expect(page).toHaveURL('/')
    })
  }
})

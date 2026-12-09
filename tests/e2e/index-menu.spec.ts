import { expect, test, type Page } from '@playwright/test'

const primary = (page: Page) => page.getByRole('navigation', { name: 'Primary' })
const menuLink = (page: Page, label: string) => primary(page).getByRole('link', { name: label, exact: true })
const scene = (page: Page) => page.locator('[data-scene]')

async function expectSettled(page: Page) {
  await expect(page.locator('.dv-curtain')).toBeHidden()
  await expect
    .poll(() =>
      page.evaluate(() => {
        const el = document.querySelector<HTMLElement>('[data-route-content]')
        return el ? [el.style.opacity, el.style.visibility, el.style.transform].join('|') : 'home'
      }),
    )
    .toMatch(/^(\|\||home)$/)
}

async function trackCurtain(page: Page) {
  await page.evaluate(() => {
    const curtain = document.querySelector('.dv-curtain')!
    const w = window as unknown as { __curtainShown: boolean; __curtainCovered: boolean }
    w.__curtainShown = false
    w.__curtainCovered = false
    new MutationObserver(() => {
      const cs = getComputedStyle(curtain)
      if (cs.visibility !== 'visible') return
      w.__curtainShown = true
      if (Math.abs(new DOMMatrix(cs.transform).m41) < 2) w.__curtainCovered = true
    }).observe(curtain, { attributes: true, attributeFilter: ['style'] })
  })
}

const curtainWasShown = (page: Page) => page.evaluate(() => (window as unknown as { __curtainShown: boolean }).__curtainShown)

test.describe('menu engine', () => {
  test('arrow keys, Home and End move focus; Space activates', async ({ page }) => {
    await page.goto('/')
    await menuLink(page, 'About').focus()
    await page.keyboard.press('ArrowDown')
    await expect(menuLink(page, 'Projects')).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('ArrowUp')
    await expect(menuLink(page, 'Contact')).toBeFocused()
    await page.keyboard.press('Home')
    await expect(menuLink(page, 'About')).toBeFocused()
    await page.keyboard.press('End')
    await expect(menuLink(page, 'Contact')).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('Space')
    await expect(page).toHaveURL('/blog.html')
    await expect(page.getByRole('heading', { level: 1, name: 'Writings' })).toBeVisible()
  })

  test('Enter activates a focused item', async ({ page }) => {
    await page.goto('/')
    await menuLink(page, 'Research').focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/research.html')
  })

  test('hover and focus select an item and drive the scene', async ({ page }) => {
    await page.goto('/')
    await expect(scene(page)).toHaveAttribute('data-scene', 'home')
    await menuLink(page, 'Projects').hover()
    await expect(scene(page)).toHaveAttribute('data-scene', 'projects')
    await expect(page.locator('.dv-menu__item[data-indicated]')).toHaveText(/Projects/)
    await expect(page.locator('[data-readout]')).toContainText('artifacts')
    await menuLink(page, 'Research').focus()
    await expect(scene(page)).toHaveAttribute('data-scene', 'research')
    await page.mouse.move(5, 5)
    await page.locator('body').click({ position: { x: 5, y: 5 } })
    await expect(scene(page)).toHaveAttribute('data-scene', 'home')
    await expect(page.locator('.dv-menu__item[data-indicated]')).toHaveCount(0)
  })

  test('the active route stays indicated in the masthead', async ({ page }) => {
    await page.goto('/research.html')
    await expect(page.locator('.dv-menu--masthead .dv-menu__item[data-indicated]')).toHaveText(/Research/)
    await expect(menuLink(page, 'Research')).toHaveAttribute('aria-current', 'page')
    await page.goto('/posts/2026-07-27-ssa-construction.html')
    await expect(page.locator('.dv-menu--masthead .dv-menu__item[data-indicated]')).toHaveText(/Writings/)
  })

  test('menu items are real links that work without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await expect(menuLink(page, 'Contact')).toHaveAttribute('href', '/contact.html')
    await menuLink(page, 'Contact').click()
    await expect(page).toHaveURL('/contact.html')
    await context.close()
  })
})

test.describe('route transitions', () => {
  test('a frame transition plays the curtain and leaves no residual styles', async ({ page }) => {
    await page.goto('/')
    await trackCurtain(page)
    await menuLink(page, 'About').click()
    await expect(page).toHaveURL('/about.html')
    await expectSettled(page)
    expect(await curtainWasShown(page)).toBe(true)
    expect(await page.evaluate(() => (window as unknown as { __curtainCovered: boolean }).__curtainCovered)).toBe(true)
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
  })

  test('rapid navigation ends on the last destination in a valid state', async ({ page }) => {
    await page.goto('/about.html')
    for (const label of ['Projects', 'Research', 'Writings', 'Contact']) await menuLink(page, label).click({ noWaitAfter: true })
    await expect(page).toHaveURL('/contact.html')
    await expect(page.getByRole('heading', { level: 1, name: 'Contact' })).toBeVisible()
    await expectSettled(page)
    await expect(page.locator('.dv-menu--masthead .dv-menu__item[data-indicated]')).toHaveText(/Contact/)
  })

  test('back during a transition cancels it and the page stays consistent', async ({ page }) => {
    await page.goto('/')
    await menuLink(page, 'About').click()
    await expect(page).toHaveURL('/about.html')
    await expectSettled(page)
    await menuLink(page, 'Projects').click({ noWaitAfter: true })
    await page.goBack()
    await expectSettled(page)
    const path = new URL(page.url()).pathname
    const heading = { '/': 'Jad Assaf', '/about.html': 'About', '/projects.html': 'Projects' }[path]
    expect(heading).toBeDefined()
    await expect(page.getByRole('heading', { level: 1, name: heading!, exact: true })).toBeVisible()
  })

  test('back and forward across frame and content transitions', async ({ page }) => {
    await page.goto('/')
    await menuLink(page, 'About').click()
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
    await menuLink(page, 'Research').click()
    await expect(page.getByRole('heading', { level: 1, name: 'Research' })).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1, name: 'Jad Assaf' })).toBeVisible()
    await page.goForward()
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
    await expectSettled(page)
  })

  test('focus moves to main content after a transition and is not trapped', async ({ page }) => {
    await page.goto('/')
    await menuLink(page, 'Projects').click()
    await expect(page).toHaveURL('/projects.html')
    await expectSettled(page)
    await expect(page.locator('#main')).toBeFocused()
    await page.keyboard.press('Tab')
    const inside = await page.evaluate(() => document.activeElement !== document.body && document.activeElement?.closest('#main') !== null)
    expect(inside).toBe(true)
  })

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })

    test('navigation commits immediately and the curtain never appears', async ({ page }) => {
      await page.goto('/')
      await trackCurtain(page)
      await menuLink(page, 'Research').click()
      await expect(page).toHaveURL('/research.html', { timeout: 200 })
      await menuLink(page, 'Contact').click()
      await expect(page).toHaveURL('/contact.html', { timeout: 200 })
      expect(await curtainWasShown(page)).toBe(false)
      await expectSettled(page)
    })

    test('hover selection still works without motion', async ({ page }) => {
      await page.goto('/')
      await menuLink(page, 'Writings').hover()
      await expect(scene(page)).toHaveAttribute('data-scene', 'writing')
      await expect(page.locator('.dv-menu__item[data-indicated]')).toHaveText(/Writings/)
    })
  })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('homepage exposes the full menu, contact and Studiolo entry without hover', async ({ page }) => {
    await page.goto('/')
    for (const label of ['About', 'Projects', 'Research', 'Writings', 'Contact']) await expect(menuLink(page, label)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Enter the Studiolo' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Résumé (PDF)' })).toBeVisible()
    await menuLink(page, 'Projects').tap()
    await expect(page).toHaveURL('/projects.html')
  })

  test('interior menu sheet opens, navigates, closes and supports Escape', async ({ page }) => {
    await page.goto('/projects.html')
    const toggle = page.getByText('Menu', { exact: true })
    await expect(menuLink(page, 'About')).toBeHidden()
    await toggle.tap()
    await expect(menuLink(page, 'About')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menuLink(page, 'About')).toBeHidden()
    await toggle.tap()
    await menuLink(page, 'Research').tap()
    await expect(page).toHaveURL('/research.html')
    await expect(page.getByRole('heading', { level: 1, name: 'Research' })).toBeVisible()
    await expect(menuLink(page, 'About')).toBeHidden()
  })

  test('touch targets in the menu are at least 44px tall', async ({ page }) => {
    await page.goto('/')
    const heights = await page.locator('.dv-menu__link').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(44)
  })
})

test.describe('no horizontal overflow', () => {
  const PAGES = ['/', '/about.html', '/projects.html', '/projects/mathematical-menagerie.html', '/studiolo.html', '/research.html', '/interests.html', '/blog.html', '/contact.html', '/reports.html', '/posts/2026-07-26-what-was-actually-hard.html', '/does-not-exist']
  for (const width of [320, 390, 430, 768, 1024, 1440, 1920]) {
    test(`at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of PAGES) {
        await page.goto(path)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${path} at ${width}`).toBeLessThanOrEqual(0)
      }
    })
  }

  test('with the mobile sheet open', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto('/about.html')
    await page.getByText('Menu', { exact: true }).click()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test('every Index page hydrates without console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`))
  for (const path of ['/', '/about.html', '/projects.html', '/projects.html?category=compiler', '/projects/phi.html', '/research.html', '/interests.html', '/blog.html', '/reports.html', '/contact.html', '/posts/2024-07-25-phi-verification-gap.html', '/nope']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
  }
  expect(errors.filter((e) => !e.includes('404'))).toEqual([])
})

test('decorative scene is hidden from assistive technology', async ({ page }) => {
  await page.goto('/')
  await expect(scene(page)).toHaveAttribute('aria-hidden', 'true')
  const svgInTree = await page.locator('svg:not([aria-hidden="true"] svg):not([aria-hidden="true"])').count()
  expect(svgInTree).toBe(0)
})

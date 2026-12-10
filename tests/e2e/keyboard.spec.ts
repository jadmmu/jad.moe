import { expect, test, type Page } from '@playwright/test'

const primary = (page: Page) => page.getByRole('navigation', { name: 'Primary' })
const menuLink = (page: Page, label: string) => primary(page).getByRole('link', { name: label, exact: true })
const indicated = (page: Page) => page.locator('.dv-menu__item[data-indicated] .dv-menu__label')
const CHAPTERS = ['About', 'Projects', 'Research', 'Writings', 'Contact'] as const
const SCENES: Record<(typeof CHAPTERS)[number], string> = { About: 'about', Projects: 'projects', Research: 'research', Writings: 'writing', Contact: 'contact' }

async function openHome(page: Page) {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-motion', /.+/)
}

async function expectSelected(page: Page, label: (typeof CHAPTERS)[number]) {
  await expect(menuLink(page, label)).toBeFocused()
  await expect(indicated(page)).toHaveText(label)
  await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene', SCENES[label])
  await expect(page.locator('[data-readout]')).toContainText(label)
  await expect
    .poll(() => menuLink(page, label).locator('[data-slab]').evaluate((s) => new DOMMatrix(getComputedStyle(s).transform).a))
    .toBeCloseTo(1, 2)
}

const focusedHref = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement
    return a?.getAttribute('href') ?? a?.getAttribute('aria-label') ?? a?.textContent?.trim() ?? a?.tagName ?? null
  })

test.describe('homepage keyboard selection', () => {
  test('arrows select chapters immediately after load without a click', async ({ page }) => {
    await openHome(page)
    await expect(page.locator('body')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'About')
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'Projects')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'Writings')
    await page.keyboard.press('ArrowUp')
    await expectSelected(page, 'Research')
  })

  test('ArrowUp from a fresh load selects the last chapter and wraps', async ({ page }) => {
    await openHome(page)
    await page.keyboard.press('ArrowUp')
    await expectSelected(page, 'Contact')
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'About')
  })

  test('Enter activates the selected chapter through the page transition and focuses main', async ({ page, browserName }) => {
    await openHome(page)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'Research')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/research.html')
    await expect(page.getByRole('heading', { level: 1, name: 'Research' })).toBeVisible()
    await expect(page.locator('#main')).toBeFocused()
    if (browserName === 'webkit') return
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.closest('#main') !== null)).toBe(true)
  })

  test('arrows continue from the item the mouse selected', async ({ page }) => {
    await openHome(page)
    await menuLink(page, 'Projects').hover()
    await expect(indicated(page)).toHaveText('Projects')
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'Research')
  })

  test('hovering while the menu has focus moves focus with the highlight so Enter opens what is shown', async ({ page }) => {
    await openHome(page)
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'About')
    await menuLink(page, 'Contact').hover()
    await expectSelected(page, 'Contact')
    await page.mouse.move(2, 2)
    await expect(indicated(page)).toHaveText('Contact')
    await expect(menuLink(page, 'Contact')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/contact.html')
  })

  test('Enter on the page opens a chapter selected by hover', async ({ page }) => {
    await openHome(page)
    await menuLink(page, 'Writings').hover()
    await expect(indicated(page)).toHaveText('Writings')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/blog.html')
  })

  test('keyboard focus inside the menu shows a visible outline', async ({ page }) => {
    await openHome(page)
    await page.keyboard.press('ArrowDown')
    const { style, width } = await menuLink(page, 'About').evaluate((a) => ({ style: getComputedStyle(a).outlineStyle, width: parseFloat(getComputedStyle(a).outlineWidth) }))
    expect(style).not.toBe('none')
    expect(width).toBeGreaterThan(0)
  })

  test('modified arrows, Space and keys inside controls are left to the browser', async ({ page }) => {
    await openHome(page)
    await page.keyboard.press('Shift+ArrowDown')
    await page.keyboard.press('Alt+ArrowDown')
    await expect(indicated(page)).toHaveCount(0)
    await expect(page.locator('body')).toBeFocused()
    await page.getByRole('button', { name: /copy/i }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(indicated(page)).toHaveCount(0)
    await expect(page.getByRole('button', { name: /copy/i })).toBeFocused()
  })

  test('keyboard selection works after back and forward navigation', async ({ page }) => {
    await openHome(page)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/about.html')
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1, name: 'Jad Assaf' })).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'Projects')
    await page.goForward()
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
    await page.keyboard.press('Tab')
    expect(await focusedHref(page)).not.toBe('BODY')
  })
})

test.describe('tab order', () => {
  test.skip(({ browserName }) => browserName === 'webkit', 'WebKit, like Safari, skips links on Tab unless the user enables it')

  test('Tab and Shift+Tab traverse the homepage in reading order', async ({ page }) => {
    await openHome(page)
    const forward: (string | null)[] = []
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab')
      forward.push(await focusedHref(page))
    }
    expect(forward.slice(0, 10)).toEqual(['#main', '/interests.html', '/reports.html', '/assets/resume.pdf', '/rss.xml', '/about.html', '/projects.html', '/research.html', '/blog.html', '/contact.html'])
    expect(forward.at(-1)).toBe('/studiolo.html')
    const backward: (string | null)[] = []
    for (let i = 0; i < 13; i++) {
      await page.keyboard.press('Shift+Tab')
      backward.push(await focusedHref(page))
    }
    expect(backward).toEqual(forward.slice(0, -1).reverse())
  })

  test('tabbing into the menu selects the focused chapter', async ({ page }) => {
    await openHome(page)
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab')
    await expectSelected(page, 'About')
    await page.keyboard.press('ArrowDown')
    await expectSelected(page, 'Projects')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(indicated(page)).toHaveCount(0)
  })
})

test.describe('chapter pages', () => {
  test('arrow keys scroll a chapter page instead of being captured', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 })
    await page.goto('/posts/2026-07-26-what-was-actually-hard.html')
    await expect(page.locator('html')).toHaveAttribute('data-motion', /.+/)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  })

  test('the masthead menu responds to arrows once focused by Tab', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit skips links on Tab by default')
    await page.goto('/projects.html')
    await expect(page.locator('html')).toHaveAttribute('data-motion', /.+/)
    const masthead = page.locator('.ch-masthead nav').first()
    for (let i = 0; i < 12 && !(await masthead.evaluate((n) => n.contains(document.activeElement))); i++) await page.keyboard.press('Tab')
    const first = await focusedHref(page)
    await page.keyboard.press('ArrowDown')
    expect(await focusedHref(page)).not.toBe(first)
    expect(await masthead.evaluate((n) => n.contains(document.activeElement))).toBe(true)
  })
})

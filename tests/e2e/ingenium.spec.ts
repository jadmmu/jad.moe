import { expect, test, type Page } from '@playwright/test'

function track(page: Page) {
  const urls: string[] = []
  page.on('request', (r) => urls.push(new URL(r.url()).pathname))
  return urls
}

const menuLink = (page: Page, label: string) => page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label, exact: true })
const scene = (page: Page) => page.locator('[data-scene]')
const credit = (page: Page) => page.locator('[data-credit]')

const visiblePlates = (page: Page) =>
  page.locator('[data-scene] [data-spec]').evaluateAll((els) => els.filter((e) => Number(getComputedStyle(e).opacity) > 0.01).map((e) => (e as HTMLElement).dataset.spec))

test.describe('artwork loading', () => {
  test('home loads only its own artwork and the active avatar', async ({ page }) => {
    const urls = track(page)
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const art = urls.filter((u) => u.startsWith('/art/'))
    expect(art.length).toBeGreaterThan(0)
    expect(art.every((u) => u.startsWith('/art/zurbaran-'))).toBe(true)
    expect(urls).toContain('/identity/stirner-ink.webp')
    expect(urls.some((u) => u.includes('voltaire') || u.includes('studiolo'))).toBe(false)
  })

  test('previewing a chapter loads its artwork on intent', async ({ page }) => {
    const urls = track(page)
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(urls.some((u) => u.startsWith('/art/water-'))).toBe(false)
    await menuLink(page, 'Research').hover()
    await expect.poll(() => urls.some((u) => u.startsWith('/art/water-ink'))).toBe(true)
    await expect(credit(page)).toContainText('Leonardo · Studies of water')
  })

  test('each chapter credits its artwork', async ({ page }) => {
    const credits: Record<string, string> = {
      About: 'Ribera · Archimedes',
      Projects: 'Velázquez · Apollo in the Forge of Vulcan',
      Research: 'Leonardo · Studies of water',
      Writings: 'Raphael · The School of Athens',
      Contact: 'Zurbarán · Saint Francis in Meditation',
    }
    await page.goto('/')
    await expect(credit(page)).toContainText('Zurbarán · Saint Francis in Meditation')
    for (const [label, text] of Object.entries(credits)) {
      await menuLink(page, label).hover()
      await expect(credit(page)).toContainText(text)
    }
  })

  test('science figures are labelled as schematic', async ({ page }) => {
    await page.goto('/')
    await menuLink(page, 'Projects').hover()
    await expect(page.locator('[data-figure="airfoil"]')).toContainText('not computed')
    await page.goto('/research.html')
    await expect(page.locator('[data-figure="vortex"]')).toContainText('not simulated')
  })

  test('artwork never enters the accessibility tree', async ({ page }) => {
    for (const path of ['/', '/about.html', '/projects.html', '/contact.html']) {
      await page.goto(path)
      await expect(page.getByRole('img')).toHaveCount(0)
    }
    await page.goto('/')
    await expect(scene(page)).toHaveAttribute('aria-hidden', 'true')
  })
})

test.describe('scene switching', () => {
  test('rapid switching settles on the last chapter with no stale plate', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    for (let round = 0; round < 3; round++) {
      for (const label of ['About', 'Projects', 'Research', 'Writings', 'Contact', 'Research']) await menuLink(page, label).hover()
    }
    await expect(scene(page)).toHaveAttribute('data-scene', 'research')
    await expect.poll(() => visiblePlates(page)).toEqual(['home-water'])
    await expect(credit(page)).toContainText('Studies of water')
  })

  test('focus drives the scene and leaving restores home', async ({ page }) => {
    await page.goto('/')
    await menuLink(page, 'Writings').focus()
    await expect(scene(page)).toHaveAttribute('data-scene', 'writing')
    await page.locator('body').click({ position: { x: 5, y: 5 } })
    await expect(scene(page)).toHaveAttribute('data-scene', 'home')
    await expect.poll(() => visiblePlates(page)).toEqual(['home-zurbaran'])
  })
})

test.describe('avatar', () => {
  test('Stirner is the configured insignia on home, masthead and article', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.ch-home__mark [data-avatar]')).toHaveAttribute('data-avatar', 'stirner')
    await page.goto('/posts/2026-07-27-ssa-construction.html')
    await expect(page.locator('.ch-article__byline [data-avatar]')).toHaveAttribute('data-avatar', 'stirner')
    await expect(page.locator('.dv-wordmark [data-avatar]')).toHaveAttribute('data-avatar', 'stirner')
  })

  test('Voltaire can be compared with ?avatar=voltaire and is otherwise never requested', async ({ page }) => {
    const urls = track(page)
    await page.goto('/about.html')
    await page.waitForLoadState('networkidle')
    expect(urls.some((u) => u.includes('voltaire'))).toBe(false)
    await page.goto('/about.html?avatar=voltaire')
    await expect(page.locator('.dv-wordmark [data-avatar]')).toHaveAttribute('data-avatar', 'voltaire')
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
  const philosophia = page.locator('.ch-domains__entry').filter({ hasText: 'Philosophia' })
  await expect(philosophia).toContainText('no projects or essays yet')
  await expect(philosophia).toContainText('Political philosophy')
  await expect(page.locator('.ch-domains__entry').filter({ hasText: 'Mechanica' })).toContainText('Dynamic soaring')
})

test.describe('projects', () => {
  test('the index links each entry to a stable detail page', async ({ page }) => {
    await page.goto('/projects.html')
    const rows = page.locator('.ch-ledger__row')
    await expect(rows).toHaveCount(7)
    await rows.filter({ hasText: 'phi' }).getByRole('link', { name: 'phi', exact: true }).click()
    await expect(page).toHaveURL('/projects/phi.html')
    await expect(page.getByRole('heading', { level: 1, name: 'phi' })).toBeVisible()
    await expect(page.locator('.ch-project__facts')).toContainText('Complete')
    await page.goBack()
    await expect(page).toHaveURL('/projects.html')
  })

  test('detail pages load directly and refresh in place', async ({ page }) => {
    const response = await page.goto('/projects/aquadesic.html')
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: 'AQUADESIC' })).toBeVisible()
    await expect(page.locator('.ch-project__facts')).not.toContainText('Status')
    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: 'AQUADESIC' })).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://jad.moe/projects/aquadesic.html')
  })

  test('an unknown project id is a 404', async ({ page }) => {
    const response = await page.goto('/projects/not-a-project.html')
    expect(response?.status()).toBe(404)
  })
})

test('research distinguishes completed from in-progress and unstated work', async ({ page }) => {
  await page.goto('/research.html')
  const stages = await page.locator('.ch-inquiry__entry').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.stage))
  expect(stages).toEqual(['complete', 'in-progress', 'unstated'])
  await expect(page.locator('[data-stage="unstated"]')).toContainText('Working software')
  await expect(page.locator('main')).not.toContainText(/manifests only|status not stated|no artifacts claimed/i)
})

test.describe('correspondence', () => {
  test('copy reports success accessibly', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/contact.html')
    await page.locator('.ch-correspondence__email').getByRole('button', { name: /Copy email address/ }).click()
    await expect(page.locator('.ch-correspondence__email [role="status"]')).toHaveText('Email address copied to clipboard')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/@/)
  })

  test('copy falls back to selecting the address when the clipboard is unavailable', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
    await page.goto('/contact.html')
    await page.locator('.ch-correspondence__email').getByRole('button', { name: /Copy email address/ }).click()
    await expect(page.locator('.ch-correspondence__email [role="status"]')).toContainText('The address is selected')
    expect(await page.evaluate(() => getSelection()?.toString())).toMatch(/@/)
  })
})

test.describe('touch', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('chapter metadata is visible without hover', async ({ page }) => {
    await page.goto('/')
    const metas = page.locator('.dv-menu--stage .dv-menu__meta')
    await expect(metas).toHaveCount(5)
    for (const m of await metas.all()) await expect(m).toBeVisible()
  })

  test('pressing a chapter previews its artwork before navigating', async ({ page }) => {
    await page.goto('/')
    const link = menuLink(page, 'Writings')
    const box = (await link.boundingBox())!
    await page.dispatchEvent('.dv-menu--stage .dv-menu__link[href="/blog.html"]', 'pointerdown', { pointerType: 'touch', isPrimary: true, clientX: box.x + 4, clientY: box.y + 4 })
    await expect(scene(page)).toHaveAttribute('data-scene', 'writing')
    await link.tap()
    await expect(page).toHaveURL('/blog.html')
  })
})

test.describe('academic identity', () => {
  test('home and About describe current undergraduate study, not a degree', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.dv-menu--stage .dv-menu__meta').first()).toHaveText('Philosophy & Mech. Eng.')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Undergraduate student at Youngstown State University/)
    await page.goto('/about.html')
    await expect(page.locator('main')).toContainText('working toward a dual major in Philosophy and Mechanical Engineering')
    await expect(page.locator('main')).not.toContainText(/B\.S\.|bachelor|degree/i)
  })

  test('reports lists the phi report that research links to', async ({ page }) => {
    await page.goto('/reports.html')
    const entry = page.locator('[data-report="phi"]')
    await expect(entry.getByRole('link', { name: /A Verified Compiler from a Small LISP/ })).toHaveAttribute('href', '/assets/phi.pdf')
    await page.goto('/research.html')
    await expect(page.locator('.ch-appendices')).toContainText('One report')
  })
})

test.describe('Writings artwork candidates', () => {
  const candidates: readonly [string, string][] = [
    ['rembrandt', 'Rembrandt · Philosopher in Meditation · 1632'],
    ['jerome', 'Caravaggio · Saint Jerome Writing · c. 1605–06'],
  ]
  for (const [id, credit] of candidates) {
    test(`?writings=${id} previews the candidate on home and in the chapter`, async ({ page }) => {
      await page.goto(`/?writings=${id}`)
      await menuLink(page, 'Writings').hover()
      await expect(page.locator('[data-credit]')).toContainText(credit)
      await page.goto(`/blog.html?writings=${id}`)
      await expect(page.locator('.ch-plate-wrap__credit')).toHaveText(credit)
    })
  }

  test('without the parameter the current artwork is unchanged', async ({ page }) => {
    await page.goto('/blog.html')
    await expect(page.locator('.ch-plate-wrap__credit')).toContainText('Raphael')
  })
})

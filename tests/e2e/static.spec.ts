import { expect, test } from '@playwright/test'

const PAGES = [
  '/',
  '/about.html',
  '/projects.html',
  '/research.html',
  '/interests.html',
  '/reports.html',
  '/blog.html',
  '/contact.html',
  '/posts/2026-07-29-mathematical-menagerie.html',
  '/posts/2026-07-27-ssa-construction.html',
  '/posts/2026-07-26-what-was-actually-hard.html',
  '/posts/2024-07-25-phi-verification-gap.html',
  '/studiolo.html',
  '/studiolo/philosophia.html',
  '/studiolo/mechanica.html',
  '/studiolo/scientia.html',
  '/pilgrimage.html',
  '/pilgrimage/inferno.html',
  '/pilgrimage/purgatorio.html',
  '/pilgrimage/paradiso.html',
]

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const path of PAGES) {
    test(`${path} serves meaningful HTML`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).not.toBeEmpty()
      expect((await page.locator('#main').innerText()).length).toBeGreaterThan(40)
    })
  }

  test('articles render math and highlighted code server-side', async ({ page }) => {
    await page.goto('/posts/2026-07-27-ssa-construction.html')
    await expect(page.locator('.prose .katex .katex-html').first()).toBeVisible()
    await expect(page.locator('.prose .katex-display').first()).toBeVisible()
    await expect(page.locator('.prose pre.shiki').first()).toBeVisible()
    expect(await page.locator('.prose').innerText()).not.toMatch(/\$\$/)
    await expect(page.getByRole('navigation', { name: 'Contents' })).toBeVisible()
  })

  test('primary navigation is plain links', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Research' }).click()
    await expect(page).toHaveURL('/research.html')
    await expect(page.getByRole('heading', { level: 1, name: 'Research' })).toBeVisible()
  })
})

test('every asset referenced by prerendered pages resolves', async ({ page, request }) => {
  const urls = new Set<string>()
  for (const path of [...PAGES, '/404.html']) {
    await page.goto(path)
    const refs = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('link[href], script[src], img[src], a[href]')]
        .map((el) => el.getAttribute('href') ?? el.getAttribute('src') ?? '')
        .filter((u) => u.startsWith('/') && !u.startsWith('//')),
    )
    refs.forEach((r) => urls.add(r.split('#')[0]!.split('?')[0]!))
  }
  for (const url of urls) {
    const response = await request.get(url)
    expect(response.status(), url).toBe(200)
  }
})

test.describe('downloads', () => {
  for (const file of ['/assets/resume.pdf', '/assets/phi.pdf', '/assets/aquadesic_thesis.pdf']) {
    test(`${file} is served as a PDF`, async ({ request }) => {
      const response = await request.get(file)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toContain('application/pdf')
      expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-')
    })
  }

  for (const file of ['/assets/images/jadpfp.jpg', '/assets/images/oldjadpfp.jpg', '/assets/images/banner.jpg', '/assets/images/tabicon.png', '/banners/abanner.jpg']) {
    test(`${file} is preserved`, async ({ request }) => {
      expect((await request.get(file)).status()).toBe(200)
    })
  }

  test('head points at the Stirner icons and the current homepage embed', async ({ page, request }) => {
    await page.goto('/')
    const icons = await page.locator('link[rel="icon"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(icons).toEqual(['/favicon.ico', '/identity/favicon-32.png', '/identity/favicon-192.png'])
    const og = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect(og).toBe('https://jad.moe/banners/chiaroscuro.jpg')
    for (const href of [...icons, new URL(og!).pathname]) {
      const response = await request.get(href!)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toMatch(/^image\//)
    }
  })

  test('the page scrolls without a visible scrollbar', async ({ page }) => {
    await page.goto('/blog.html')
    const metrics = await page.evaluate(() => ({
      overflow: document.documentElement.scrollHeight > innerHeight,
      gap: innerWidth - document.documentElement.clientWidth,
      style: getComputedStyle(document.documentElement).scrollbarWidth,
    }))
    expect(metrics).toEqual({ overflow: true, gap: 0, style: 'none' })
    await page.mouse.wheel(0, 600)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  })

  test('CNAME is published at the root', async ({ request }) => {
    expect((await (await request.get('/CNAME')).text()).trim()).toBe('jad.moe')
  })
})

test('RSS feed is well-formed RSS 2.0 and styled by rss.xsl', async ({ page, request }) => {
  const xml = await (await request.get('/rss.xml')).text()
  await page.goto('/')
  const result = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, 'application/xml')
    const items = [...doc.querySelectorAll('channel > item')]
    return {
      parseError: doc.querySelector('parsererror')?.textContent ?? null,
      version: doc.documentElement.getAttribute('version'),
      channel: ['title', 'link', 'description'].map((t) => doc.querySelector(`channel > ${t}`)?.textContent ?? ''),
      items: items.map((i) => ({
        link: i.querySelector('link')?.textContent ?? '',
        guid: i.querySelector('guid')?.textContent ?? '',
        pubDateValid: !Number.isNaN(Date.parse(i.querySelector('pubDate')?.textContent ?? '')),
        rfc822: /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(i.querySelector('pubDate')?.textContent ?? ''),
      })),
    }
  }, xml)
  expect(result.parseError).toBeNull()
  expect(result.version).toBe('2.0')
  expect(result.channel.every(Boolean)).toBe(true)
  expect(result.items).toHaveLength(4)
  for (const item of result.items) {
    expect(item.link).toMatch(/^https:\/\/jad\.moe\/posts\/.+\.html$/)
    expect(item.guid).toBe(item.link)
    expect(item.pubDateValid && item.rfc822).toBe(true)
  }
  expect(xml).toContain('<?xml-stylesheet type="text/xsl" href="rss.xsl"?>')
  expect((await request.get('/rss.xsl')).status()).toBe(200)
})

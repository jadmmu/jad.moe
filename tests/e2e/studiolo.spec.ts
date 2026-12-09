import { expect, test } from '@playwright/test'

const curtainOpacities = (samples: string[]) => samples.map(Number)

test.describe('Studiolo threshold', () => {
  test('entering and leaving extinguish the light in place and settle cleanly', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => {
      const curtain = document.querySelector('.dv-curtain')!
      const w = window as unknown as { __samples: string[]; __x: string[] }
      w.__samples = []
      w.__x = []
      const tick = () => {
        const cs = getComputedStyle(curtain)
        w.__samples.push(cs.visibility === 'visible' ? cs.opacity : '0')
        w.__x.push(String(new DOMMatrix(getComputedStyle(curtain).transform).m41))
        requestAnimationFrame(tick)
      }
      tick()
    })
    await page.getByRole('link', { name: 'Enter the Studiolo' }).click()
    await expect(page).toHaveURL('/studiolo.html')
    await expect(page.getByRole('heading', { level: 1, name: 'The Studiolo' })).toBeVisible()
    await expect(page.locator('.dv-curtain')).toBeHidden()
    const samples = curtainOpacities(await page.evaluate(() => (window as unknown as { __samples: string[] }).__samples))
    expect(Math.max(...samples)).toBeGreaterThan(0.95)
    const xs = await page.evaluate(() => (window as unknown as { __x: string[] }).__x)
    expect(new Set(xs.filter((_, i) => samples[i]! > 0.05))).toEqual(new Set(['0']))
    await page.getByRole('link', { name: '← Return to the Index' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Jad Assaf' })).toBeVisible()
    await expect(page.locator('.dv-curtain')).toBeHidden()
  })

  test('the Studiolo is optional: every chapter stays reachable from it', async ({ page }) => {
    await page.goto('/studiolo/mechanica.html')
    await expect(page.getByRole('link', { name: '← Return to the Index' })).toHaveAttribute('href', '/')
    await expect(page.getByText('Placeholder.')).toBeVisible()
  })

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })
    test('entering commits immediately', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('link', { name: 'Enter the Studiolo' }).click()
      await expect(page).toHaveURL('/studiolo.html', { timeout: 300 })
    })
  })
})

import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ARTWORKS, artworkSrc, type ArtworkVariant } from '../../src/content/artworks.ts'
import { AVATARS, identity } from '../../src/content/identity.ts'
import { DOMAINS } from '../../src/content/domains.ts'
import { projects } from '../../src/content/projects.ts'
import { POST_DOMAINS, posts } from '../../src/content/posts.ts'
import { homeQuotation } from '../../src/content/quotations.ts'
import { COMPOSITIONS, captionFor } from '../../src/index/composition/compositions.ts'
import { PLATES } from '../../src/index/composition/plates.ts'
import { naca4 } from '../../src/index/composition/geometry.ts'
import { LEGACY_ALIASES, pathFor, resolvePath } from '../../src/app/routes.ts'
import { CHAPTER_PLATES, HOME_SCENE, WRITING_CANDIDATES, creditOf } from '../../src/index/scene/specs.ts'
import { currentResearch } from '../../src/content/research.ts'

const pub = (url: string) => path.resolve(import.meta.dirname, '../../public', `.${url}`)

describe('artwork manifest', () => {
  const variants = (kind: 'painting' | 'drawing'): ArtworkVariant[] => (kind === 'painting' ? ['color'] : ['ink', 'paper'])

  it.each(Object.values(ARTWORKS))('$id has every declared file', (art) => {
    for (const variant of variants(art.kind)) for (const w of art.widths) expect(existsSync(pub(artworkSrc(art, variant, w))), `${art.id} ${variant} ${w}`).toBe(true)
  })

  it('documents source and rights for every work', () => {
    for (const art of Object.values(ARTWORKS)) {
      expect(art.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
      expect(art.rights).toMatch(/Public domain/)
      expect(art.date).not.toBe('')
    }
  })

  it('every plate and composition points at real assets', () => {
    for (const plate of Object.values(PLATES)) expect(ARTWORKS[plate.art]).toBeDefined()
    for (const config of Object.values(COMPOSITIONS)) {
      expect(PLATES[config.plate]).toBeDefined()
      expect(captionFor(config)).toMatch(/ · .+ · /)
    }
  })

  it('gives each primary destination its own artwork', () => {
    const keys = ['home', 'about', 'projects', 'research', 'writing', 'contact'] as const
    const arts = keys.map((k) => PLATES[COMPOSITIONS[k].plate].art)
    expect(new Set(arts).size).toBe(keys.length)
  })
})

describe('scene specs', () => {
  const candidates = Object.values(WRITING_CANDIDATES).flatMap((c) => [c.home, c.plate])
  const all = [...new Set([...Object.values(HOME_SCENE), ...Object.values(CHAPTER_PLATES), ...candidates])]

  it('points every spec at a real artwork with a credit', () => {
    for (const spec of all) {
      expect(ARTWORKS[spec.art], spec.id).toBeDefined()
      expect(creditOf(spec)).toMatch(/ · .+ · /)
    }
  })

  it('authors desktop and mobile parameters separately', () => {
    for (const spec of all) {
      expect(spec.focus, spec.id).toMatch(/^\d+% \d+%$/)
      expect(spec.focusMobile, spec.id).toMatch(/^\d+% \d+%$/)
      expect(spec.mask, spec.id).not.toBe('')
      expect(spec.maskMobile, spec.id).not.toBe('')
    }
  })

  it('uses unique spec ids', () => {
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length)
  })

  it('reveals drawings by drawing and paintings by light', () => {
    for (const spec of all) expect(spec.reveal, spec.id).toBe(spec.variant === 'ink' ? 'draw' : 'light')
  })
})

describe('research status', () => {
  it('never marks work without a report as complete', () => {
    for (const r of currentResearch) if (r.stage === 'complete') expect(r.documentUrl, r.id).toBeTruthy()
  })
})

describe('identity', () => {
  it('has a configured, existing avatar and an alternate', () => {
    expect(identity.avatar).toBe('stirner')
    for (const avatar of Object.values(AVATARS)) {
      expect(existsSync(pub(avatar.ink))).toBe(true)
      expect(existsSync(pub(avatar.original))).toBe(true)
    }
  })

  it('keeps the factual degree separate from the disciplines line', () => {
    expect(identity.disciplines).toEqual(['Philosophy', 'Engineering', 'Natural Science'])
  })

  it('attributes the homepage quotation', () => {
    expect(homeQuotation.author).toBe('Leonardo da Vinci')
    expect(homeQuotation.locus).toBe('fol. 8v')
  })
})

describe('domains', () => {
  it('tags every project with at least one known domain', () => {
    for (const p of projects) {
      expect(p.domains.length, p.id).toBeGreaterThan(0)
      for (const d of p.domains) expect(DOMAINS).toContain(d)
    }
  })

  it('tags every post and nothing else', () => {
    expect(Object.keys(POST_DOMAINS).sort()).toEqual(posts.map((p) => p.slug).sort())
  })

  it('does not attribute any existing work to Philosophia', () => {
    expect(projects.some((p) => p.domains.includes('philosophia'))).toBe(false)
    expect(Object.values(POST_DOMAINS).some((d) => d.includes('philosophia'))).toBe(false)
  })

  it('keeps every legacy realm URL resolvable', () => {
    for (const { path: legacy, dest } of LEGACY_ALIASES) {
      expect(resolvePath(legacy, new Set())).toEqual(dest)
      expect(pathFor(dest)).toMatch(/^\/studiolo/)
    }
  })
})

describe('NACA 4-digit geometry', () => {
  const coords = (d: string) => [...d.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])] as const)

  it('produces a 12% thick, 2% cambered section at zero incidence', () => {
    const wing = naca4('2412', 1000, 0)
    const pts = coords(wing.surface)
    const xs = pts.map(([x]) => x)
    expect(Math.min(...xs)).toBeCloseTo(0, 0)
    expect(Math.max(...xs)).toBeCloseTo(1000, -1)
    const byX = new Map<number, number[]>()
    for (const [x, y] of pts) byX.set(Math.round(x / 10), [...(byX.get(Math.round(x / 10)) ?? []), y])
    const thickness = Math.max(...[...byX.values()].map((ys) => Math.max(...ys) - Math.min(...ys)))
    expect(thickness).toBeGreaterThan(110)
    expect(thickness).toBeLessThan(130)
    const camber = Math.max(...coords(wing.camber).map(([, y]) => -y))
    expect(camber).toBeCloseTo(20, 0)
  })

  it('rotates the trailing edge down for positive angle of attack', () => {
    const [tx, ty] = coords(naca4('0012', 1000, 6).chord)[1]!
    expect(ty).toBeGreaterThan(0)
    expect(tx).toBeLessThan(1000)
  })
})

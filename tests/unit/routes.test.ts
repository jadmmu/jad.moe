import { describe, expect, it } from 'vitest'
import { modeOf, outputFileFor, pathFor, resolvePath, staticDestinations, themeOf, type Destination } from '../../src/app/routes.ts'

const posts = new Set(['2026-07-27-ssa-construction'])
const all = staticDestinations([...posts])

describe('routes', () => {
  it('round-trips every static destination', () => {
    for (const dest of all) expect(resolvePath(pathFor(dest), posts)).toEqual(dest)
  })

  it('keeps legacy URLs', () => {
    expect(all.map(pathFor)).toEqual(
      expect.arrayContaining([
        '/',
        '/about.html',
        '/projects.html',
        '/research.html',
        '/interests.html',
        '/reports.html',
        '/blog.html',
        '/posts/2026-07-27-ssa-construction.html',
      ]),
    )
  })

  it.each([
    ['/index.html', { kind: 'section', section: 'home' }],
    ['/about', { kind: 'section', section: 'about' }],
    ['/about/', { kind: 'section', section: 'about' }],
    ['//blog.html', { kind: 'section', section: 'writing' }],
    ['/posts/2026-07-27-ssa-construction', { kind: 'post', slug: '2026-07-27-ssa-construction' }],
    ['/studiolo', { kind: 'pilgrimage', domain: null }],
    ['/studiolo/scientia', { kind: 'pilgrimage', domain: 'scientia' }],
    ['/pilgrimage', { kind: 'pilgrimage', domain: null }],
    ['/pilgrimage.html', { kind: 'pilgrimage', domain: null }],
    ['/pilgrimage/inferno.html', { kind: 'pilgrimage', domain: 'philosophia' }],
    ['/pilgrimage/purgatorio', { kind: 'pilgrimage', domain: 'mechanica' }],
    ['/pilgrimage/paradiso.html', { kind: 'pilgrimage', domain: 'scientia' }],
  ] satisfies [string, Destination][])('resolves alias %s', (path, expected) => {
    expect(resolvePath(path, posts)).toEqual(expected)
  })

  it.each(['/nope', '/posts/missing.html', '/pilgrimage/limbo.html', '/pilgrimage/toString', '/pilgrimage/__proto__', '/studiolo/inferno.html', '/pilgrimage/scientia.html', '/about/extra/deep', '/404.html'])('%s is not found', (path) => {
    expect(resolvePath(path, posts)).toEqual({ kind: 'not-found', pathname: path })
  })

  it('maps destinations to output files', () => {
    expect(outputFileFor({ kind: 'section', section: 'home' })).toBe('index.html')
    expect(outputFileFor({ kind: 'post', slug: 'x' })).toBe('posts/x.html')
    expect(outputFileFor({ kind: 'pilgrimage', domain: 'mechanica' })).toBe('studiolo/mechanica.html')
    expect(outputFileFor({ kind: 'pilgrimage', domain: null })).toBe('studiolo.html')
    expect(outputFileFor({ kind: 'not-found', pathname: '/x' })).toBe('404.html')
  })

  it('derives mode and theme from the destination only', () => {
    expect(modeOf({ kind: 'section', section: 'about' })).toBe('index')
    expect(modeOf({ kind: 'pilgrimage', domain: null })).toBe('pilgrimage')
    expect(themeOf({ kind: 'pilgrimage', domain: null })).toBe('index')
    expect(themeOf({ kind: 'pilgrimage', domain: 'mechanica' })).toBe('mechanica')
  })
})

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { projects } from '../src/content/projects.ts'
import { ARTWORKS, artworkSrc } from '../src/content/artworks.ts'

const dist = path.resolve(process.argv[2] ?? 'dist')
const failures: string[] = []
const check = (ok: boolean, message: string) => void (ok || failures.push(message))

const REQUIRED = [
  'index.html',
  'about.html',
  'projects.html',
  'research.html',
  'interests.html',
  'reports.html',
  'blog.html',
  'contact.html',
  '404.html',
  'studiolo.html',
  'studiolo/philosophia.html',
  'studiolo/mechanica.html',
  'studiolo/scientia.html',
  'pilgrimage.html',
  'pilgrimage/inferno.html',
  'pilgrimage/purgatorio.html',
  'pilgrimage/paradiso.html',
  'art/zurbaran-1200.webp',
  'sitemap.xml',
  'robots.txt',
  'identity/stirner-ink.webp',
  'identity/voltaire-ink.webp',
  'identity/apple-touch-icon.png',
  'identity/favicon-32.png',
  'identity/favicon-192.png',
  'favicon.ico',
  'banners/chiaroscuro.jpg',
  'rss.xml',
  'rss.xsl',
  'CNAME',
  'assets/resume.pdf',
  'assets/phi.pdf',
  'assets/aquadesic_thesis.pdf',
  'assets/images/jadpfp.jpg',
  'assets/images/oldjadpfp.jpg',
  'assets/images/banner.jpg',
  'assets/images/tabicon.png',
  'banners/abanner.jpg',
]

const postSlugs = readdirSync('posts')
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.slice(0, -3))

for (const file of [...REQUIRED, ...postSlugs.map((s) => `posts/${s}.html`), ...projects.map((p) => `projects/${p.id}.html`)]) {
  check(existsSync(path.join(dist, file)), `missing ${file}`)
}

check(readFileSync(path.join(dist, 'CNAME'), 'utf8').trim() === 'jad.moe', 'CNAME is not jad.moe')
check(!existsSync(path.join(dist, '.vite')), 'build manifest leaked into output')

const shipped = new Set(Object.values(ARTWORKS).flatMap((art) => (['color', 'ink', 'paper'] as const).flatMap((v) => art.widths.map((w) => artworkSrc(art, v, w)))))
for (const file of readdirSync(path.join(dist, 'art'))) check(shipped.has(`/art/${file}`), `unreferenced artwork art/${file}`)

const sitemap = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8')
for (const p of projects) check(sitemap.includes(`https://jad.moe/projects/${p.id}.html`), `sitemap.xml misses ${p.id}`)
check(!sitemap.includes('404.html') && !sitemap.includes('/pilgrimage'), 'sitemap.xml lists a non-canonical URL')
check(readFileSync(path.join(dist, 'robots.txt'), 'utf8').includes('Sitemap: https://jad.moe/sitemap.xml'), 'robots.txt has no sitemap')

const rss = readFileSync(path.join(dist, 'rss.xml'), 'utf8')
check(rss.startsWith('<?xml'), 'rss.xml has no XML declaration')
for (const slug of postSlugs) check(rss.includes(`https://jad.moe/posts/${slug}.html`), `rss.xml misses ${slug}`)

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return name === '_app' || name === 'assets' ? [] : htmlFiles(full)
    return name.endsWith('.html') ? [full] : []
  })
}

for (const file of htmlFiles(dist)) {
  const rel = path.relative(dist, file)
  const html = readFileSync(file, 'utf8')
  check(/<div id="root">(?:<link[^>]*>)*<div data-mode=/.test(html), `${rel} was not prerendered`)
  check(!/<div hidden id="S:|<template id="B:/.test(html), `${rel} contains deferred Suspense content`)
  check(/<title>[^<]+<\/title>/.test(html), `${rel} has no title`)
  for (const [, ref] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (ref!.startsWith('//') || ref === '/') continue
    const target = path.join(dist, ref!)
    check(existsSync(target) || existsSync(`${target}.html`), `${rel} references missing ${ref}`)
  }
  if (!rel.startsWith('pilgrimage') && !rel.startsWith('studiolo')) check(!/RealmStage|PilgrimageRoot/.test(html), `${rel} preloads immersive chunks`)
}

if (failures.length > 0) {
  console.error(failures.map((f) => `FAIL ${f}`).join('\n'))
  process.exit(1)
}
console.log(`dist verified: ${htmlFiles(dist).length} HTML files, ${REQUIRED.length + postSlugs.length} required files`)

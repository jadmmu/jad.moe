import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

interface ManifestChunk {
  file: string
  css?: string[]
  imports?: string[]
}

type Manifest = Record<string, ManifestChunk>

interface PrerenderTarget {
  url: string
  file: string
  canonical: string | null
  modules: readonly string[]
  title: string
  description: string
  theme: string
}

interface ServerEntry {
  targets: () => PrerenderTarget[]
  render: (url: string) => Promise<string>
}

const root = process.cwd()
const dist = path.join(root, 'dist')
const ssrDist = path.join(root, 'dist-ssr')

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function collectAssets(manifest: Manifest, keys: readonly string[]) {
  const css = new Set<string>()
  const js = new Set<string>()
  const visit = (key: string) => {
    const chunk = manifest[key]
    if (!chunk) throw new Error(`Manifest has no entry for ${key}`)
    if (js.has(chunk.file)) return
    js.add(chunk.file)
    chunk.css?.forEach((f) => css.add(f))
    chunk.imports?.filter((k) => k !== 'index.html').forEach(visit)
  }
  keys.forEach(visit)
  return { css: [...css], js: [...js] }
}

const CRITICAL_FONTS = [/^cormorant-garamond-latin-wght-normal-.+\.woff2$/]
const SOCIAL_IMAGE = 'https://jad.moe/banners/chiaroscuro.jpg'

function head(target: PrerenderTarget, manifest: Manifest, fonts: readonly string[]): string {
  const { css, js } = collectAssets(manifest, target.modules)
  return [
    `<title>${escapeText(target.title)}</title>`,
    `<meta name="description" content="${escapeAttr(target.description)}" />`,
    target.canonical && `<link rel="canonical" href="${target.canonical}" />`,
    `<meta property="og:title" content="${escapeAttr(target.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(target.description)}" />`,
    target.canonical && `<meta property="og:url" content="${target.canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="jad.moe" />`,
    `<meta property="og:image" content="${SOCIAL_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="The jad.moe homepage: Jad Assaf, five chapters, beside Zurbarán’s Saint Francis in Meditation" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="/${f}" crossorigin />`),
    ...css.map((f) => `<link rel="stylesheet" href="/${f}" />`),
    ...js.map((f) => `<link rel="modulepreload" href="/${f}" />`),
  ]
    .filter(Boolean)
    .join('\n    ')
}

const started = performance.now()
const template = await readFile(path.join(dist, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(path.join(dist, '.vite', 'manifest.json'), 'utf8')) as Manifest
const fonts = (await readdir(path.join(dist, '_app'))).filter((f) => CRITICAL_FONTS.some((re) => re.test(f))).map((f) => `_app/${f}`)
if (fonts.length !== CRITICAL_FONTS.length) throw new Error('Critical font missing from build output')
const server = (await import(pathToFileURL(path.join(ssrDist, 'entry-server.js')).href)) as ServerEntry

for (const target of server.targets()) {
  const body = await server.render(target.url)
  const html = template
    .replace('<html lang="en">', `<html lang="en" data-theme="${target.theme}">`)
    .replace('<!--app-head-->', head(target, manifest, fonts))
    .replace('<!--app-html-->', body)
  const out = path.join(dist, target.file)
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, html)
  console.log(`prerendered ${target.url.padEnd(48)} -> ${target.file}`)
}

const canonicalUrls = [...new Set(server.targets().flatMap((t) => (t.canonical && t.file !== '404.html' ? [t.canonical] : [])))]
const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...canonicalUrls.map((u) => `  <url><loc>${u}</loc></url>`), '</urlset>', '']
await writeFile(path.join(dist, 'sitemap.xml'), sitemap.join('\n'))
await writeFile(path.join(dist, 'robots.txt'), ['User-agent: *', 'Allow: /', '', 'Sitemap: https://jad.moe/sitemap.xml', ''].join('\n'))
console.log(`sitemap.xml: ${canonicalUrls.length} URLs`)

await rm(path.join(dist, '.vite'), { recursive: true, force: true })
await rm(ssrDist, { recursive: true, force: true })
console.log(`prerender finished in ${Math.round(performance.now() - started)} ms`)

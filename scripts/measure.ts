import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

const dist = path.resolve(process.argv[2] ?? 'dist')

interface Size {
  raw: number
  gzip: number
}

const sizeOf = (rel: string): Size => {
  const buf = readFileSync(path.join(dist, rel))
  const compressible = /\.(html|js|css|xml|svg)$/.test(rel)
  return { raw: buf.length, gzip: compressible ? gzipSync(buf, { level: 9 }).length : buf.length }
}

const add = (a: Size, b: Size): Size => ({ raw: a.raw + b.raw, gzip: a.gzip + b.gzip })
const zero: Size = { raw: 0, gzip: 0 }
const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`
const fmt = (s: Size) => `${kb(s.raw)} raw / ${kb(s.gzip)} gzip`

function pageResources(page: string) {
  const html = readFileSync(path.join(dist, page), 'utf8')
  const refs = [...html.matchAll(/<(?:script|link|img)\b[^>]*?(?:src|href)="\/([^"]+)"[^>]*>/g)]
    .filter(([tag]) => !/rel="(?:canonical|alternate)"/.test(tag!))
    .map(([, ref]) => ref!)
  const unique = [...new Set(refs)]
  const pick = (re: RegExp) => unique.filter((r) => re.test(r)).reduce((s, r) => add(s, sizeOf(r)), zero)
  return {
    html: sizeOf(page),
    js: pick(/\.js$/),
    css: pick(/\.css$/),
    other: pick(/\.(png|jpe?g|svg|woff2?)$/),
  }
}

function chunk(prefix: string): Size {
  const file = readdirSync(path.join(dist, '_app')).find((f) => f.startsWith(prefix) && f.endsWith('.js'))
  return file ? sizeOf(`_app/${file}`) : zero
}

for (const page of ['index.html', 'posts/2026-07-27-ssa-construction.html', 'pilgrimage/inferno.html']) {
  const r = pageResources(page)
  const total = [r.html, r.js, r.css, r.other].reduce(add, zero)
  console.log(`\n${page}`)
  console.log(`  html   ${fmt(r.html)}`)
  console.log(`  js     ${fmt(r.js)}`)
  console.log(`  css    ${fmt(r.css)}`)
  console.log(`  images ${fmt(r.other)}`)
  console.log(`  total  ${fmt(total)} (excluding lazily requested chunks and fonts)`)
}

console.log('\nlazy chunks')
for (const name of ['PilgrimageRoot-', 'RealmStage-', 'PostBody-']) console.log(`  ${name.padEnd(16)} ${fmt(chunk(name))}`)

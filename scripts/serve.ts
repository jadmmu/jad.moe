import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.xsl': 'application/xslt+xml; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
}

const root = path.resolve(process.argv[2] ?? 'dist')
const port = Number(process.argv[3] ?? 4173)

async function isFile(p: string): Promise<boolean> {
  try {
    return (await stat(p)).isFile()
  } catch {
    return false
  }
}

async function resolve(urlPath: string): Promise<string | null> {
  const decoded = decodeURIComponent(urlPath)
  const base = path.resolve(root, '.' + decoded)
  if (!base.startsWith(root)) return null
  const candidates = decoded.endsWith('/') ? [path.join(base, 'index.html')] : [base, `${base}.html`, path.join(base, 'index.html')]
  for (const c of candidates) if (await isFile(c)) return c
  return null
}

const cache = new Map<string, { mtime: number; body: Buffer }>()

async function load(file: string, gzip: boolean): Promise<Buffer> {
  const key = `${gzip ? 'gz:' : ''}${file}`
  const { mtimeMs } = await stat(file)
  const hit = cache.get(key)
  if (hit && hit.mtime === mtimeMs) return hit.body
  const raw = await readFile(file)
  const body = gzip ? gzipSync(raw) : raw
  cache.set(key, { mtime: mtimeMs, body })
  return body
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  const file = await resolve(pathname)
  const status = file ? 200 : 404
  const target = file ?? path.join(root, '404.html')
  const type = TYPES[path.extname(target)] ?? 'application/octet-stream'
  const gzip = /gzip/.test(req.headers['accept-encoding'] ?? '') && /text|javascript|xml|json|svg/.test(type)
  const body = await load(target, gzip)
  res.writeHead(status, { 'content-type': type, ...(gzip && { 'content-encoding': 'gzip', vary: 'accept-encoding' }) })
  res.end(body)
}).listen(port, () => console.log(`serving ${root} at http://localhost:${port} (GitHub Pages semantics)`))

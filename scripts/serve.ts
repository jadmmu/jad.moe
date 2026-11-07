import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.xsl': 'application/xslt+xml; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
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

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  const file = await resolve(pathname)
  const status = file ? 200 : 404
  const target = file ?? path.join(root, '404.html')
  res.writeHead(status, { 'content-type': TYPES[path.extname(target)] ?? 'application/octet-stream' })
  res.end(await readFile(target))
}).listen(port, () => console.log(`serving ${root} at http://localhost:${port} (GitHub Pages semantics)`))

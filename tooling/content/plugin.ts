import path from 'node:path'
import type { Plugin } from 'vite'
import { loadPosts, type Post } from './posts.ts'
import { buildRss } from './rss.ts'

const INDEX_ID = 'virtual:divina/posts'
const BODY_PREFIX = 'virtual:divina/post/'

export function contentPlugin(postsDir: string): Plugin {
  let posts: Promise<Post[]> | undefined
  const load = () => (posts ??= loadPosts(postsDir))
  let ssr = false

  return {
    name: 'divina-content',
    configResolved(config) {
      ssr = Boolean(config.build.ssr)
    },
    resolveId(id) {
      if (id === INDEX_ID || id.startsWith(BODY_PREFIX)) return `\0${id}`
    },
    async load(id) {
      if (!id.startsWith('\0virtual:divina/')) return
      const all = await load()
      all.forEach((p) => this.addWatchFile(p.sourcePath))
      const key = id.slice(1)
      if (key === INDEX_ID) {
        const loaders = all
          .map(({ meta }) => `  ${JSON.stringify(meta.slug)}: () => import(${JSON.stringify(BODY_PREFIX + meta.slug)}),`)
          .join('\n')
        return `export const posts = ${JSON.stringify(all.map((p) => p.meta))}\nexport const bodies = {\n${loaders}\n}\n`
      }
      const post = all.find((p) => BODY_PREFIX + p.meta.slug === key)
      if (!post) this.error(`Unknown post module ${key}`)
      return `export default ${JSON.stringify(post.html)}\n`
    },
    async generateBundle() {
      if (ssr) return
      const all = await load()
      this.emitFile({ type: 'asset', fileName: 'rss.xml', source: buildRss(all.map((p) => p.meta)) })
    },
    handleHotUpdate({ file, server }) {
      if (path.resolve(path.dirname(file)) !== path.resolve(postsDir) || !file.endsWith('.md')) return
      posts = undefined
      for (const mod of server.moduleGraph.idToModuleMap.values()) {
        if (mod.id?.startsWith('\0virtual:divina/')) server.moduleGraph.invalidateModule(mod)
      }
      server.ws.send({ type: 'full-reload' })
      return []
    },
  }
}

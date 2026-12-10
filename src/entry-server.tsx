import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { App } from './app/App.tsx'
import { pageMeta, SITE_ORIGIN } from './app/meta.ts'
import { LEGACY_ALIASES, outputFileFor, pathFor, staticDestinations, themeOf, type Destination } from './app/routes.ts'
import { posts } from './content/posts.ts'

export interface PrerenderTarget {
  destination: Destination
  url: string
  file: string
  canonical: string | null
  modules: readonly string[]
  title: string
  description: string
  theme: string
}

function modulesFor(dest: Destination): readonly string[] {
  if (dest.kind === 'post') return ['src/index/pages/PostBody.tsx', `virtual:divina/post/${dest.slug}`]
  if (dest.kind === 'pilgrimage') return ['src/pilgrimage/PilgrimageRoot.tsx']
  return []
}

export function targets(): PrerenderTarget[] {
  const notFound: Destination = { kind: 'not-found', pathname: '/404.html' }
  const canonical = [...staticDestinations(posts.map((p) => p.slug)), notFound].map((destination) => ({ destination, url: pathFor(destination) }))
  const aliases = LEGACY_ALIASES.map(({ path, dest }) => ({ destination: dest, url: path }))
  return [...canonical, ...aliases].map(({ destination, url }) => {
    const meta = pageMeta(destination)
    return {
      destination,
      url,
      file: url === pathFor(destination) ? outputFileFor(destination) : url.slice(1),
      canonical: destination.kind === 'not-found' ? null : SITE_ORIGIN + pathFor(destination),
      modules: modulesFor(destination),
      title: meta.title,
      description: meta.description,
      theme: themeOf(destination),
    }
  })
}

async function streamToString(stream: ReadableStream<Uint8Array>): Promise<string> {
  return new Response(stream).text()
}

export async function render(url: string): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  )
  return streamToString(prelude)
}

import { resolve, sep } from 'node:path'
import { build } from './build'

if (!process.argv.includes('--preview')) await build()
const root = resolve('dist')
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(process.env.PORT ?? 4173),
  fetch(req) {
    const path = new URL(req.url).pathname.replace(/^\/DR4-Utilities\//, '/')
    const full = resolve(root, '.' + (path === '/' ? '/index.html' : path))
    if (!full.startsWith(root + sep)) return new Response(null, { status: 404 })
    return new Response(Bun.file(full), { headers: { 'Cache-Control': 'no-store' } })
  },
})
console.log(server.url.href)

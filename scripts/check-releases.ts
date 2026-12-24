import { createHash } from 'node:crypto'
import catalog from '../src/catalog.json'
import { repoUrl } from '../src/releases'

// Do not follow arbitrary links from a contributor's manifest.
async function check(file: (typeof catalog)[number]) {
  const url = new URL(file.url)
  const [, , , , tag, name] = url.pathname.split('/').slice(1)
  const expected = repoUrl(file.app) + '/releases/download/' + tag + '/' + name
  if (
    !tag ||
    !name ||
    file.url !== expected ||
    !/^https:\/\/github\.com\/DR4G4NS\/(RetroYT|Liquid-Desktop|SnapSeal|AegisLink)\/releases\/download\/[\w.+-]+\/[\w.%+-]+$/.test(
      file.url,
    )
  )
    throw Error('El adjunto no pertenece al repositorio de la app')
  const hash = createHash('sha256')
  const res = await fetch(url, { signal: AbortSignal.timeout(180000) })
  if (!res.ok || !res.body) throw Error(name + ' · HTTP ' + res.status)
  let bytes = 0
  for await (const chunk of res.body) {
    bytes += chunk.byteLength
    if (bytes > file.size) throw Error(name + ' tiene un tamaño superior al catálogo')
    hash.update(chunk)
  }
  if (hash.digest('hex') !== file.sha || bytes !== file.size)
    throw Error(name + ' no coincide con el catálogo')
  console.log(name, bytes, 'bytes · SHA-256 correcto')
}
for (let i = 0; i < catalog.length; i += 2) await Promise.all(catalog.slice(i, i + 2).map(check))

import { channels, downloads } from '../src/releases'
const results = await Promise.all(
  channels.map(async (repo) => {
    const res = await fetch('https://api.github.com/repos/DR4G4NS/' + repo + '/releases?per_page=20', {
      headers: { 'User-Agent': 'DR4-Utilities' },
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) throw Error(repo + ' · ' + res.status)
    const files = downloads(repo, await res.json())
    console.log(
      repo,
      files.map((f) => f.platform + ' ' + f.label),
    )
    return files
  }),
)
if (results.flat().some((file) => !file.sha))
  throw Error('Falta un SHA-256. Revisa la versión antes de actualizar el catálogo.')
if (results.some((files) => !files.length))
  throw Error('Alguna aplicación aún no ofrece paquetes públicos. Se mantiene el catálogo anterior.')
await Bun.write('src/catalog.json', JSON.stringify(results.flat(), null, 2) + '\n')

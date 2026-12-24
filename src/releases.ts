import { apps } from './data'
export const channels = ['RetroYT', 'Liquid-Desktop', 'SnapSeal', 'AegisLink'] as const
export const repoUrl = (i: number) => 'https://github.com/DR4G4NS/' + channels[i]
export type Release = {
  tag_name: string
  draft: boolean
  prerelease: boolean
  assets: { name: string; browser_download_url: string; state: string; size: number; digest?: string }[]
}
export type Package = {
  app: number
  label: string
  platform: string
  version: string
  url: string
  preview: boolean
  size: number
  sha: string
}
export function downloads(repo: (typeof channels)[number], releases: Release[]) {
  const app = channels.indexOf(repo)
  const result = new Map<string, Package>()
  for (const release of releases) {
    if (release.draft || !/^[a-zA-Z0-9._+-]+$/.test(release.tag_name)) continue
    for (const file of release.assets) {
      if (file.state !== 'uploaded' || !Number.isSafeInteger(file.size) || file.size <= 0 || !file.name)
        continue
      const url = file.browser_download_url
      const name = file.name.toLowerCase()
      if (!name.startsWith(['retroyt', 'liquid', 'snapseal', 'aegis'][app])) continue
      const base = repoUrl(app) + '/releases/download/' + release.tag_name + '/'
      if (!url.startsWith(base) || !/^[\w%+().-]+$/.test(url.slice(base.length))) continue
      try {
        if (
          decodeURIComponent(url.slice(url.lastIndexOf('/') + 1)) !== file.name ||
          new URL(url).pathname.split('/').length !== 7
        )
          continue
      } catch {
        continue
      }
      if (
        !/^[a-z0-9_.+() -]+$/.test(name) ||
        /symbols|sources?|sbom|checksums?|unsigned\.apk|\.aab$/.test(name)
      )
        continue
      let platform = '',
        format = ''
      if (name.endsWith('.apk') && app !== 1) {
        platform = 'Android'
        format =
          app === 2
            ? name.includes('native') || name.includes('kotlin')
              ? 'Kotlin'
              : 'Compatibilidad'
            : 'APK'
      } else if (app === 1 || app === 3) {
        if (/\.(exe|msi)$/.test(name) || (/\.zip$/.test(name) && /win|portable/.test(name))) {
          platform = 'Windows'
          format = name.split('.').at(-1)!.toUpperCase()
        } else if (
          /\.(deb|rpm|appimage)$/.test(name) ||
          (/\.tar\.gz$/.test(name) && name.includes('linux'))
        ) {
          platform = 'Linux'
          format = name.endsWith('.tar.gz') ? 'TAR.GZ' : name.split('.').at(-1)!.toUpperCase()
        }
      }
      if (!platform || !apps[app].platform.includes(platform)) continue
      const key = platform + ' ' + format
      const preview = release.prerelease || /debug|nightly|dev-|unsigned/.test(name)
      const sha = /^sha256:[a-f0-9]{64}$/.test(file.digest || '') ? file.digest!.slice(7) : ''
      if (!result.has(key) || (result.get(key)!.preview && !preview))
        result.set(key, {
          app,
          platform,
          label: format,
          version: release.tag_name,
          url,
          preview,
          size: file.size,
          sha,
        })
    }
  }
  return [...result.values()].sort(
    (a, b) =>
      ['Android', 'Windows', 'Linux'].indexOf(a.platform) -
      ['Android', 'Windows', 'Linux'].indexOf(b.platform),
  )
}

import { apps } from './data'
export type Release = {
  tag_name: string
  draft: boolean
  prerelease: boolean
  assets: { name: string; browser_download_url: string; state: string; size: number }[]
}

export const channels = ['DR4-Utilities', 'AegisLink'] as const
export function downloads(repo: (typeof channels)[number], releases: Release[]) {
  const entries = new Map<string, { app: number; label: string; url: string; preview: boolean }>()
  for (const release of releases) {
    if (release.draft) continue
    for (const file of release.assets) {
      const name = file.name.toLowerCase()
      const app =
        repo === 'AegisLink'
          ? 3
          : apps.findIndex(
              (a) =>
                name.startsWith(a.id + '-') ||
                name.startsWith(a.id + '_') ||
                name.startsWith(a.id + '.'),
            )
      if (app < 0 || file.state !== 'uploaded' || !file.size) continue
      const ext = name.split('.').pop()!
      const platform = (
        {
          apk: 'Android',
          msi: 'Windows',
          exe: 'Windows',
          zip: 'Windows',
          rpm: 'Linux',
          deb: 'Linux',
        } as Record<string, string>
      )[ext]
      if (!platform || (ext === 'zip' && !/windows|win64|portable/.test(name))) continue
      if ((app === 1 && platform === 'Android') || ((app === 0 || app === 2) && platform !== 'Android'))
        continue
      const url = file.browser_download_url
      if (!url.startsWith(`https://github.com/DR4G4NS/${repo}/releases/download/`)) continue
      if (new URL(url).pathname.split('/').length !== 7) continue
      const key = app + '-' + platform + '-' + ext
      const preview = release.prerelease || /debug|nightly|dev-|unsigned/.test(name)
      if (!entries.has(key) || (entries.get(key)!.preview && !preview)) {
        entries.set(key, { app, label: platform + ' · ' + ext.toUpperCase(), url, preview })
      }
    }
  }
  return [...entries.values()]
}

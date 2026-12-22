import { expect, test, afterAll } from 'bun:test'
import { Window } from 'happy-dom'
import { makeLoop } from '../src/audio'
import { page } from '../src/page'
import { tracks } from '../src/data'
import { downloads, type Release } from '../src/releases'

const window = new Window({
  settings: {
    disableJavaScriptEvaluation: true,
    disableJavaScriptFileLoading: true,
    disableCSSFileLoading: true,
    disableIframePageLoading: true,
  },
})
const doc = window.document
const markup = page()
doc.documentElement.innerHTML = markup.slice(markup.indexOf('<head>'), markup.indexOf('</html>'))
afterAll(() => window.close())

test('La navegación permanece en el hub y los controles tienen destinos únicos', () => {
  const ids = [...doc.querySelectorAll('[id]')].map((el) => el.id)
  expect(ids.length).toBe(new Set(ids).size)
  expect(doc.querySelectorAll('main > section')).toHaveLength(5)
  for (const link of doc.querySelectorAll('a')) {
    const target = link.getAttribute('href')!
    expect(target.startsWith('#')).toBe(true)
    expect(ids).toContain(target.slice(1))
  }
  for (const control of doc.querySelectorAll('[aria-controls]')) {
    for (const id of control.getAttribute('aria-controls')!.split(' ')) expect(ids).toContain(id)
  }
  for (const button of doc.querySelectorAll('button')) {
    expect(!!(button.textContent.trim() || button.getAttribute('aria-label'))).toBe(true)
  }
  expect(markup).not.toMatch(/AegisLink-web|file:\/\/|[a-z]:\\Users|192\.168\.|\.taste-skill|localhost/i)
})

test('Todas las imágenes y dependencias son locales y están en la entrega', async () => {
  for (const item of doc.querySelectorAll(
    'img,script[src],link[rel=stylesheet],link[rel=icon],link[rel=preload]',
  )) {
    const path = item.getAttribute('src') || item.getAttribute('href')!
    expect(path).toMatch(/^[\w./-]+$/)
    expect(await Bun.file('dist/' + path).exists(), path).toBe(true)
  }
  expect(await Bun.file('dist/index.html').text()).toEqual(markup)
  expect(doc.querySelectorAll('img:not([alt])')).toHaveLength(0)
})

test('RetroYT solo incluye la música de ejemplo y la web no empaqueta apps ni capturas del teléfono', async () => {
  const files = Array.from(new Bun.Glob('**/*').scanSync({ cwd: 'dist', onlyFiles: true })).map((file) =>
    file.replaceAll('\\', '/'),
  )
  const media = files.filter((path) => path.startsWith('media/')).sort()
  expect(media).toEqual([
    'media/snap-formatos-youtube.png',
    'media/snap-lotes.png',
    'media/snap-portada-270.png',
    'media/snap-portada.png',
    'media/sol-360.webp',
    'media/sol.webp',
  ])
  expect(files.some((name) => /\.(apk|exe|msi|zip|keystore|env|map|mp3|ogg|m4a|wav)$/i.test(name))).toBe(
    false,
  )
  const names = [...doc.querySelectorAll('[data-track]')].map((button) => button.textContent?.trim())
  expect(names).toEqual(tracks.map((track) => track.title))
  expect(doc.querySelectorAll('iframe,audio,video,source')).toHaveLength(0)
  const script = await Bun.file('dist/site.js').text()
  expect(markup + script).not.toMatch(/file:\/\/|[a-z]:[\\/]Users[\\/]|@gmail\.com|192\.168\.\d+\.\d+/i)
})

test('Las pistas se sintetizan sin muestras, silencios completos o saturación', () => {
  for (let i = 0; i < tracks.length; i++) {
    const ctx = {
      createBuffer: (_: number, n: number) => {
        const data = new Float32Array(n)
        return { getChannelData: () => data }
      },
    } as unknown as AudioContext
    const pcm = makeLoop(ctx, i).getChannelData(0)
    expect(pcm.length).toEqual(((24000 * 60) / tracks[i].bpm) * 32)
    const peak = pcm.reduce((max, y) => Math.max(max, Math.abs(y)), 0)
    expect(peak).toBeGreaterThan(0.1)
    expect(peak).toBeLessThan(1)
  }
})

const release = (name: string, repo = 'DR4-Utilities', preview = false): Release => ({
  tag_name: 'v1',
  draft: false,
  prerelease: preview,
  assets: [
    {
      name,
      size: 1234,
      state: 'uploaded',
      browser_download_url: `https://github.com/DR4G4NS/${repo}/releases/download/v1/${name}`,
    },
  ],
})
test('Solo se anuncian binarios públicos de GitHub Releases', () => {
  const bad = release('Liquid-win64.zip')
  bad.assets[0].browser_download_url = 'https://invalid.example/no.zip'
  const empty = release('RetroYT.apk')
  empty.assets[0].size = 0
  expect(
    downloads('DR4-Utilities', [
      bad,
      empty,
      release('Liquid.exe', 'third-party'),
      release('SnapSeal.apk.sha256'),
      release('Liquid.apk'),
      release('otro.apk'),
      { ...release('SnapSeal.apk'), draft: true },
    ]),
  ).toEqual([])
  const results = downloads('DR4-Utilities', [
    release('RetroYT-dev-1.apk', 'DR4-Utilities', true),
    release('RetroYT-1.apk'),
    release('Liquid-portable.zip'),
    release('SnapSeal-ARM64.apk'),
  ])
  expect(results.map((f) => f.app)).toEqual([0, 1, 2])
  expect(results[0].url.endsWith('/RetroYT-1.apk')).toBe(true)
  expect(downloads('AegisLink', [release('Aegis-dev-android.apk', 'AegisLink', true)])[0]).toMatchObject(
    { app: 3, preview: true },
  )
})

test('La cola, el reproductor y la navegación por capítulos responden', async () => {
  const idle = class {
    observe() {}
    disconnect() {}
  }
  Object.assign(globalThis, {
    document: doc,
    window,
    IntersectionObserver: idle,
    MutationObserver: window.MutationObserver,
    cancelAnimationFrame: () => {},
  })
  await import('../src/client')
  const click = (selector: string) =>
    (doc.querySelector(selector)! as import('happy-dom').HTMLButtonElement).click()
  click('#next')
  expect(doc.querySelector('#playing')!.textContent).toBe(tracks[1].title)
  click('#previous')
  expect(doc.querySelector('#playing')!.textContent).toBe(tracks[0].title)
  click('#run-demo')
  expect(doc.querySelector('#run-demo')!.textContent).toContain('Pausar cola')
  click('[data-file="2"] button')
  expect(doc.querySelector('#active-files')!.textContent).toBe('3 activas')
  click('#terminal')
  expect(doc.querySelector('#cli')!.hasAttribute('hidden')).toBe(false)
  click('[data-toggle-file="1"]')
  expect(doc.querySelector('[data-toggle-file="1"]')!.textContent).toBe('Reanudar')
  click('#terminal')
  expect(doc.querySelector('#gui')!.hasAttribute('hidden')).toBe(false)
  expect(doc.querySelector('[data-file="1"]')!.getAttribute('data-state')).toBe('paused')
  click('#run-demo')
  expect(doc.querySelector('#speed')!.textContent).toBe('0 MB/s')
  const snap = doc.querySelector('#snapseal')!
  snap.classList.add('is-live')
  await Bun.sleep(20)
  expect(doc.querySelectorAll('.mo-pc__step button')).toHaveLength(3)
  snap.classList.remove('is-live')
  await Bun.sleep(20)
  expect(doc.querySelectorAll('.mo-pc__step button')).toHaveLength(0)
})

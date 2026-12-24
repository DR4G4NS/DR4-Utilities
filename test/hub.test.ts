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
    if (target.startsWith('#')) expect(ids).toContain(target.slice(1))
    else
      expect(target).toMatch(
        /^https:\/\/github\.com\/DR4G4NS\/(?:DR4-Utilities|RetroYT|Liquid-Desktop|SnapSeal|AegisLink)(?:\/releases(?:\/download\/[\w.+-]+\/[\w.%-]+)?)?$/,
      )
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
    'media/sesiones.webp',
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
    expect(pcm.length).toEqual(((32000 * 60) / tracks[i].bpm) * 32)
    const peak = pcm.reduce((max, y) => Math.max(max, Math.abs(y)), 0)
    expect(peak).toBeGreaterThan(0.1)
    expect(peak).toBeLessThan(1)
  }
})

const release = (name: string, repo = 'RetroYT', preview = false): Release => ({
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
  const bad = release('RetroYT.apk')
  bad.assets[0].browser_download_url = 'https://invalid.example/no.apk'
  const empty = release('RetroYT.apk')
  empty.assets[0].size = 0
  expect(
    downloads('RetroYT', [
      bad,
      empty,
      release('RetroYT.apk', 'third-party'),
      release('RetroYT-unsigned.apk'),
      release('RetroYT.exe'),
      release('otro.apk'),
      release('RetroYT.apk.sha256'),
      { ...release('RetroYT.apk'), tag_name: 'v2' },
      { ...release('RetroYT.apk'), draft: true },
    ]),
  ).toEqual([])
  expect(
    downloads('RetroYT', [
      release('RetroYT-dev-1.apk', 'RetroYT', true),
      release('RetroYT-1.apk'),
    ])[0].url.endsWith('/RetroYT-1.apk'),
  ).toBe(true)
  expect(
    downloads(
      'Liquid-Desktop',
      [
        'liquid-windows-portable.zip',
        'liquid-linux-x86_64.tar.gz',
        'liquid-source.zip',
        'liquid.apk',
      ].map((n) => release(n, 'Liquid-Desktop')),
    ).map((f) => f.platform),
  ).toEqual(['Windows', 'Linux'])
  expect(
    downloads(
      'SnapSeal',
      ['SnapSeal-arm64-native.apk', 'SnapSeal-arm64.apk', 'SnapSeal-media-sources.tar.gz'].map((n) =>
        release(n, 'SnapSeal'),
      ),
    ).map((f) => f.label),
  ).toEqual(['Kotlin', 'Compatibilidad'])
  expect(
    downloads(
      'AegisLink',
      ['Aegis-dev.apk', 'Aegis.exe', 'Aegis.deb', 'Aegis.rpm'].map((n) => release(n, 'AegisLink', true)),
    ).map((f) => f.label),
  ).toEqual(['APK', 'EXE', 'DEB', 'RPM'])
})

test('La cola, el reproductor y la navegación por capítulos responden', async () => {
  let playerVisibility:
    ((entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void) | undefined
  const idle = class {
    constructor(private notify: NonNullable<typeof playerVisibility>) {}
    observe(el: Element) {
      if (el.classList.contains('player')) playerVisibility = this.notify
    }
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
  // El título del archivo y los controles de reproducción se mantienen al cambiar de vista.
  // Stub the browser audio output only. PCM generation and UI handlers are the production ones.
  const starts: number[] = []
  const cutoffs: number[] = [],
    gains: number[] = []
  class AudioOutput {
    currentTime = 12
    createBuffer(_c: number, n: number) {
      const data = new Float32Array(n)
      return { getChannelData: () => data }
    }
    createBufferSource() {
      return {
        connect() {},
        stop() {},
        disconnect() {},
        start(_when: number, at: number) {
          starts.push(at)
        },
      }
    }
    createBiquadFilter() {
      return {
        connect() {},
        context: this,
        gain: { setTargetAtTime: (db: number) => gains.push(db) },
        frequency: { setTargetAtTime: (hz: number) => cutoffs.push(hz) },
      }
    }
    createAnalyser() {
      return { connect() {}, getByteFrequencyData: (bytes: Uint8Array) => bytes.fill(128) }
    }
  }
  Object.assign(globalThis, { AudioContext: AudioOutput, requestAnimationFrame: () => 1 })
  click('#play')
  expect(doc.querySelector('#play')!.getAttribute('aria-label')).toBe('Pausar canción')
  const seek = doc.querySelector<import('happy-dom').HTMLInputElement>('#seek')!
  seek.value = '8'
  seek.dispatchEvent(new window.Event('input'))
  expect(starts).toEqual([0, 8])
  expect(doc.querySelector('#elapsed')!.textContent).toBe('0:08')
  click('#play')
  expect(doc.querySelector('#play')!.getAttribute('aria-label')).toBe('Reproducir canción')
  click('#r-more')
  expect(doc.querySelector('#equalizer')!.hasAttribute('open')).toBe(true)
  click('[data-preset="1"]')
  expect(gains).toEqual([6, 3, 0, -1, 1])
  click('#eq-play')
  expect(doc.querySelector('#eq-play span')!.textContent).toBe('Pausar')
  playerVisibility!([{ isIntersecting: false, intersectionRatio: 0 }])
  expect(doc.querySelector('#mini')!.hasAttribute('hidden')).toBe(false)
  click('#mini-next')
  expect(doc.querySelector('#mini-title')!.textContent).toBe(tracks[1].title)
  click('#mini-pause')
  expect(doc.querySelector('#mini')!.hasAttribute('hidden')).toBe(true)
  click('#previous')
  playerVisibility!([{ isIntersecting: true, intersectionRatio: 1 }])
  ;(doc.querySelector('#equalizer') as import('happy-dom').HTMLDialogElement).close()
  click('#favorite')
  expect(doc.querySelector('#favorite')!.getAttribute('aria-pressed')).toBe('true')
  click('#quality')
  expect(doc.querySelector('#quality')!.textContent).toBe('Auto')
  expect(cutoffs).toEqual([15000])
  click('#timer')
  click('#timer')
  expect(doc.querySelector('#timer')!.getAttribute('aria-pressed')).toBe('false')
  click('#show-queue')
  click('[data-later="0"]')
  expect([...doc.querySelectorAll('[data-song]')].at(-1)!.getAttribute('data-song')).toBe('0')
  click('#jam-start')
  click('.r-jam button[role=switch]')
  expect(doc.querySelector('.r-jam button[role=switch]')!.getAttribute('aria-checked')).toBe('false')
  click('#collapse')
  click('[data-rtab="2"]')
  expect(doc.querySelector('.r-media')!.getAttribute('data-view')).toBe('2')

  click('#commands')
  const input = doc.querySelector<import('happy-dom').HTMLInputElement>('#liquid-actions input')!
  input.value = 'termi'
  input.dispatchEvent(new window.Event('input'))
  expect(doc.querySelectorAll('[data-command]:not([hidden])')).toHaveLength(1)
  click('[data-command="3"]')
  expect(doc.querySelector('#liquid')!.getAttribute('data-stage')).toBe('1')
  const cliSearch = doc.querySelector<import('happy-dom').HTMLInputElement>('#cli-filter')!
  cliSearch.value = 'marea'
  cliSearch.dispatchEvent(new window.Event('input'))
  expect(doc.querySelector('#cli-result')!.textContent).toContain('1 archivo')
  expect(doc.querySelector('.cli-item:not([hidden]) [data-toggle-file="2"]')!.textContent).toContain(
    'Reanudar',
  )
  cliSearch.value = ''
  cliSearch.dispatchEvent(new window.Event('input'))
  expect(doc.querySelector('#cli-result')!.textContent).toContain('3 archivos')
  click('#terminal')
  click('[data-area="5"]')
  click('[data-density="compact"]')
  expect(doc.querySelector('.jobs')!.classList.contains('compact')).toBe(true)
  click('[data-area="3"]')
  click('#extract')
  expect(doc.querySelector('#extraction-preview')!.textContent).toContain('Regla activa')
  click('[data-area="4"]')
  expect(doc.querySelector('#finished')!.textContent).toContain('Todavía')
  click('[data-area="1"]')
  click('#import-link')
  expect(doc.querySelector('.catalogue')!.hasAttribute('hidden')).toBe(false)
  click('#add-confirm')
  expect(doc.querySelector('[data-file="3"]')!.hasAttribute('hidden')).toBe(false)
  click('#search-task')
  const search = doc.querySelector<import('happy-dom').HTMLInputElement>('#find-file input')!
  search.value = 'Sol'
  search.dispatchEvent(new window.Event('input'))
  expect(doc.querySelectorAll('[data-file]:not([hidden])')).toHaveLength(1)
  click('[data-file="0"] button')
  click('#liquid [data-beat="2"]')
  click('[data-cap="2"]')
  expect(doc.querySelector('#rate-text')!.textContent).toContain('2 MB/s')
  expect(doc.querySelector('#speed')!.textContent).toBe('2 MB/s')
  const initial = doc.querySelector('[data-file="0"] small')!.textContent
  await Bun.sleep(320)
  expect(doc.querySelector('[data-file="0"] small')!.textContent).not.toBe(initial)
  click('#run-demo')
  click('[data-desktop="Linux"]')
  expect(doc.querySelector('.prompt > span')!.textContent).toContain('./bin/liquid tui')
  click('#pad')
  expect(doc.querySelector('#sim-window')!.hasAttribute('hidden')).toBe(false)
  click('#aegislink [data-beat="2"]')
  click('#reverse')
  expect(doc.querySelector('#reverse b')!.textContent).toBe('Android → PC')
  click('#aegislink [data-beat="1"]')
  click('[data-screen="1"]')
  expect(doc.querySelector('.connected span')!.textContent).toContain('SnapSeal')
  click('[data-system="Windows"]')
  expect(doc.querySelectorAll('.download-item:not([hidden])')).toHaveLength(2)
  click('[data-system="Linux"]')
  expect(doc.querySelectorAll('.download-item:not([hidden])')).toHaveLength(2)
  expect(doc.querySelectorAll('.binaries [data-platform="Windows"]:not([hidden])')).toHaveLength(0)
  click('[data-panel-open="formats"]')
  click('#private-folder')
  click('#simulate-task')
  expect(doc.querySelector('#demo-result')!.textContent).toContain('Bóveda privada')
  ;(doc.querySelector('#formats') as import('happy-dom').HTMLDialogElement).close()
  for (let i = 0; i < 4; i++) {
    click('[data-get="' + i + '"]')
    const sheet = doc.querySelector('#install-' + i) as import('happy-dom').HTMLDialogElement
    expect(sheet.hasAttribute('open')).toBe(true)
    if (i === 3) {
      const visible = () =>
        [...sheet.querySelectorAll('.install-files>div:not([hidden]) .binary')].map((a) =>
          a.getAttribute('data-platform'),
        )
      expect(visible()).toEqual(['Windows', 'Linux', 'Linux'])
      click('[data-route="2"]')
      expect(visible()).toEqual(['Android'])
      click('[data-route="0"]')
      expect(visible()).toEqual(['Android', 'Windows', 'Linux', 'Linux'])
    }
    sheet.close()
    click('[data-guide="' + i + '"]')
    const dlg = doc.querySelector('#guide-' + i)!
    expect(dlg.hasAttribute('open')).toBe(true)
    expect(dlg.querySelectorAll('details')).toHaveLength(6)
    expect(dlg.querySelectorAll('details[open]')).toHaveLength(1)
    ;(dlg as import('happy-dom').HTMLDialogElement).close()
  }
  const snap = doc.querySelector('#snapseal')!
  snap.classList.add('is-live')
  await Bun.sleep(20)
  expect(doc.querySelectorAll('.mo-pc__step button')).toHaveLength(3)
  snap.classList.remove('is-live')
  await Bun.sleep(20)
  expect(doc.querySelectorAll('.mo-pc__step button')).toHaveLength(0)
})
test('Cada paquete lleva al mismo adjunto de GitHub en la ficha y el directorio', () => {
  const files = [...doc.querySelectorAll('.binaries .binary[data-platform]')]
  expect(files).toHaveLength(9)
  expect(new Set(files.map((file) => file.getAttribute('href'))).size).toBe(9)
  expect(doc.querySelectorAll('.binaries [data-platform=Android]')).toHaveLength(4)
  expect(doc.querySelectorAll('.binaries [data-platform=Linux]')).toHaveLength(3)
  expect(doc.querySelectorAll('.binaries [data-platform=Windows]')).toHaveLength(2)
  for (const link of files) {
    const url = link.getAttribute('href')!
    const copy = doc.querySelector('.install-files a[href="' + url + '"]')!
    expect(copy.getAttribute('data-platform')).toBe(link.getAttribute('data-platform'))
    expect(copy.parentElement!.querySelector('[data-digest]')!.getAttribute('data-digest')).toMatch(
      /^[0-9a-f]{64}$/,
    )
  }
  expect(doc.querySelectorAll('.app-tools .source')).toHaveLength(4)
})

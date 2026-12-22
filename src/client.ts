import { connectPlayer } from './audio'
import { apps, transfers } from './data'
import { channels, downloads } from './releases'

connectPlayer()

// Keep the built-in animation switch consistent with the page language.
const intro = document.querySelector<HTMLElement>('.hero')!
function localizePause() {
  const pause = intro.querySelector<HTMLButtonElement>('.loop-pause')
  if (!pause) return
  const label = pause.classList.contains('is-paused') ? 'Reanudar animación' : 'Pausar animación'
  pause.title = label
  pause.setAttribute('aria-label', label)
}
new MutationObserver(localizePause).observe(intro, {
  attributes: true,
  attributeFilter: ['class'],
  childList: true,
  subtree: true,
})
localizePause()

// The selected section follows native anchors, touch scrolling and keyboard navigation.
const nav = document.querySelectorAll<HTMLAnchorElement>('.nav__links a')
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      for (const link of nav) {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'page')
        else link.removeAttribute('aria-current')
      }
    }
  },
  { rootMargin: '-38% 0px -55% 0px' },
)
document.querySelectorAll('main > section,footer').forEach((section) => observer.observe(section))

// The demonstration shares state across the global and per-file controls. No network transfers.
const run = document.querySelector<HTMLButtonElement>('#run-demo')!
const rows = [...document.querySelectorAll<HTMLElement>('[data-file]')]
const terminal = document.getElementById('terminal')!
const consoleRows = [...document.querySelectorAll<HTMLElement>('.cli-item')]
terminal.addEventListener('click', () => {
  const show = terminal.getAttribute('aria-pressed') !== 'true'
  terminal.setAttribute('aria-pressed', String(show))
  terminal.querySelector('span')!.textContent = show ? 'Ver ventana' : 'Ver terminal'
  document.getElementById('cli')!.hidden = !show
  document.getElementById('gui')!.hidden = show
})
const files = transfers.map((file, i) => ({ ...file, paused: i === 2 }))
const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
let timer: number | undefined
function update() {
  let speed = 0,
    active = 0
  files.forEach((file, i) => {
    const row = rows[i]
    const done = file.progress >= 100
    const state = done ? 'done' : file.paused ? 'paused' : 'active'
    if (state === 'active') {
      active++
      speed += file.speed
    }
    row.dataset.state = state
    row.querySelector<HTMLElement>('.file-progress i')!.style.width = file.progress + '%'
    row.querySelector('.file-progress span')!.textContent = Math.floor(file.progress) + '%'
    row.querySelector('.file-state')!.textContent = done
      ? 'Completado'
      : file.paused
        ? 'En pausa'
        : number.format(file.speed) + ' MB/s'
    const label = done ? 'Reiniciar' : file.paused ? 'Reanudar' : 'Pausar'
    row.querySelector('button')?.setAttribute('aria-label', label + ' ' + file.name)
    const terminalRow = consoleRows[i]
    terminalRow.querySelector('.cli-meter')!.textContent = Math.floor(file.progress) + '%'
    const control = terminalRow.querySelector('button')
    if (control) {
      control.textContent = label
      control.setAttribute('aria-label', label + ' ' + file.name)
    }
  })
  if (!active && timer) {
    clearInterval(timer)
    timer = undefined
  }
  document.querySelector('#active-files')!.textContent = active === 1 ? '1 activa' : active + ' activas'
  document.querySelector('#speed')!.textContent = number.format(speed) + ' MB/s'
  run.querySelector('span')!.textContent = timer
    ? 'Pausar cola'
    : files.every((f) => f.progress >= 100)
      ? 'Repetir demo'
      : 'Probar la cola'
  run.classList.toggle('running', !!timer)
}
function advance() {
  if (!timer)
    timer = window.setInterval(() => {
      for (const f of files)
        if (!f.paused) f.progress = Math.min(100, f.progress + (f.speed * 25) / f.size)
      update()
    }, 250)
  update()
}
function pauseAll() {
  if (!timer) return
  clearInterval(timer)
  timer = undefined
  for (const f of files) f.paused = true
  update()
}
run.addEventListener('click', () => {
  if (timer) return pauseAll()
  if (files.every((f) => f.progress >= 100))
    files.forEach((f, i) => {
      f.progress = transfers[i].progress
    })
  if (!files.some((f) => !f.paused && f.progress < 100))
    files.forEach((f) => {
      f.paused = false
    })
  advance()
})
function toggleFile(i: number) {
  const f = files[i]
  if (f.progress >= 100) {
    f.progress = 0
    f.paused = false
  } else f.paused = !f.paused
  advance()
}
rows.forEach((row, i) => {
  row.querySelector('button')?.addEventListener('click', () => toggleFile(i))
  consoleRows[i].querySelector('button')?.addEventListener('click', () => toggleFile(i))
})
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) pauseAll()
}).observe(run.closest('section')!)
update()

// Request only the public release feeds. Nothing links to a private project or a source archive.
async function loadDownloads() {
  const listings = await Promise.allSettled(
    channels.map(async (repo) => {
      const response = await fetch(`https://api.github.com/repos/DR4G4NS/${repo}/releases?per_page=20`, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(8000),
      })
      if (!response.ok) throw new Error(String(response.status))
      return downloads(repo, await response.json())
    }),
  )
  const offered = new Set<string>()
  for (const result of listings) {
    if (result.status !== 'fulfilled') continue
    for (const file of result.value) {
      const key = file.app + file.label
      if (offered.has(key)) continue
      offered.add(key)
      const container = document.querySelector<HTMLElement>(`[data-download="${file.app}"]`)!
      container.querySelector('small')?.remove()
      const link = document.createElement('a')
      link.textContent = file.label + (file.preview ? ' · Prueba' : '') + ' ↗'
      link.href = file.url
      link.setAttribute('aria-label', `Descargar ${apps[file.app].name} para ${link.textContent}`)
      container.append(link)
    }
  }
  const summary = document.querySelector('#download-info')!
  summary.textContent = 'Las versiones públicas aparecerán aquí cuando estén disponibles en GitHub.'
  if (offered.size)
    summary.textContent = 'Las descargas se sirven desde GitHub. Las versiones de prueba pueden cambiar.'
  if (listings.some((r) => r.status === 'rejected')) {
    summary.textContent = 'No se pudieron comprobar todas las descargas de GitHub.'
    document
      .querySelectorAll('[data-download] small')
      .forEach((el) => (el.textContent = 'Sin confirmar'))
    retry.hidden = false
  }
}
const retry = document.querySelector<HTMLButtonElement>('#retry')!
retry.addEventListener('click', () => {
  retry.hidden = true
  document.querySelector('#download-info')!.textContent = 'Buscando versiones públicas…'
  document.querySelectorAll('[data-download]').forEach((el) => {
    el.innerHTML = '<small>Sin descarga pública</small>'
  })
  void loadDownloads()
})
const checkReleases = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return
    checkReleases.disconnect()
    void loadDownloads()
  },
  { rootMargin: '600px' },
)
checkReleases.observe(document.querySelector('footer')!)

// Clicking a chapter and scrolling to it are equivalent. When the kit stacks
// the screens (phones, reduced motion), the headings stay plain text.
const snap = document.querySelector<HTMLElement>('#snapseal')!
const steps = [...snap.querySelectorAll<HTMLLIElement>('.mo-pc__step')]
function syncChapters() {
  const live = snap.classList.contains('is-live')
  for (const [i, step] of steps.entries()) {
    const heading = step.querySelector('h3')!
    let button = heading.querySelector('button')
    if (!live && button) heading.replaceChildren(...button.childNodes)
    if (live && !button) {
      button = document.createElement('button')
      button.type = 'button'
      button.append(...heading.childNodes)
      heading.append(button)
      button.onclick = () => {
        const rect = snap.getBoundingClientRect()
        const target = ((rect.height - innerHeight) * (i + 0.5)) / steps.length
        window.scrollTo({ top: scrollY + rect.top + target, behavior: 'smooth' })
      }
    }
    button?.setAttribute('aria-expanded', String(step.classList.contains('is-on')))
  }
}
const snapObserver = new MutationObserver(syncChapters)
for (const el of [snap, ...steps])
  snapObserver.observe(el, { attributes: true, attributeFilter: ['class'] })
syncChapters()

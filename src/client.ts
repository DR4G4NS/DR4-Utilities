import { connectPlayer } from './audio'
import { apps, tracks, transfers } from './data'
import { channels, downloads } from './releases'

const byId = (id: string) => document.getElementById(id)!
const q = (s: string) => document.querySelector<HTMLElement>(s)!
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)]
const press = (el: HTMLElement, on: boolean) => el.setAttribute('aria-pressed', String(on))

connectPlayer()
function openGuide(i: number, chapter = 0) {
  const sheet = byId('guide-' + i) as HTMLDialogElement
  sheet.querySelectorAll('details').forEach((d, n) => (d.open = n === chapter))
  sheet.showModal()
  sheet.scrollTop = 0
}
all('[data-guide]').forEach((btn) => (btn.onclick = () => openGuide(Number(btn.dataset.guide))))
document.querySelectorAll('dialog').forEach((sheet) => {
  sheet.onclick = (e) => {
    if (
      e.target === sheet &&
      (e.clientX < sheet.getBoundingClientRect().left ||
        e.clientY < sheet.getBoundingClientRect().top ||
        e.clientY > sheet.getBoundingClientRect().bottom ||
        e.clientX > sheet.getBoundingClientRect().right)
    )
      sheet.close()
  }
})
function stage(id: string, n: number) {
  const area = byId(id)
  area.style.setProperty('--dir', n < Number(area.dataset.stage) ? '-1' : '1')
  area.classList.add('changing')
  area.dataset.stage = String(n)
  area.querySelectorAll<HTMLElement>('[data-beat]').forEach((button, i) => press(button, i === n))
  area.querySelectorAll<HTMLElement>('[data-copy]').forEach((p, i) => (p.hidden = i !== n))
  if (id === 'retroyt') {
    all('.r-page').forEach((p, i) => (p.hidden = i !== n))
    byId('r-title').textContent = ['Reproduciendo', 'Cola de reproducción', 'Sesión Jam'][n]
    press(byId('show-queue'), n === 1)
  } else if (id === 'liquid') showLiquid(n)
  else all('.remote-view').forEach((view, i) => (view.hidden = i !== n))
}

all('.chapter').forEach((chapter) => {
  chapter
    .querySelectorAll<HTMLButtonElement>('[data-beat]')
    .forEach((button, i) => (button.onclick = () => stage(chapter.id, i)))
})
byId('r-more').onclick = () => openGuide(0)
byId('collapse').onclick = () => stage('retroyt', byId('retroyt').dataset.stage === '0' ? 1 : 0)
byId('add-list').onclick = () => stage('retroyt', 1)
byId('show-queue').onclick = () => stage('retroyt', byId('retroyt').dataset.stage === '1' ? 0 : 1)
byId('jam-start').onclick = () => stage('retroyt', 2)
all('.r-jam [role=switch]').forEach(
  (el) =>
    (el.onclick = () =>
      el.setAttribute('aria-checked', String(el.getAttribute('aria-checked') !== 'true'))),
)
all('[data-rtab]').forEach(
  (btn) =>
    (btn.onclick = () => {
      all('[data-rtab]').forEach((b) => press(b, b === btn))
      q('.r-media').dataset.view = btn.dataset.rtab
    }),
)
all('[data-screen]').forEach(
  (button, i) =>
    (button.onclick = () => {
      all('[data-screen]').forEach((b) => press(b, b === button))
      q('.connected span').textContent = 'Control activo en ' + (i ? 'SnapSeal' : 'RetroYT')
    }),
)
const cursor = q('.screen i'),
  pad = byId('pad')
let x = 52,
  y = 42
function moveCursor(dx: number, dy: number) {
  x = Math.min(96, Math.max(1, dx))
  y = Math.min(89, Math.max(1, dy))
  cursor.style.left = x + '%'
  cursor.style.top = y + '%'
}
function point(e: PointerEvent) {
  const r = pad.getBoundingClientRect()
  moveCursor(((e.clientX - r.left) * 100) / r.width, ((e.clientY - r.top) * 100) / r.height)
}
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId)
  point(e)
}
pad.onpointermove = (e) => {
  if (e.buttons || e.pointerType === 'mouse') point(e)
}
pad.onkeydown = (e) => {
  if (e.key.startsWith('Arrow')) {
    e.preventDefault()
    moveCursor(
      x + (e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0),
      y + (e.key === 'ArrowUp' ? -5 : e.key === 'ArrowDown' ? 5 : 0),
    )
  }
}
pad.onclick = (e) => {
  if (!e.detail) moveCursor(50, 50)
}
all('.file-swap button').forEach(
  (button, i) =>
    (button.onclick = () => {
      if (button.classList.contains('sending')) return
      button.classList.remove('saved')
      button.classList.add('sending')
      q('.file-swap p').textContent = 'Simulando transferencia de ' + tracks[i].title
      setTimeout(() => {
        button.classList.remove('sending')
        button.classList.add('saved')
        q('.file-swap p').textContent = tracks[i].title + ' llegó al móvil de la demo.'
      }, 1150)
    }),
)
all('[data-system]').forEach(
  (button) =>
    (button.onclick = () => {
      all('[data-system]').forEach((b) => press(b, b === button))
      all('.download-item').forEach(
        (r) =>
          (r.hidden =
            button.dataset.system !== 'Todas' && !r.dataset.os!.includes(button.dataset.system!)),
      )
    }),
)

// Transfer rates are shared by the GUI and the terminal. No file leaves the page.
const run = byId('run-demo')
const terminal = byId('terminal')
const rows = all('[data-file]')
const consoleRows = all('.console [data-toggle-file]').map((button) =>
  button.closest<HTMLElement>('.cli-item')!,
)
const files = transfers.map((f, i) => ({ ...f, paused: i === 2, added: i !== 3 }))
const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
let cap = 0,
  timer: number | undefined,
  started = false
const historyBars = all('.history-bars i')
const trend = historyBars.map((_, i) => 22.4 + Math.sin(i * 0.42) * 1.35 + Math.sin(i * 1.76) * 0.8)
let tick = 0
function update(apply = false) {
  const ready = files.filter((f) => f.added && !f.paused && f.progress < 100)
  if (apply) tick++
  const rates = files.map(
    (file, i) =>
      file.speed * (0.93 + 0.05 * Math.cos(tick * 0.32 + i) + 0.02 * Math.sin(tick * 0.7 + i * 2)),
  )
  const total = files.reduce((sum, file, i) => sum + (ready.includes(file) ? rates[i] : 0), 0)
  const ratio = cap && total > cap ? cap / total : 1
  const speed = total * ratio
  files.forEach((f, i) => {
    if (!f.added) return
    const rate = rates[i] * ratio
    if (apply && !f.paused) f.progress = Math.min(100, f.progress + (rate * 25) / f.size)
    const row = rows[i],
      command = consoleRows[i]
    const done = f.progress >= 100
    const state = done ? 'done' : f.paused ? 'paused' : 'active'
    const pct = Math.floor(f.progress) + '%'
    if (done && row.dataset.state !== 'done') {
      completed.add(f.name)
      if (extract && f.kind === 'zip') completed.add(f.name.replace(/\.zip$/i, '/'))
      showLibrary()
    }
    if (row.dataset.state !== state) row.dataset.state = state
    row.querySelector<HTMLElement>('.file-progress i')!.style.width = pct
    row.querySelector('.file-progress span')!.textContent = pct
    row.querySelector('.file small')!.textContent =
      number.format((f.size * f.progress) / 100) + ' / ' + f.size + ' MB'
    row.querySelector('.file-state')!.textContent = done
      ? 'Completado'
      : f.paused
        ? 'En pausa'
        : number.format(rate) + ' MB/s'
    const label = done ? 'Reiniciar' : f.paused ? 'Reanudar' : 'Pausar'
    row.querySelector('button')!.setAttribute('aria-label', label + ' ' + f.name)
    const meter = command.querySelector<HTMLElement>('.cli-meter')!
    const filled = Math.min(12, Math.round(f.progress * 0.12))
    meter.dataset.bar = '█'.repeat(filled) + '░'.repeat(12 - filled)
    meter.textContent = pct
    command.dataset.state = state
    command.querySelector('.cli-rate')!.textContent = row.querySelector('.file-state')!.textContent
    command.querySelector('button')!.textContent = label
    command.querySelector('button')!.setAttribute('aria-label', label + ' ' + f.name)
  })
  if (!ready.length && timer) {
    clearInterval(timer)
    timer = undefined
  }
  const activeLabel = ready.length === 1 ? '1 activa' : ready.length + ' activas'
  if (byId('active-files').textContent !== activeLabel) byId('active-files').textContent = activeLabel
  byId('speed').textContent = number.format(speed) + ' MB/s'
  run.querySelector('span')!.textContent = timer
    ? 'Pausar cola'
    : files.every((f) => !f.added || f.progress >= 100)
      ? 'Reiniciar cola'
      : started
        ? 'Reanudar cola'
        : 'Iniciar cola'
  run.classList.toggle('running', !!timer)
  byId('rate-text').textContent = cap
    ? 'Límite de ' + cap + ' MB/s entre las descargas activas.'
    : 'La cola usa todo el ancho de banda disponible.'
  if (apply) {
    trend.shift()
    trend.push(speed)
  }
  if (!q('.queue-settings').hidden || !historyBars[0].style.height) {
    historyBars.forEach((bar, i) => (bar.style.height = Math.max(2, (trend[i] / 30) * 100) + '%'))
  }
}
function advance() {
  started = true
  if (!timer) timer = window.setInterval(() => update(true), 250)
  update()
}
function pauseAll() {
  resumeOnView = false
  if (!timer && started && !files.some((f) => !f.paused && f.added && f.progress < 100)) return
  clearInterval(timer)
  timer = undefined
  for (const f of files) f.paused = true
  update()
}
run.addEventListener('click', () => {
  if (timer) return pauseAll()
  if (files.every((f) => !f.added || f.progress >= 100)) files.forEach((f) => (f.progress = 0))
  if (!files.some((f) => f.added && !f.paused && f.progress < 100))
    files.forEach((f) => (f.paused = false))
  advance()
})
function toggleFile(i: number) {
  const file = files[i]
  if (file.progress >= 100) {
    file.progress = 0
    file.paused = false
  } else file.paused = !file.paused
  advance()
}
rows.forEach((row, i) => {
  row.querySelector('button')!.onclick = () => toggleFile(i)
  consoleRows[i].querySelector('button')!.onclick = () => toggleFile(i)
})
const areaTitles = ['Descargas', 'Enlaces', 'Colas', 'Automatizaciones', 'Biblioteca', 'Ajustes']
const completed = new Set<string>()
function showLibrary() {
  byId('finished').textContent = completed.size
    ? [...completed].join('\n')
    : 'Todavía no hay descargas terminadas.'
}
byId('import-link').onclick = () => {
  stage('liquid', 0)
  byId('add-task').click()
}
let extract = false
byId('extract').onclick = () => {
  extract = !extract
  press(byId('extract'), extract)
  byId('extract').textContent = extract ? 'Desactivar extracción' : 'Activar extracción'
  byId('extraction-preview').textContent =
    (extract ? 'Regla activa' : 'Vista previa') + ' · DR4 Sessions · stems.zip → DR4 Sessions · stems/'
}
all('[data-density]').forEach(
  (option) =>
    (option.onclick = () => {
      all('[data-density]').forEach((b) => press(b, b === option))
      q('.jobs').classList.toggle('compact', option.dataset.density === 'compact')
    }),
)
const cliSearch = byId('cli-filter') as HTMLInputElement
function filterTerminal() {
  let count = 0
  consoleRows.forEach((row, i) => {
    row.hidden =
      !files[i].added || !files[i].name.toLowerCase().includes(cliSearch.value.trim().toLowerCase())
    if (!row.hidden) count++
  })
  byId('cli-result').textContent = count
    ? 'Descargas · ' + count + (count === 1 ? ' archivo' : ' archivos') + ' · Perfil local'
    : 'Ningún archivo coincide.'
}
cliSearch.oninput = filterTerminal
cliSearch.onkeydown = (e) => {
  if (e.key === 'Escape') {
    cliSearch.value = ''
    filterTerminal()
    cliSearch.blur()
  }
}
const search = byId('find-file').querySelector('input')!
function filter() {
  let found = 0
  rows.forEach((row, i) => {
    row.hidden = !files[i].added || !files[i].name.toLowerCase().includes(search.value.toLowerCase())
    if (!row.hidden) found++
  })
  byId('not-found').hidden = !!found
}
function area(i: number) {
  all('.side-item').forEach((button, n) => press(button, n === i))
  q('.queue-settings').hidden = i !== 2
  q('.jobs').hidden = i !== 0
  q('.jobs-head').hidden = i !== 0
  byId('find-file').hidden = true
  search.value = ''
  filter()
  const panel = q('.area-panel')
  panel.hidden = i === 0 || i === 2
  panel.querySelector('h3')!.textContent = areaTitles[i]
  all('[data-panel]').forEach((content) => (content.hidden = content.dataset.panel !== String(i)))
  if (i === 4) showLibrary()
  q('.catalogue').hidden = true
}
function showLiquid(n: number) {
  byId('cli').hidden = n !== 1
  if (n === 1) filterTerminal()
  byId('gui').hidden = n === 1
  press(terminal, n === 1)
  terminal.querySelector('span')!.textContent = n === 1 ? 'Ver ventana' : 'Ver terminal'
  area(n === 2 ? 2 : 0)
}
terminal.onclick = () => stage('liquid', byId('gui').hidden ? 0 : 1)
byId('to-jobs').onclick = () => stage('liquid', 0)
all('.side-item').forEach(
  (el, i) =>
    (el.onclick = () => {
      stage('liquid', i === 2 ? 2 : 0)
      area(i)
    }),
)
const commandSheet = byId('liquid-actions') as HTMLDialogElement
const query = commandSheet.querySelector('input')!
const choices = all('[data-command]')
const visibleChoices = () => choices.filter((el) => !el.hidden)
const normalize = (s: string) =>
  s
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
function filterCommands() {
  const term = normalize(query.value)
  choices.forEach(
    (el, i) => (el.hidden = (i === 2 && files[3].added) || !normalize(el.textContent!).includes(term)),
  )
  q('#liquid-actions p').hidden = !!visibleChoices().length
}
query.oninput = filterCommands
function palette() {
  query.value = ''
  filterCommands()
  commandSheet.showModal()
  query.focus()
}
byId('commands').onclick = palette
byId('cli-commands').onclick = palette
q('.command-search button').onclick = () => commandSheet.close()
choices.forEach(
  (button, i) =>
    (button.onclick = () => {
      commandSheet.close()
      if (i === 5) return openGuide(1)
      stage('liquid', i === 3 ? 1 : i === 4 ? 2 : 0)
      if (i === 1) byId('search-task').click()
      if (i === 2) byId('add-task').click()
    }),
)
commandSheet.onkeydown = (e) => {
  const visible = visibleChoices()
  if (!visible.length) return
  if (e.key === 'Enter' && document.activeElement === query) {
    e.preventDefault()
    visible[0].click()
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const pos = visible.indexOf(document.activeElement as HTMLElement)
    const next =
      e.key === 'ArrowUp' ? (pos > 0 ? pos - 1 : visible.length - 1) : (pos + 1) % visible.length
    visible[next].focus()
  }
}
document.addEventListener('keydown', (e) => {
  const tui = !byId('cli').hidden && document.activeElement?.tagName !== 'INPUT'
  const slash = tui && e.key === '/'
  if (!((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') && !(tui && e.key === ':') && !slash)
    return
  if (document.querySelector('dialog[open]')) return
  const r = q('.ui-liquid').getBoundingClientRect()
  if (r.top >= window.innerHeight * 0.8 || r.bottom <= window.innerHeight * 0.2) return
  e.preventDefault()
  if (slash) cliSearch.focus()
  else palette()
})
byId('add-task').onclick = () => {
  q('.catalogue').hidden = false
  byId('add-confirm').focus()
}
byId('add-close').onclick = () => {
  q('.catalogue').hidden = true
  byId('add-task').focus()
}
byId('add-confirm').onclick = () => {
  files[3].added = true
  files[3].paused = false
  consoleRows[3].hidden = false
  area(0)
  byId('add-task').hidden = true
  byId('inbox').textContent = 'Órbita.flac ya está en Descargas.'
  byId('import-link').hidden = true
  advance()
}
byId('search-task').onclick = () => {
  const box = byId('find-file')
  box.hidden = !box.hidden
  if (box.hidden) {
    search.value = ''
    filter()
  } else search.focus()
}
search.oninput = filter
search.onkeydown = (e) => {
  if (e.key === 'Escape') byId('search-task').click()
}
all('[data-cap]').forEach(
  (button) =>
    (button.onclick = () => {
      cap = Number(button.dataset.cap)
      all('[data-cap]').forEach((b) => press(b, b === button))
      if (!timer) run.click()
      update()
    }),
)
// Leaving the chapter freezes time without changing the visitor's per-file choices.
let resumeOnView = true
new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) {
      if (timer) {
        clearInterval(timer)
        timer = undefined
        resumeOnView = true
      }
      return
    }
    if (!resumeOnView || document.documentElement.classList.contains('static')) return
    resumeOnView = false
    advance()
  },
  { threshold: 0.18 },
).observe(q('.ui-liquid'))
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
  summary.textContent = 'Todavía no hay instaladores públicos en GitHub Releases.'
  if (offered.size)
    summary.textContent = 'Las descargas se sirven desde GitHub. Las versiones de prueba pueden cambiar.'
  if (listings.some((r) => r.status === 'rejected')) {
    summary.textContent = 'No se pudieron comprobar todas las descargas de GitHub.'
    retry.hidden = false
  }
}
const retry = document.querySelector<HTMLButtonElement>('#retry')!
retry.addEventListener('click', () => {
  retry.hidden = true
  document.querySelector('#download-info')!.textContent = 'Buscando versiones públicas…'
  document.querySelectorAll('[data-download]').forEach((el) => {
    el.replaceChildren()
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
        window.scrollTo({
          top: scrollY + rect.top + target,
          behavior: document.documentElement.classList.contains('static') ? 'instant' : 'smooth',
        })
      }
    }
    button?.setAttribute('aria-expanded', String(step.classList.contains('is-on')))
  }
}
const snapObserver = new MutationObserver(syncChapters)
for (const el of [snap, ...steps])
  snapObserver.observe(el, { attributes: true, attributeFilter: ['class'] })
syncChapters()

// Native scroll supplies a continuous position, and the buttons take over
// until the visitor crosses the next chapter boundary. No wheel interception.
function storyMotion() {
  const root = document.documentElement
  const motion = byId('motion')
  const prefers = window.matchMedia('(prefers-reduced-motion: reduce)')
  const rail = q('.progress'),
    hero = q('.hero')
  const sections = all('main>section,footer')
  const links = all('.nav__links a')
  const tones = ['#7bc7ff', '#ffc49c', '#45ebff', '#ffcd28', '#79e2bc', '#7bc7ff']
  const previous = new Map<HTMLElement, number>()
  let pending = false,
    current = -1
  const clamp = (n: number) => Math.max(0, Math.min(1, n))
  function paint() {
    pending = false
    const h = window.innerHeight
    const pos = window.scrollY
    const height = root.scrollHeight - h
    const calm = root.classList.contains('static')
    rail.style.transform = 'scaleX(' + clamp(pos / Math.max(1, height)) + ')'
    hero.style.setProperty('--exit', String(calm ? 0 : clamp(pos / h)))
    sections.forEach((element, i) => {
      const r = element.getBoundingClientRect()
      if (r.top <= h * 0.45 && r.bottom > h * 0.45 && i !== current) {
        current = i
        root.style.setProperty('--tone', tones[i])
        for (const a of links) {
          if (a.getAttribute('href') === '#' + element.id) a.setAttribute('aria-current', 'page')
          else a.removeAttribute('aria-current')
        }
      }
      if (r.bottom < 0 || r.top > h) return
      if (i > 0) {
        const crossing = clamp(1 - r.top / h)
        element.style.setProperty('--mix', String(calm ? 0 : Math.sin(crossing * Math.PI)))
        element.style.setProperty('--line-at', crossing * 124 - 12 + '%')
      }
      if (!element.classList.contains('chapter')) return
      const t = clamp(-r.top / Math.max(1, r.height - h))
      const entering = clamp(1 - r.top / h)
      const leaving = clamp(1 - r.bottom / h)
      element.style.setProperty('--intro', String(calm ? 1 : entering))
      element.style.setProperty('--outro', String(calm ? 0 : leaving))
      element.style.setProperty('--travel', String(calm ? 0 : t))
      if (calm || r.height < h * 1.7) return
      const n = t < 0.28 ? 0 : t < 0.68 ? 1 : 2
      if (previous.get(element) !== n) {
        previous.set(element, n)
        if (
          element.dataset.stage !== String(n) &&
          (!element.contains(document.activeElement) ||
            !document.activeElement?.matches(':focus-visible'))
        )
          stage(element.id, n)
      }
    })
  }
  const queue = () => {
    if (!pending) {
      pending = true
      window.requestAnimationFrame(paint)
    }
  }
  function setCalm(calm: boolean) {
    root.classList.toggle('static', calm)
    press(motion, calm)
    motion.setAttribute('aria-label', calm ? 'Activar animaciones' : 'Pausar animaciones')
    if (calm) pauseAll()
    previous.clear()
    queue()
  }
  motion.onclick = () => setCalm(!root.classList.contains('static'))
  prefers.addEventListener('change', () => setCalm(prefers.matches))
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', queue)
  window.addEventListener('pageshow', queue)
  setCalm(prefers.matches)
}
if (typeof window.matchMedia === 'function' && typeof window.requestAnimationFrame === 'function')
  storyMotion()

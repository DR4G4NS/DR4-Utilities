import { tracks } from './data'
export function connectAegis() {
  const byId = (id: string) => document.getElementById(id)!
  const q = (s: string) => document.querySelector<HTMLElement>(s)!
  const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)]
  const press = (el: HTMLElement, on: boolean) => el.setAttribute('aria-pressed', String(on))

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
    pad.style.setProperty('--px', x + '%')
    pad.style.setProperty('--py', y + '%')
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
  const desk = byId('sim-window')
  function showFiles(open: boolean) {
    desk.hidden = !open
    pad.setAttribute('aria-expanded', String(open))
    q('#pad small').textContent = open ? 'Toca para cerrar Música' : 'Toca para abrir Música'
  }
  pad.onclick = () => showFiles(!!desk.hidden)
  byId('close-window').onclick = () => showFiles(false)
  let sending = false,
    mobile = true
  const reverse = byId('reverse') as HTMLButtonElement
  reverse.onclick = () => {
    if (sending) return
    mobile = !mobile
    q('#reverse b').textContent = mobile ? 'PC → Android' : 'Android → PC'
    all('.file-swap > button').forEach((button) => button.classList.remove('saved'))
    q('.file-swap p').textContent =
      'Selecciona un archivo para copiarlo ' + (mobile ? 'al móvil.' : 'al PC.')
  }
  all('.file-swap > button').forEach(
    (button, i) =>
      (button.onclick = () => {
        if (sending) return
        sending = true
        reverse.disabled = true
        button.classList.remove('saved')
        button.classList.add('sending')
        q('.file-swap p').textContent = 'Simulando transferencia de ' + tracks[i].title
        setTimeout(() => {
          button.classList.remove('sending')
          button.classList.add('saved')
          sending = false
          reverse.disabled = false
          q('.file-swap p').textContent =
            tracks[i].title + ' llegó ' + (mobile ? 'al móvil' : 'al PC') + ' de la demo.'
        }, 1150)
      }),
  )
}

import { apps } from './data'
const id = (name: string) => document.getElementById(name)!
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)]
function open(name: string) {
  const panel = id(name) as HTMLDialogElement
  panel.showModal()
  panel.scrollTop = 0
}
function install() {
  const routeButtons = all('[data-route]')
  function route(n: number) {
    routeButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(n === i)))
    all('[data-route-info]').forEach((panel, i) => (panel.hidden = i !== n))
    all('#install-3 .install-files .binary').forEach((link) => {
      const mobile = link.dataset.platform === 'Android'
      link.parentElement!.hidden = (n === 1 && mobile) || (n === 2 && !mobile)
    })
  }
  routeButtons.forEach((b, i) => (b.onclick = () => route(i)))
  all('[data-get]').forEach(
    (button) =>
      (button.onclick = () => {
        if (button.dataset.get === '3') route(Number(id('aegislink').dataset.stage))
        open('install-' + button.dataset.get)
      }),
  )
  all('[data-digest]').forEach(
    (button) =>
      (button.onclick = async () => {
        const sha = button.dataset.digest!
        const status = button.closest('dialog')!.querySelector('.copy-status')!
        try {
          await navigator.clipboard.writeText(sha)
          status.textContent = 'SHA-256 copiado · ' + sha.slice(0, 12) + '…'
        } catch {
          status.textContent = 'SHA-256 · ' + sha
        }
      }),
  )
}
function formats() {
  const vault = id('private-folder') as HTMLInputElement
  const quality = [...document.querySelectorAll<HTMLInputElement>('#formats [name=quality]')]
  function preview() {
    const i = quality.findIndex((opt) => opt.checked)
    id('new-name').textContent = 'Sol de medianoche.' + ['mp4', 'mp4', 'm4a', 'mp3', 'jpg'][i]
    id('new-dest').textContent =
      (vault.checked ? 'Bóveda privada' : i < 2 ? 'Vídeos' : i < 4 ? 'Música' : 'Imágenes') +
      ' · ' +
      ['1080p', '720p', '128 kb/s', '192 kb/s', 'JPG'][i]
    id('demo-result').textContent = ''
  }
  id('formats').onchange = preview
  id('simulate-task').onclick = () => {
    id('demo-result').textContent =
      'En la cola de prueba · ' +
      id('new-name').textContent +
      ' · ' +
      id('new-dest').textContent +
      '. La demo no guarda archivos.'
  }
  preview()
}
function consoleKeys() {
  const cap = document.querySelector<HTMLElement>('.deck-caption')!
  const keys = all('.machine .switch')
  const art = document.querySelector<HTMLElement>('.hero__art')!
  let raf = 0
  art.onpointermove = (e) => {
    if (e.pointerType !== 'mouse' || document.documentElement.classList.contains('static')) return
    if (raf) cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      const { left, top, width, height } = art.getBoundingClientRect()
      const x = (e.clientX - left) / width,
        y = (e.clientY - top) / height
      art.style.setProperty('--pitch', (0.5 - y) * 10 + 'deg')
      art.style.setProperty('--yaw', (x - 0.5) * 12 + 'deg')
      art.style.setProperty('--hot-x', x * 100 + '%')
      art.style.setProperty('--hot-y', y * 100 + '%')
      raf = 0
    })
  }
  art.onpointerleave = () => {
    cancelAnimationFrame(raf)
    art.style.removeProperty('--pitch')
    art.style.removeProperty('--yaw')
  }
  const tasks = ['Reproducir y mezclar', 'Organizar la cola', 'Elegir un formato', 'Conectar móvil y PC']
  keys.forEach((key, i) => {
    const show = () => {
      cap.querySelector('span')!.textContent = apps[i].name
      cap.querySelector('strong')!.textContent = tasks[i]
      cap.style.setProperty('--accent', key.style.getPropertyValue('--light'))
      art.style.setProperty('--active-key', key.style.getPropertyValue('--light'))
      cap.classList.add('visible')
    }
    const hide = () => {
      cap.classList.remove('visible')
      art.style.removeProperty('--active-key')
    }
    key.addEventListener('focus', show)
    key.addEventListener('blur', hide)
    key.addEventListener('pointerenter', show)
    key.addEventListener('pointerleave', hide)
    key.onkeydown = (e) => {
      const destination: Record<string, number> = {
        ArrowUp: 0,
        ArrowDown: 3,
        ArrowRight: 2,
        ArrowLeft: 1,
      }
      if (e.key in destination) {
        e.preventDefault()
        keys[destination[e.key]].focus()
      }
    }
  })
}
export function attachInteractions() {
  install()
  formats()
  consoleKeys()
  all('[data-panel-open]').forEach((button) => (button.onclick = () => open(button.dataset.panelOpen!)))
  all('#explorer a').forEach((a) => (a.onclick = () => (id('explorer') as HTMLDialogElement).close()))
  id('r-more').setAttribute('aria-haspopup', 'dialog')
  id('r-more').onclick = () => open('equalizer')
  all('[data-desktop]').forEach(
    (button) =>
      (button.onclick = () => {
        const ui = document.querySelector<HTMLElement>('.ui-liquid')!
        const os = button.dataset.desktop!
        all('[data-desktop]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
        ui.dataset.os = os
        ui.setAttribute('aria-label', 'Liquid en ' + os + ', demostración')
        ui.querySelector('.prompt > span')!.textContent =
          os === 'Linux' ? '❯ ./bin/liquid tui' : '❯ .\\liquid.exe tui'
        ui.querySelector('.win-footer > span')!.lastChild!.textContent =
          os === 'Linux' ? 'Servicio local · Linux' : 'Servicio local'
      }),
  )
}

import { equalizer } from './equalizer'
import { tracks } from './data'

// Short, original arrangements. The audio stays local and starts only from a user gesture.
export function makeLoop(ctx: AudioContext, index: number) {
  const { bpm, bass } = tracks[index]
  const beat = 60 / bpm
  const rate = 32000
  const buffer = ctx.createBuffer(1, Math.round(beat * 32 * rate), rate)
  const signal = buffer.getChannelData(0)
  const end = signal.length
  const pitch = (key: number) => 440 * Math.pow(2, (key - 69) / 12)
  function note(
    start: number,
    duration: number,
    key: number,
    gain: number,
    decay: number,
    attack: number,
  ) {
    const first = Math.floor(start * rate * beat),
      omega = 2 * Math.PI * pitch(key)
    const time = beat * duration
    for (let i = 0; i < time * rate; i++) {
      const t = i / rate
      const phase = t * omega
      const env = Math.min(1, t / attack, (time - t) / 0.09) * Math.exp(-decay * t)
      signal[(first + i) % end] +=
        gain * env * (Math.sin(phase) + 0.16 * Math.sin(phase * 2.002) + 0.085 * Math.sin(phase * 3))
    }
  }
  const shape = [
    [0, 3, 7, 10],
    [0, 4, 7, 11],
    [0, 4, 7, 14],
    [0, 4, 7, 12],
  ]
  for (let bar = 0; bar < 8; bar++) {
    const key = bass[bar % 4]
    const chord = shape[(bar + index) % 4]
    const offset = bar * 4
    note(offset, 3.85, key - 12, 0.19, 0.54, 0.016)
    for (const v of chord) note(offset, 4.7, key + 12 + v, 0.048, 0.34, 0.25)
    for (const [j, step] of [0, 1.5, 2.5, 3, 3.5].entries()) {
      const mel = key + 12 + chord[(bar + j + index) % 4] + (j % 2 ? 12 : 0)
      note(offset + step, 1.9, mel, 0.105, 3, 0.012)
      note(offset + step + 0.75, 1.6, mel, 0.037, 3.4, 0.015)
    }
    for (let j = 0; j < 4; j++) {
      const kick = Math.round((offset + j) * beat * rate)
      for (let i = 0; i < rate * 0.35; i++) {
        const t = i / rate
        signal[kick + i] +=
          0.18 * Math.sin(2 * Math.PI * (48 * t + 1.65 * (1 - Math.exp(-42 * t)))) * Math.exp(-19 * t)
        const hat = kick + i + Math.round((beat * rate) / 2)
        signal[hat % end] += 0.033 * Math.sin(i * i * 1.85) * Math.exp(-65 * t)
      }
    }
  }
  for (let i = 0; i < end; i++) signal[i] *= Math.min(1, i / 500, (end - i) / 1900)
  return buffer
}

export function connectPlayer() {
  const id = (name: string) => document.getElementById(name)!
  const play = id('play')
  const input = equalizer()
  const eqButton = id('eq-play')
  const eqLabel = eqButton.querySelector('span')!
  eqButton.onclick = () => play.click()
  id('eq-next').onclick = () => id('next').click()
  const pane = document.querySelector<HTMLElement>('.player')!
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-track]')
  const seek = id('seek') as HTMLInputElement
  let ctx: AudioContext | undefined, source: AudioBufferSourceNode | undefined
  let selected = 0,
    position = 0,
    start = 0,
    raf = 0
  let inView = true
  const mini = id('mini')
  function syncMini() {
    mini.hidden = inView || !source
    id('mini-title').textContent = tracks[selected].title
  }
  id('mini-next').onclick = () => change(1)
  id('mini-pause').onclick = () => {
    stop()
    document.querySelector<HTMLElement>('.nav__logo')!.focus({ preventScroll: true })
  }
  const favorites = new Set<number>()
  const order = tracks.map((_, i) => i)
  const meter = [...pane.querySelectorAll<HTMLElement>('.spectrum i,.r-film i')]
  let analyser: AnalyserNode | undefined, filter: BiquadFilterNode | undefined
  const levels = new Uint8Array(512)
  const cutoff: Record<string, number> = { Máx: 19000, Auto: 15000, Alta: 10000, Ahorro: 3600 }
  let lastSample = 0
  function meterFrame() {
    if (
      !analyser ||
      !ctx ||
      ctx.currentTime - lastSample < 0.045 ||
      document.documentElement.classList.contains('static')
    )
      return
    analyser.getByteFrequencyData(levels)
    lastSample = ctx.currentTime
    meter.forEach((el, i) => {
      const bin = i < 82 ? Math.abs(40 - i) : i - 82
      const gain = levels[Math.round(2 ** (bin / 6))] / 255
      el.style.scale = `1 ${0.12 + gain * 1.35}`
    })
  }
  let repeat = false,
    shuffle = false
  let statusTimer: ReturnType<typeof setTimeout>, sleepTimer: ReturnType<typeof setTimeout> | undefined
  function tip(message: string) {
    const note = pane.querySelector<HTMLElement>('.notice')!
    note.textContent = message
    note.hidden = false
    clearTimeout(statusTimer)
    statusTimer = setTimeout(() => (note.hidden = true), 1700)
  }
  function change(step: number) {
    const from = order.indexOf(selected)
    const jump = shuffle ? 1 + Math.floor(Math.random() * (order.length - 1)) : step
    select(order[(from + jump + order.length) % order.length], !!source)
  }
  const cache = new Map<number, AudioBuffer>()
  const duration = () => (32 * 60) / tracks[selected].bpm
  const format = (t: number) => '0:' + Math.floor(t).toString().padStart(2, '0')
  function render() {
    if (source && ctx) position = Math.min(duration(), ctx.currentTime - start)
    seek.value = String(position)
    seek.style.setProperty('--played', (position / duration()) * 100 + '%')
    id('elapsed').textContent = format(position)
    id('duration').textContent = format(duration())
    if (play.classList.contains('on') !== !!source) {
      syncMini()
      eqLabel.textContent = source ? 'Pausar' : 'Escuchar'
      eqButton.classList.toggle('on', !!source)
    }
    play.classList.toggle('on', !!source)
    pane.classList.toggle('is-playing', !!source)
    play.setAttribute('aria-label', source ? 'Pausar canción' : 'Reproducir canción')
    if (source) {
      meterFrame()
      raf = requestAnimationFrame(render)
    } else meter.forEach((el) => el.style.removeProperty('scale'))
  }
  function stop() {
    cancelAnimationFrame(raf)
    if (!source) return
    source.onended = null
    source.stop()
    source.disconnect()
    source = undefined
    render()
  }
  function startSong() {
    stop()
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    if (!cache.has(selected)) cache.set(selected, makeLoop(ctx, selected))
    source = ctx.createBufferSource()
    source.buffer = cache.get(selected)!
    if (!filter || !analyser) {
      filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = cutoff[id('quality').textContent!]
      analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.58
      filter.connect(analyser)
      analyser.connect(ctx.destination)
    }
    source.connect(input(ctx, filter))
    if (position >= duration()) position = 0
    start = ctx.currentTime - position
    source.onended = () => {
      position = 0
      stop()
      if (repeat) startSong()
      else if (shuffle)
        select(
          order[
            (order.indexOf(selected) + 1 + Math.floor(Math.random() * (order.length - 1))) % order.length
          ],
          true,
        )
      else if (order.indexOf(selected) < order.length - 1)
        select(order[order.indexOf(selected) + 1], true)
    }
    source.start(0, position)
    render()
  }
  function select(index: number, autoplay: boolean) {
    stop()
    selected = (index + tracks.length) % tracks.length
    position = 0
    seek.max = String(duration())
    const track = tracks[selected]
    id('playing').textContent = track.title
    id('jam-track').textContent = track.title
    id('eq-track').textContent = track.title
    pane.dataset.art = track.art
    id('favorite').setAttribute('aria-pressed', String(favorites.has(selected)))
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)))
    if (autoplay) startSong()
    else render()
  }
  const toggle = () => (source ? stop() : startSong())
  play.addEventListener('click', toggle)
  id('previous').addEventListener('click', () => change(-1))
  id('next').addEventListener('click', () => change(1))
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => (i === selected ? toggle() : select(i, true))),
  )
  id('favorite').onclick = () => {
    if (favorites.has(selected)) favorites.delete(selected)
    else favorites.add(selected)
    id('favorite').setAttribute('aria-pressed', String(favorites.has(selected)))
    tip(favorites.has(selected) ? 'Añadida a favoritos' : 'Quitada de favoritos')
  }
  id('repeat').onclick = () => {
    repeat = !repeat
    id('repeat').setAttribute('aria-pressed', String(repeat))
    tip(repeat ? 'Repetir esta pista' : 'Repetición desactivada')
  }
  id('shuffle').onclick = () => {
    shuffle = !shuffle
    id('shuffle').setAttribute('aria-pressed', String(shuffle))
    tip(shuffle ? 'Orden aleatorio' : 'Orden de la cola')
  }
  id('quality').onclick = () => {
    const opts = ['Máx', 'Auto', 'Alta', 'Ahorro']
    const quality = id('quality')
    quality.textContent = opts[(opts.indexOf(quality.textContent!) + 1) % opts.length]
    if (filter && ctx)
      filter.frequency.setTargetAtTime(cutoff[quality.textContent!], ctx.currentTime, 0.03)
    tip('Calidad en la demo · ' + quality.textContent)
  }
  id('timer').onclick = () => {
    if (sleepTimer) {
      clearTimeout(sleepTimer)
      sleepTimer = undefined
      tip('Temporizador cancelado')
    } else {
      sleepTimer = setTimeout(() => {
        stop()
        sleepTimer = undefined
        id('timer').setAttribute('aria-pressed', 'false')
      }, 15000)
      tip('La demo se pausará en 15 s')
    }
    id('timer').setAttribute('aria-pressed', String(!!sleepTimer))
  }
  document.querySelectorAll<HTMLButtonElement>('[data-later]').forEach((button, i) => {
    button.onclick = () => {
      order.push(...order.splice(order.indexOf(i), 1))
      const row = button.closest('[data-song]')!
      row.parentElement!.append(row)
      id('queue-note').textContent = tracks[i].title + ' pasa al final de la cola.'
    }
  })
  seek.addEventListener('input', () => {
    const next = Number(seek.value)
    const resume = !!source
    stop()
    position = next
    resume ? startSong() : render()
  })
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.45
      syncMini()
    },
    { threshold: 0.45 },
  ).observe(pane)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  id('eq-track').textContent = tracks[0].title
  render()
}

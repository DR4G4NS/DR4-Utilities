import { tracks } from './data'

// Short, original arrangements. The audio stays local and starts only from a user gesture.
export function makeLoop(ctx: AudioContext, index: number) {
  const { bpm, bass } = tracks[index]
  const beat = 60 / bpm
  const rate = 24000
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
  const pane = document.querySelector<HTMLElement>('.player')!
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-track]')
  const seek = id('seek') as HTMLInputElement
  let ctx: AudioContext | undefined, source: AudioBufferSourceNode | undefined
  let selected = 0,
    position = 0,
    start = 0,
    raf = 0
  const cache = new Map<number, AudioBuffer>()
  const duration = () => (32 * 60) / tracks[selected].bpm
  const format = (t: number) => '0:' + Math.floor(t).toString().padStart(2, '0')
  function render() {
    if (source && ctx) position = Math.min(duration(), ctx.currentTime - start)
    seek.value = String(position)
    seek.style.setProperty('--played', (position / duration()) * 100 + '%')
    id('elapsed').textContent = format(position)
    id('duration').textContent = format(duration())
    play.classList.toggle('on', !!source)
    pane.classList.toggle('is-playing', !!source)
    play.setAttribute('aria-label', source ? 'Pausar canción' : 'Reproducir canción')
    if (source) raf = requestAnimationFrame(render)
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
    source.connect(ctx.destination)
    if (position >= duration()) position = 0
    start = ctx.currentTime - position
    source.onended = () => {
      position = 0
      stop()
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
    pane.dataset.art = track.art
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)))
    if (autoplay) startSong()
    else render()
  }
  const toggle = () => (source ? stop() : startSong())
  play.addEventListener('click', toggle)
  id('previous').addEventListener('click', () => select(selected - 1, !!source))
  id('next').addEventListener('click', () => select(selected + 1, !!source))
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => (i === selected ? toggle() : select(i, true))),
  )
  seek.addEventListener('input', () => {
    const next = Number(seek.value)
    const resume = !!source
    stop()
    position = next
    resume ? startSong() : render()
  })
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop()
  }).observe(pane)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  render()
}

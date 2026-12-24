// One filter chain per player. Apply edits even if playback hasn't started yet.
export function equalizer() {
  const controls = [...document.querySelectorAll<HTMLInputElement>('[data-hz]')]
  const presets = [...document.querySelectorAll<HTMLButtonElement>('[data-preset]')]
  const values = [
    [0, 0, 0, 0, 0],
    [6, 3, 0, -1, 1],
    [-3, -1, 4, 3, 0],
    [-1, 0, 1, 4, 5],
  ]
  let filters: BiquadFilterNode[] = []
  function adjust() {
    controls.forEach((field, i) => {
      const gain = Number(field.value)
      const label = (gain > 0 ? '+' : '') + gain + ' dB'
      field.parentElement!.querySelector('output')!.textContent = label
      field.setAttribute('aria-valuetext', label)
      const filter = filters[i]
      if (filter) filter.gain.setTargetAtTime(gain, filter.context.currentTime, 0.03)
    })
    presets.forEach((button, i) =>
      button.setAttribute(
        'aria-pressed',
        String(controls.every((c, j) => Number(c.value) === values[i][j])),
      ),
    )
  }
  presets.forEach(
    (button, i) =>
      (button.onclick = () => {
        controls.forEach((c, j) => (c.value = String(values[i][j])))
        adjust()
      }),
  )
  controls.forEach((c) => (c.oninput = adjust))
  adjust()
  return function input(ctx: AudioContext, output: AudioNode) {
    if (filters.length) return filters[0]
    filters = controls.map((field, i) => {
      const filter = ctx.createBiquadFilter()
      filter.type = i === 0 ? 'lowshelf' : i === controls.length - 1 ? 'highshelf' : 'peaking'
      filter.frequency.value = Number(field.dataset.hz)
      filter.gain.value = Number(field.value)
      return filter
    })
    filters.forEach((filter, i) => filter.connect(filters[i + 1] ?? output))
    return filters[0]
  }
}

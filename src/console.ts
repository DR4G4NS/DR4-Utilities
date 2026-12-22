import { apps } from './data'

// All surfaces share a projection. The top of each switch moves separately
// from its socket, so keyboard focus and a finger press light up the same part.
const face = 'M-26 -95Q0 -110 26 -95L162 -18Q194 0 162 18L26 95Q0 110 -26 95L-162 18Q-194 0 -162 -18Z'
const wall =
  'M-178 0Q-178 9 -162 18L-26 95Q0 110 26 95L162 18Q178 9 178 0V38Q178 47 162 56L26 133Q0 148 -26 133L-162 56Q-178 47 -178 38Z'
const edge = 'M-178 0Q-178 9 -162 18L-26 95Q0 110 26 95L162 18Q178 9 178 0'
const lights = ['#6899ff', '#21ceff', '#ffc23c', '#30f3bd']
const stops = (colors: string[]) =>
  colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')
const matrix = 'matrix(.85 .48 -.85 .48 0 0)'
function boardKey(i: number, x: number, y: number) {
  const a = apps[i]
  const color = lights[i]
  const size = [112, 112, 92, 116][i]
  return `<g transform="translate(${x} ${y})">
    <path d="${face}" transform="translate(0 53) scale(1.06)" fill="#020611" stroke="#435678" stroke-width="1.3"/>
    <path d="${face}" transform="translate(0 49)" fill="${color}" opacity=".64" filter="url(#spill)"/>
    <path d="${face}" transform="translate(0 49)" fill="#030919" stroke="${color}" stroke-width="3"/>
    <a href="#${a.id}" aria-label="Ver ${a.name}" class="switch s${i}" style="--light:${color};--delay:${i * 0.12}s">
      <g class="spring">
        <path d="${face}" transform="translate(0 39)" fill="#070d18"/>
        <path d="${wall}" fill="url(#rim)"/>
        <path d="${edge}" transform="translate(0 36)" stroke="${color}" opacity=".85" stroke-width="2.7" fill="none"/>
        <path d="${edge}" transform="translate(0 33)" stroke="#080f18" stroke-width="5" fill="none"/>
        <path d="${edge}" transform="translate(0 28)" stroke="#92b4d7" opacity=".25" stroke-width="1" fill="none"/>
        <path d="${edge}" transform="translate(0 7)" stroke="#050812" stroke-width="4" fill="none"/>
        <path d="${edge}" transform="translate(0 5)" stroke="#cdecff" opacity=".48" stroke-width=".9" fill="none"/>
        <path d="${edge}" transform="translate(0 12)" stroke="${color}" stroke-width="1" opacity=".45" fill="none"/>
        <g transform="matrix(.85 .48 0 1 -140 51)">${Array.from({ length: 9 }, (_, n) => `<rect x="${n * 6}" y="-5" width="2.5" height="10" rx="1.2" fill="#01030c" stroke="#73819c" stroke-width=".45"/>`).join('')}</g>
        <g transform="matrix(.85 -.48 0 1 115 56)">
          <rect x="-22" y="-6" width="44" height="8" rx="4" fill="#030712" stroke="#526486"/>
          <rect x="-18" y="-4" width="36" height="3.5" rx="2" fill="${color}"/>
          <rect x="-18" y="-4" width="36" height="3.5" rx="2" fill="${color}" filter="url(#glow)"/>
        </g>
        <path d="${face}" fill="url(#glass)" stroke="url(#bevel)" stroke-width="2.5" class="surface"/>
        <path d="${face}" transform="scale(.956)" fill="url(#face${i})" stroke="#a4d9ff" stroke-opacity=".3"/>
        <path d="${face}" transform="scale(.91)" opacity=".53" fill="none" stroke="${color}" stroke-width="1.4" stroke-dasharray="48 124"/>
        <path d="${face}" transform="scale(.89)" fill="none" stroke="#8eafcd" stroke-width="2" stroke-dasharray="1 7" opacity=".28"/>
        <g transform="${matrix}">
          <g class="keyshine">
            <image href="apps/${a.icon}" x="${-size / 2}" y="${-size / 2 - 8}" width="${size}" height="${size}" opacity=".72" filter="url(#glow)"/>
            <image href="apps/${a.icon}" x="${-size / 2}" y="${-size / 2 - 8}" width="${size}" height="${size}"/>
          </g>
          <text x="0" y="71" font-size="18" text-anchor="middle" fill="#e8f2ff" font-weight="600">${a.name}</text>
        </g>
      </g>
    </a>
  </g>`
}
export function consoleArt() {
  const circuits = Array.from(
    { length: 4 },
    (_, axis) => `<g transform="rotate(${90 * axis})">
    ${Array.from({ length: 16 }, (_, j) => {
      const d = 50 + ((j * 53) % 135),
        b = j < 8 ? -1 : 1,
        e = (j - 7.5) * 12
      const line = `M${e} 190v${d}l${b * 66} 66v${75 + (j % 5) * 44}`
      return `<path d="${line}" stroke-width="1" stroke="#79baff" opacity="${0.1 + (j % 5) * 0.04}"/>
      ${j % 3 === 0 ? `<path d="${line}" class="signal" style="--delay:-${axis + j * 0.39}s" stroke="#83ceff" stroke-width="1.9"/>` : ''}
      <circle cx="${e + b * 66}" cy="${331 + d + (j % 5) * 44}" r="3" stroke="#96ceff" opacity=".48"/>`
    }).join('')}</g>`,
  ).join('')
  return `<svg class="deck" viewBox="-425 -320 850 690" role="group" aria-label="Selector de aplicaciones" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="rim">${stops(['#55759c', '#1e2c46', '#1b304d', '#526b8b', '#0b1626', '#081527', '#05132a', '#2e425f', '#08101c'])}</linearGradient>
      <linearGradient id="glass" x2=".8" y2="1">${stops(['#586e8a', '#293853', '#162840', '#101927', '#101521'])}</linearGradient>
      <linearGradient id="bevel" x1="0" x2=".88" y1=".25" y2=".75">${stops(['#eff9ff', '#7290ba', '#ceeaff', '#394e6e', '#9cbbdf', '#334361'])}</linearGradient>
      ${lights.map((color, i) => `<radialGradient id="face${i}" cx="50%" cy="56%" r="72%"><stop stop-color="${color}" stop-opacity=".22"/><stop offset=".58" stop-color="#09131e" stop-opacity=".64"/><stop offset="1" stop-color="#020814" stop-opacity=".32"/></radialGradient>`).join('')}
      <filter id="glow" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="spill" x="-50%" y="-60%" width="200%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
    </defs>
    <g aria-hidden="true" class="wires" transform="translate(0 94)"><g transform="${matrix}" fill="none">
      <path d="M-300 -300H300V300H-300Z" stroke="#a8d8ff" opacity=".2" stroke-dasharray="4 10"/>
      ${circuits}
    </g></g>
    <g class="rack">
      <g transform="translate(0 9) scale(2.21 2.21)">
        <path d="${face}" transform="translate(0 28)" fill="#071126" stroke="#178bea" filter="url(#spill)" stroke-width="12" opacity=".8"/>
        <path d="${wall}" transform="scale(1 .99)" fill="url(#rim)"/>
        <path d="${edge}" transform="translate(0 32)" fill="none" stroke="#162339" stroke-width="6"/>
        <path d="${edge}" transform="translate(0 33)" fill="none" stroke="#4196fa" stroke-width="1.2"/>
        <path d="${edge}" transform="translate(0 18)" fill="none" stroke="#070d16" stroke-width="10"/>
        <path d="${edge}" transform="translate(0 15)" fill="none" stroke="#519df0" stroke-width="1.1"/>
        <path d="${edge}" transform="translate(0 13)" fill="none" stroke="#d4edff" stroke-width=".45"/>
        <path d="${edge}" transform="translate(0 6)" fill="none" stroke="#768aac" stroke-width=".45"/>
        <path d="${face}" fill="url(#glass)" stroke="url(#bevel)" stroke-width=".9"/>
        <path d="${face}" transform="scale(.982)" fill="#101a28" stroke="#6c84a8" stroke-width=".4"/>
      </g>
      ${boardKey(0, 0, -152)}${boardKey(1, -189, -43)}${boardKey(2, 189, -43)}${boardKey(3, 0, 66)}
    </g>
  </svg>`
}

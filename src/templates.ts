import { readFileSync } from 'node:fs'
import { apps, tracks, transfers } from './data'

export function icon(name: string) {
  const svg = readFileSync(`node_modules/lucide-static/icons/${name}.svg`, 'utf8')
  return svg
    .slice(svg.indexOf('<svg'))
    .replace('<svg', '<svg aria-hidden="true"')
    .replace(/\s+/g, ' ')
    .trim()
}
export function appIcon(index: number) {
  const app = apps[index]
  return `<img class="app-icon" loading="lazy" src="apps/${app.icon}" data-source="client" data-subject="${app.name}" width="48" height="48" alt="">`
}
export function appTitle(i: number) {
  return `<h2 id="title-${apps[i].id}" class="app-title">${appIcon(i)}${apps[i].name}</h2>`
}
export function jump(i: number, text: string) {
  return `<a class="link next" href="#${apps[i].id}">${text} ${icon('arrow-down')}</a>`
}
export function statusBar() {
  return `<div class="statusbar" aria-hidden="true"><b>9:41</b><i></i><span>${icon('signal')}${icon('wifi')}${icon('battery-full')}</span></div>`
}
export function cover(art: string, placement: 'intro' | 'player' | 'mirror') {
  const sizes = {
    intro: '(max-width: 639px) 48vw, (max-width: 1023px) 34vw, min(20vw, 300px)',
    player: '(max-width: 639px) 49vw, (max-width: 1023px) 38vw, min(27vw, 380px)',
    mirror: '(max-width: 639px) 25vw, (max-width: 1023px) 30vw, min(14vw, 210px)',
  }
  return `<span class="cover ${art}" aria-hidden="true">${art === 'sol' ? `<img src="media/sol.webp" srcset="media/sol-360.webp 360w, media/sol.webp 768w" sizes="${sizes[placement]}" alt="" width="768" height="768" data-source="illustration" data-subject="Sol de medianoche" ${placement === 'intro' ? 'fetchpriority="high"' : 'loading="lazy"'}>` : ''}</span>`
}
export function phone(type: string, inner: string) {
  return `<div class="device ${type}"><div class="display">${statusBar()}${inner}<i class="gesture"></i></div></div>`
}
export function previewPlayer(placement: 'intro' | 'mirror' = 'intro') {
  return phone(
    'music',
    `<div class="player-head">${icon('chevron-down')}<span>Reproduciendo</span>${icon('ellipsis-vertical')}</div>
    <div class="player-tabs"><b>Portada</b><span>Letras</span><span>Vídeo</span></div>
    ${cover('sol', placement)}
    <div class="track-name">Sol de medianoche</div><small>DR4 Sessions</small>
    <div class="track-time"></div><div class="play-controls">${icon('skip-back')}${icon('play')}${icon('skip-forward')}</div>`,
  )
}
export function snapPhone(placement: 'intro' | 'mirror' = 'intro') {
  return phone(
    'sealer',
    `<img ${placement === 'mirror' ? 'loading="lazy"' : ''} src="media/snap-portada.png" srcset="media/snap-portada-270.png 270w, media/snap-portada.png 540w" sizes="(max-width: 639px) 38vw, (max-width: 1023px) 32vw, min(21vw, 300px)" width="540" height="1104" alt="" data-source="client" data-subject="SnapSeal">`,
  )
}
export function aegisPhone() {
  const row = (
    device: string,
    name: string,
    status: string,
  ) => `<div class="pc-item"><i>${icon(device)}</i>
     <span>${name}<small class="${status === 'En línea' ? 'online' : ''}">● &nbsp;${status}</small></span>${icon('chevron-right')}</div>`
  return phone(
    'remote',
    `<div class="remote-head">${appIcon(3)}Aegis ${icon('settings')}</div>
    <div class="remote-label"><span>TUS EQUIPOS</span><span>En línea · 1 de 2</span></div>
    ${row('monitor', 'PC de escritorio', 'En línea')}${row('laptop', 'Portátil', 'Sin conexión')}
    <div class="remote-pair">${icon('qr-code')}Vincular un equipo</div>`,
  )
}

export function player() {
  return `<div class="player ui" role="group" aria-label="Reproductor de demostración">
    <div class="record"><div class="vinyl"><i></i></div>
      <div class="sleeve" aria-hidden="true">${tracks.map((t) => cover(t.art, 'player')).join('')}</div>
    </div>
    <div class="player-copy"><span aria-live="polite" id="playing">${tracks[0].title}</span><small>DR4 Sessions</small></div>
    <div class="seek"><label id="elapsed" for="seek">0:00</label><input id="seek" type="range" min="0" max="20" step=".05" value="0" aria-label="Posición de la canción"><span id="duration">0:20</span></div>
    <div class="controls">
      <button id="previous" aria-label="Canción anterior">${icon('skip-back')}</button>
      <button id="play" aria-label="Reproducir canción">${icon('play')}${icon('pause')}</button>
      <button id="next" aria-label="Siguiente canción">${icon('skip-forward')}</button>
    </div>
  </div>`
}

export function desktop() {
  const sections = [
    ['download', 'Descargas'],
    ['link', 'Enlaces'],
    ['list-ordered', 'Colas'],
    ['zap', 'Automatizaciones'],
    ['library', 'Biblioteca'],
    ['settings', 'Ajustes'],
  ]
  const rows = transfers
    .map(
      (
        file,
        i,
      ) => `<div class="transfer" data-file="${i}" data-kind="${file.kind}" data-state="${i === 3 ? 'done' : i === 2 ? 'paused' : 'active'}">
    <div class="file-icon">${icon(file.icon)}</div>
    <div class="file"><strong>${file.name}</strong><small>${file.size} MB</small></div>
    <div class="file-progress"><div><i style="width:${file.progress}%"></i></div><span>${file.progress}%</span></div>
    <div class="file-state">${i === 3 ? 'Completado' : i === 2 ? 'En pausa' : file.speed + ' MB/s'}</div>
    ${i === 3 ? `<span class="complete">${icon('check')}</span>` : `<button aria-label="${i === 2 ? 'Reanudar' : 'Pausar'} ${file.name}">${icon('play')}${icon('pause')}${icon('rotate-ccw')}</button>`}
    </div>`,
    )
    .join('')
  return `<div class="ui ui-liquid fill" role="group" aria-label="Cola de descargas de demostración">
    <div class="win-head"><span>${appIcon(1)} Liquid</span>
      <button id="terminal" aria-pressed="false" aria-controls="gui cli">${icon('terminal')}${icon('panels-top-left')}<span>Ver terminal</span></button>
      <div aria-hidden="true">${icon('minus')}${icon('square')}${icon('x')}</div>
    </div>
    <div class="window" id="gui">
      <aside class="app__pane app__pane--list" aria-hidden="true">
        ${sections.map(([glyph, label]) => `<div>${icon(glyph)} ${label}</div>`).join('')}
      </aside>
      <div class="app__pane app__pane--open">
        <div class="transfer-head"><b>Descargas</b><span>${icon('arrow-down-to-line')}<span id="speed">24,6 MB/s</span></span></div>
        <div class="transfer-labels"><span>Archivo</span><span>Progreso</span><span>Estado</span></div>
        ${rows}
      </div>
    </div>
    <div class="console" id="cli" hidden>
      <div class="prompt"><span>❯</span> liquid jobs list</div>
      <div class="cli-labels"><span>Archivo</span><span>Progreso</span><span>Estado</span></div>
      ${transfers.map((file, i) => `<div class="cli-item"><span>${file.name}</span><span class="cli-meter"></span>${i === 3 ? '<span>Listo</span>' : `<button data-toggle-file="${i}" aria-label="${i === 2 ? 'Reanudar' : 'Pausar'} ${file.name}">${i === 2 ? 'Reanudar' : 'Pausar'}</button>`}</div>`).join('')}
    </div>
    <div class="win-footer"><span>${icon('circle-check')} Servicio local</span><span id="active-files" role="status">2 activas</span></div>
  </div>`
}

export function snapshots() {
  return [
    [
      'Abre un enlace',
      'Comparte un vídeo desde otra app de Android o pega la dirección en SnapSeal.',
      'portada',
      'Buscador y accesos de SnapSeal',
    ],
    [
      'Elige el formato',
      'Guarda solo el audio o elige una de las resoluciones que ofrece el vídeo.',
      'formatos-youtube',
      'Selección de audio y vídeo en SnapSeal',
    ],
    [
      'Descarga en lote',
      'Selecciona varios vídeos y fija un límite de calidad para todos de una vez.',
      'lotes',
      'Límite de calidad del lote en SnapSeal',
    ],
  ]
    .map(
      ([title, body, img, alt], i) => `<li class="mo-pc__step">
    <h3><span>0${i + 1}</span> ${title}</h3>
    <p>${body}</p>
    <figure class="mo-pc__visual snap-${i}">
      <div class="snap-crop"><img loading="lazy" src="media/snap-${img}.png" width="540" height="1104" data-source="client" data-subject="${alt}" alt="${alt}"></div>
    </figure></li>`,
    )
    .join('')
}

export function remoteDemo() {
  return `<div id="remote-views" class="frame span-6 demo-stage remote-stage">
    <div id="from-pc" class="remote-view" role="img" aria-label="Dos dispositivos Android en la ventana de Aegis para Windows">
      <div class="aegis-win ui">
        <div class="win-head"><span>${appIcon(3)} Aegis</span><div>${icon('minus')}${icon('square')}${icon('x')}</div></div>
        <div class="mirrors">
          <div><span>${icon('smartphone')} Android 01</span>${previewPlayer('mirror')}</div>
          <div><span>${icon('smartphone')} Android 02</span>${snapPhone('mirror')}</div>
        </div>
      </div>
    </div>
    <div id="from-mobile" class="remote-view ui" role="img" aria-label="Lista de equipos vinculados en Android" hidden>${aegisPhone()}</div>
  </div>`
}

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
export function statusBar() {
  return `<div class="statusbar" aria-hidden="true"><b>9:41</b><i></i><span>${icon('signal')}${icon('wifi')}${icon('battery-full')}</span></div>`
}
export function cover(art: string, placement: 'player' | 'mirror') {
  const sizes = {
    player: '(max-width: 639px) 49vw, (max-width: 1023px) 38vw, min(27vw, 380px)',
    mirror: '(max-width: 639px) 25vw, (max-width: 1023px) 30vw, min(14vw, 210px)',
  }
  return `<span class="cover ${art}" aria-hidden="true">${art === 'sol' ? `<img src="media/sol.webp" srcset="media/sol-360.webp 360w, media/sol.webp 768w" sizes="${sizes[placement]}" alt="" width="768" height="768" data-source="illustration" data-subject="Sol de medianoche" loading="lazy">` : '<img src="media/sesiones.webp" srcset="media/sesiones.webp 1280w" sizes="(max-width:639px) 135vw, 610px" alt="" loading="lazy" width="1280" height="640" data-source="illustration" data-subject="DR4 Sessions">'}</span>`
}
export function phone(type: string, inner: string) {
  return `<div class="device ${type}"><div class="display">${statusBar()}${inner}<i class="gesture"></i></div></div>`
}
export function previewPlayer() {
  return phone(
    'music',
    `<div class="player-head">${icon('chevron-down')}<span>Reproduciendo</span>${icon('ellipsis-vertical')}</div>
    <div class="player-tabs"><b>Portada</b><span>Letras</span><span>Vídeo</span></div>
    ${cover('sol', 'mirror')}
    <div class="track-name">Sol de medianoche</div><small>DR4 Sessions</small>
    <div class="track-time"></div><div class="play-controls">${icon('skip-back')}${icon('play')}${icon('skip-forward')}</div>`,
  )
}
export function snapPhone() {
  return phone(
    'sealer',
    `<img loading="lazy" src="media/snap-portada.png" srcset="media/snap-portada-270.png 270w, media/snap-portada.png 540w" sizes="(max-width: 639px) 38vw, (max-width: 1023px) 32vw, min(21vw, 300px)" width="540" height="1104" alt="" data-source="client" data-subject="SnapSeal">`,
  )
}
const smallButton = (id: string, label: string, glyph: string) =>
  `<button type="button" id="${id}" title="${label}" aria-label="${label}">${icon(glyph)}</button>`
export function player() {
  const contents = `<div class="r-head">${smallButton('collapse', 'Alternar reproductor y cola', 'chevron-down')}<b id="r-title">Reproduciendo</b>${smallButton('r-more', 'Abrir ecualizador', 'sliders-horizontal')}</div>
  <div class="r-content">
    <div class="r-page r-main">
      <div class="r-tabs">${['Portada', 'Letras', 'Vídeo'].map((tab, i) => `<button data-rtab="${i}" aria-pressed="${i === 0}">${tab}</button>`).join('')}</div>
      <div class="r-media" data-view="0">
        <div class="r-art">${tracks.map((t) => cover(t.art, 'player')).join('')}</div>
        <div class="r-lyrics">${icon('music-2')}<strong>Pieza instrumental</strong><span>Esta pista no tiene letra.</span></div>
        <div class="r-film"><div>${Array.from({ length: 23 }, (_, i) => `<i style="--n:${(i * 29) % 13};--len:${Math.round(18 + Math.abs(Math.sin(i * 0.78)) * 48)}%"></i>`).join('')}</div></div>
      </div>
      <strong id="playing" aria-live="polite">${tracks[0].title}</strong><span class="artist">DR4 Sessions</span>
      <div class="r-tools">
        ${smallButton('add-list', 'Ver cola de reproducción', 'list-plus')}
        ${smallButton('timer', 'Temporizador de apagado', 'timer')}
        <button id="quality" title="Cambiar calidad" aria-label="Cambiar calidad">Máx</button>
        ${smallButton('shuffle', 'Reproducción aleatoria', 'shuffle')}
        ${smallButton('repeat', 'Repetir canción', 'repeat')}
      </div>
    </div>
    <div class="r-page r-list" hidden>
      <h3>A continuación</h3>
      <div class="queue">${tracks
        .map(
          (t, i) => `<div data-song="${i}">
        <button type="button" data-track="${i}" aria-pressed="${i === 0}">${cover(t.art, 'mirror')}<span>${t.title}</span></button>
        <button type="button" data-later="${i}" aria-label="Enviar ${t.title} al final">${icon('arrow-down-to-line')}</button>
      </div>`,
        )
        .join('')}</div>
      <p id="queue-note" role="status">Selecciona una pista para escucharla.</p>
      <button id="jam-start">${icon('radio')} Abrir Jam</button>
    </div>
    <div class="r-page r-jam" hidden>
      <div class="radio-wave">${icon('radio')}</div>
      <h3>Jam por Wi-Fi</h3><p id="jam-track">${tracks[0].title}</p>
      <b>Permisos de invitados</b>
      ${['Añadir canciones', 'Editar la cola', 'Controlar la reproducción'].map((label, i) => `<button type="button" role="switch" aria-checked="${i === 0}">${label}<i></i></button>`).join('')}
      <span>Sesión de demostración</span>
    </div>
  </div>
  <div class="r-controls">
    <div class="seek"><label for="seek" id="elapsed">0:00</label><input type="range" id="seek" aria-label="Posición de la canción" min="0" max="20" step=".1" value="0"><span id="duration">0:20</span></div>
    <div class="controls">
      ${smallButton('favorite', 'Marcar como favorita', 'heart')}
      ${smallButton('previous', 'Canción anterior', 'skip-back')}
      <button id="play" type="button" aria-label="Reproducir canción">${icon('play')}${icon('pause')}</button>
      ${smallButton('next', 'Siguiente canción', 'skip-forward')}
      ${smallButton('show-queue', 'Ver cola', 'list-music')}
    </div>
  </div><div class="notice" role="status" hidden></div>`
  return `<div class="player ui" data-art="sol" role="group" aria-label="RetroYT en Android, demostración">
  <div class="spectrum" aria-hidden="true">${Array.from({ length: 82 }, (_, i) => `<i style="--height:${Math.round(4 + 45 * (0.5 + 0.5 * Math.sin(i * 0.12)) * Math.abs(Math.sin(i * 28.6)))}%;--time:-${(i * 17) % 80}ms"></i>`).join('')}</div>
  <div class="record" aria-hidden="true"><div class="vinyl"><i></i></div></div>
  <div class="sleeves" aria-hidden="true">${cover('marea', 'mirror')}${cover('orbita', 'mirror')}</div>
  <div class="broadcast" aria-hidden="true"><i></i><i></i><i></i></div>
  ${phone('retro-phone', contents)}
 </div>`
}
export function desktop() {
  const areas = [
    ['download', 'Descargas'],
    ['link-2', 'Enlaces'],
    ['layers', 'Colas'],
    ['workflow', 'Automatizaciones'],
    ['library-big', 'Biblioteca'],
    ['settings', 'Ajustes'],
  ]
  const rows = transfers
    .map(
      (
        file,
        i,
      ) => `<div class="transfer" data-file="${i}" data-state="${i === 2 ? 'paused' : 'active'}" ${i === 3 ? 'hidden' : ''}>
  <div class="file-icon">${icon(file.icon)}</div>
  <div class="file"><strong>${file.name}</strong><small>${file.size} MB</small></div>
  <div class="file-progress"><div><i style="width:${file.progress}%"></i></div><span>${file.progress}%</span></div>
  <div class="file-state"></div>
  <button aria-label="Pausar ${file.name}">${icon('play')}${icon('pause')}${icon('rotate-ccw')}</button>
 </div>`,
    )
    .join('')
  return `<div class="ui ui-liquid" role="group" aria-label="Liquid en Windows, demostración">
  <div class="win-head"><span>${appIcon(1)} Liquid</span><div class="platform-switch" role="group" aria-label="Sistema de la demostración"><button data-desktop="Windows" aria-pressed="true">Windows</button><button data-desktop="Linux" aria-pressed="false">Linux</button></div><span aria-hidden="true">${icon('minus')}${icon('square')}${icon('x')}</span></div>
  <div id="gui" class="window">
    <div class="side">
      <button id="commands" aria-haspopup="dialog" aria-controls="liquid-actions">${icon('command')}<span>Comandos</span><kbd>Ctrl K</kbd></button>
      ${areas.map(([symbol, label], i) => `<button class="side-item" data-area="${i}" aria-pressed="${!i}" aria-label="${label}">${icon(symbol)}<span>${label}</span></button>`).join('')}
    </div>
    <div class="library">
      <div class="jobs-head"><b>Descargas</b><small id="active-files" role="status">2 activas</small>
        ${smallButton('search-task', 'Buscar archivo', 'search')}
        <button id="add-task">${icon('plus')}<span>Añadir</span></button>
      </div>
      <label id="find-file" hidden>Buscar <input type="search" autocomplete="off" maxlength="60" aria-label="Buscar por nombre"></label>
      <div class="jobs">${rows}<p id="not-found" hidden>Ningún archivo coincide.</p></div>
      <div class="queue-settings" hidden>
        <h3>Límite de la cola</h3>
        <div class="presets">${[2, 5, 10, 0].map((n) => `<button data-cap="${n}" aria-pressed="${!n}">${n ? n + ' MB/s' : 'Sin límite'}</button>`).join('')}</div>
        <div class="history-bars" aria-hidden="true">${Array.from({ length: 54 }, () => '<i></i>').join('')}</div>
        <p id="rate-text"></p>
      </div>
      <div class="area-panel" hidden>
        <h3></h3>
        <div data-panel="1">
          <p id="inbox">1 enlace del catálogo · Órbita.flac · 18 MB</p>
          <button id="import-link">Revisar descarga</button>
        </div>
        <div data-panel="3">
          <p>Tras completar un ZIP, extraerlo en una carpeta con el nombre del archivo.</p>
          <button id="extract" aria-pressed="false">Activar extracción</button>
          <small id="extraction-preview">Vista previa · DR4 Sessions · stems.zip → DR4 Sessions · stems/</small>
        </div>
        <div data-panel="4">
          <p id="finished"></p>
          <small>Esta biblioteca solo conserva las tareas que terminas durante la demostración.</small>
        </div>
        <div data-panel="5">
          <p>Densidad de la lista de descargas</p>
          <div class="presets">
            <button data-density="normal" aria-pressed="true">Normal</button>
            <button data-density="compact" aria-pressed="false">Compacta</button>
          </div>
        </div>
        <button id="to-jobs">Volver a Descargas</button>
      </div>
      <div class="catalogue" hidden><h3>Añadir a Descargas</h3>
        <p>Grabación de estudio · Órbita.flac · 18 MB</p>
        <button id="add-confirm">Añadir a la cola</button>
        <button id="add-close">Cancelar</button>
      </div>
    </div>
  </div>
  <div id="cli" class="console" hidden>
    <div class="prompt"><span>❯ .\\liquid.exe tui</span>
      <button id="cli-commands">: Comandos</button>
      <input id="cli-filter" type="search" aria-label="Buscar en la terminal" placeholder="/ Buscar" autocomplete="off">
    </div>
    <div class="cli-item cli-labels"><span>Archivo</span><span class="cli-rate">Velocidad</span><span>Progreso</span><span>Acción</span></div>
    ${transfers.map((file, i) => `<div class="cli-item" ${i === 3 ? 'hidden' : ''}><span>${file.name}</span><span class="cli-rate"></span><span class="cli-meter"></span><button data-toggle-file="${i}">Pausar</button></div>`).join('')}
    <span id="cli-result" class="cli-hint"></span>
  </div>
  <div class="win-footer">
    <span><i></i>Servicio local</span><span id="speed"></span>
    <button id="run-demo">${icon('play')}${icon('pause')}<span>Iniciar cola</span></button>
    <button id="terminal" aria-pressed="false" aria-controls="gui cli">${icon('terminal')}<span>Ver terminal</span></button>
  </div>
 </div>`
}
export function snapshots() {
  return [
    [
      'Abre un enlace',
      'Comparte una publicación desde otra app, pega una dirección o busca en YouTube y SoundCloud.',
      'portada',
      'Buscador y accesos de SnapSeal',
    ],
    [
      'Elige el formato',
      'Elige audio, vídeo o imagen según la fuente. Cambia el nombre y elige una carpeta o la bóveda privada.',
      'formatos-youtube',
      'Selección de audio y vídeo en SnapSeal',
    ],
    [
      'Descarga en lote',
      'Mantén pulsada una pista, marca las demás y fija una calidad máxima. En Mis archivos puedes pausar o reanudar las tareas.',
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
  return `<div class="ui ui-remote remote-stage" id="remote-views">
  <div id="from-mobile" class="remote-view">
    <div class="portable">
      <div class="win-head"><span>${icon('monitor')} Escritorio del PC</span><b class="rtc">WebRTC</b></div>
      <div class="screen">
        <div class="desk-window" id="sim-window" hidden>
           <div>${icon('folder-open')} Música <button id="close-window" aria-label="Cerrar la ventana de música">${icon('x')}</button></div>
           ${tracks.map((t) => `<div>${icon('file-audio')}${t.title}.flac</div>`).join('')}
        </div>
        <div class="desk-taskbar" aria-hidden="true">${appIcon(1)}${icon('folder')}${icon('terminal')}</div><i>${icon('mouse-pointer-2')}</i>
      </div>
    </div>
    <div class="control-route" aria-hidden="true">${icon('smartphone')} Android <span></span> PC ${icon('monitor')}</div>
    <button id="pad" aria-controls="sim-window" aria-expanded="false" aria-label="Panel táctil de demostración. Mueve el puntero con el dedo o las flechas. Pulsa para abrir o cerrar la ventana de música.">${icon('hand')}<span>Panel táctil del móvil</span><small>Toca para abrir Música</small></button>
  </div>
  <div id="from-pc" class="remote-view" hidden>
    <div class="aegis-win">
      <div class="win-head"><span>${appIcon(3)} Aegis · Pantallas de Android</span><span aria-hidden="true">${icon('minus')}${icon('square')}${icon('x')}</span></div>
      <div class="mirrors">
        <button data-screen="0" aria-label="Seleccionar móvil con RetroYT" aria-pressed="true"><span>${icon('smartphone')} RetroYT</span>${previewPlayer()}</button>
        <button data-screen="1" aria-label="Seleccionar móvil con SnapSeal" aria-pressed="false"><span>${icon('smartphone')} SnapSeal</span>${snapPhone()}</button>
      </div>
      <div class="connected"><i></i><span>Control activo en RetroYT</span></div>
    </div>
  </div>
  <div id="from-sftp" class="remote-view" hidden>
    <div class="file-swap">
      <div class="win-head"><span>${icon('folder')} SFTP</span><button id="reverse" aria-label="Invertir el sentido de transferencia"><b>PC → Android</b> ${icon('arrow-right-left')}</button></div>
      <div class="music-dir">${icon('folder-open')} Música / DR4 Sessions</div>
      ${tracks.map((t) => `<button>${icon('file-audio')}${t.title}.flac<span>${icon('arrow-down-to-line')}${icon('check')}</span></button>`).join('')}
      <p role="status">Transferencia simulada en este navegador.</p>
    </div>
  </div>
 </div>`
}

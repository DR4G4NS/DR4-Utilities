import { apps, tracks } from './data'
import { toolsFor, footer, downloadSheets } from './library'
import { selector, equalizer, formatSheet } from './panels'
import { guides } from './guide'
import { consoleArt } from './console'
import { icon, appIcon, player, desktop, snapshots, remoteDemo } from './templates'

const url = 'https://dr4g4ns.github.io/DR4-Utilities/'
const description =
  'Prueba el reproductor de RetroYT, la cola de Liquid, los formatos de SnapSeal y el control remoto de AegisLink. Cuatro utilidades para Android, Windows y Linux.'

function header() {
  return `<header class="nav nav--cards">
    <div class="wrap nav__bar">
      <a class="skip-link" href="#top">Saltar al contenido</a>
      <a class="nav__logo" href="#top" aria-label="DR4 Utilities, volver al inicio"><img loading="lazy" src="favicon.svg" width="32" height="32" alt=""><span>DR4 Utilities</span></a>
<div id="mini" hidden><a href="#retroyt" id="mini-title" aria-label="Volver al reproductor de RetroYT">${tracks[0].title}</a><button id="mini-pause" aria-label="Pausar RetroYT">${icon('pause')}</button><button id="mini-next" aria-label="Siguiente pista de RetroYT">${icon('skip-forward')}</button></div>
      <nav class="nav__links" aria-label="Aplicaciones" id="app-menu">
        ${apps.map((a, i) => `<div class="nav__item"><a class="nav__link" href="#${a.id}">${appIcon(i)}${a.name}</a></div>`).join('')}
      </nav>
      <div class="nav__actions"><a class="btn btn--primary downloads" href="#descargas">${icon('download')}<span>Descargas</span></a></div>
      <button class="nav__toggle" type="button" aria-label="Menú de aplicaciones" aria-controls="app-menu" aria-expanded="false">${icon('menu')}</button>
    </div>
    <div class="progress" aria-hidden="true"></div>
  </header>`
}

function hero() {
  return `<section class="hero hero--collage" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-5">
        <div class="systems"><span><img src="icons/android.svg" data-icon="android" width="20" height="17" alt=""> Android</span><i></i><span><img src="icons/windows.svg" data-icon="windows" width="16" height="16" alt=""> Windows</span><i></i><span>${icon('terminal')} Linux</span></div>
        <h1 id="hero-h" data-enter-whole>DR4 Utilities</h1>
        <p class="hero__lead">Reproduce tu música, controla lo que descargas y conecta el móvil con tu ordenador.</p>
        <div class="btn-row"><a class="btn btn--primary" href="#retroyt">Explorar las apps ${icon('arrow-down')}</a><button class="choose-app" aria-haspopup="dialog" data-panel-open="explorer">${icon('command')} Elegir por tarea</button></div>
      </div>
      <div class="hero__art span-6 start-7">
        <div class="machine">${consoleArt()}</div><div class="deck-caption" aria-hidden="true"><span></span><strong></strong></div>
      </div>
    </div>
    <button type="button" class="motion-control" id="motion" aria-label="Pausar animaciones" aria-pressed="false">${icon('pause')}${icon('play')}</button>
    </div>
  </section>`
}
function identity(i: number) {
  const a = apps[i]
  return `<div class="identity"><h2 id="title-${a.id}">${appIcon(i)}${a.name}</h2><span>${a.platform}</span></div>`
}
function tabs(i: number, panels: string[][]) {
  return `<div class="sequence">
    <div class="beats" role="group" aria-label="Funciones de ${apps[i].name}">${panels.map(([tab], n) => `<button type="button" data-beat="${n}" aria-pressed="${!n}">${tab}</button>`).join('')}</div>
    <div class="descriptions">${panels.map(([, text], n) => `<p data-copy="${n}" ${n ? 'hidden' : ''}>${text}</p>`).join('')}</div>
  </div>`
}
function retro() {
  return `<section id="retroyt" class="section chapter" data-stage="0" aria-labelledby="title-retroyt">
    <div class="wrap chapter-inner">
      <div class="story">
        ${identity(0)}
        <p class="claim">Tu música local y YouTube.</p>
        ${tabs(0, [
          [
            'Reproductor',
            'Escucha con la pantalla apagada o pasa al vídeo. Pulsa reproducir, prueba el ecualizador y sigue escuchando mientras exploras.',
          ],
          [
            'Cola',
            'Combina pistas del teléfono y de YouTube. Toca una canción para escucharla o usa la flecha para enviarla al final de la cola.',
          ],
          [
            'Jam',
            'Comparte la cola por Wi-Fi y elige qué pueden hacer tus invitados. El audio sale del teléfono anfitrión. Cambia los permisos en la demo.',
          ],
        ])}
        ${toolsFor(0)}
      </div>
      ${player()}
    </div>
  </section>`
}

function liquid() {
  return `<section id="liquid" class="section chapter" data-stage="0" aria-labelledby="title-liquid">
    <div class="wrap chapter-inner">
      <div class="story">
        <div>${identity(1)}<p class="claim">Descargas que siguen al cerrar la ventana.</p></div>
        ${tabs(1, [
          [
            'Ventana',
            'Usa la misma cola en el escritorio y la terminal. Pausa una pista, añade otra o busca un archivo por nombre.',
          ],
          [
            'Terminal',
            'Prueba la terminal con el mismo perfil. Pulsa / para buscar y reanuda el archivo que pausaste en la ventana.',
          ],
          [
            'Límites',
            'Elige cuánta velocidad puede usar la cola. El servicio local reparte el ancho de banda y sigue trabajando aunque cierres la ventana.',
          ],
        ])}
        ${toolsFor(1)}
      </div>
      ${desktop()}
    </div>
  </section>`
}
function snap() {
  return `<section id="snapseal" class="section" data-moment="pinned-chapters" aria-labelledby="title-snapseal">
    <div class="wrap mo-pc__grid">
      <div class="mo-pc__text">
        ${identity(2)}
        <p class="claim">Del enlace al archivo.</p>
        <button class="try-format" data-panel-open="formats" aria-haspopup="dialog">${icon('sliders-horizontal')} Probar formatos</button><ol class="mo-pc__steps">${snapshots()}</ol>
        ${toolsFor(2)}
      </div>
      <div class="frame mo-pc__visuals"></div>
    </div>
  </section>`
}
function remote() {
  return `<section id="aegislink" class="section chapter" data-stage="0" aria-labelledby="title-aegislink">
    <div class="wrap chapter-inner">
      <div class="story">
        ${identity(3)}
        <p class="claim" id="direction">Usa el móvil como ratón.</p>
        ${tabs(3, [
          [
            'Móvil → PC',
            'Escanea el QR de Aegis en el ordenador y acepta la vinculación. Prueba el panel táctil para mover el cursor y abrir una ventana.',
          ],
          [
            'PC → móvil',
            'Autoriza la depuración de Android por ADB. Selecciona un móvil para controlarlo con scrcpy. En Linux, cada móvil se abre en su propia ventana.',
          ],
          [
            'Archivos',
            'Una vez configurado SSH, usa SFTP para copiar archivos en ambos sentidos. Elige el destino y toca una pista para simular el envío.',
          ],
        ])}
        ${toolsFor(3)}
      </div>
      ${remoteDemo()}
    </div>
  </section>`
}

function sheets() {
  return (
    `<dialog id="liquid-actions" aria-label="Comandos de Liquid">
      <div class="command-search">${icon('command')}<input autofocus type="search" placeholder="Buscar un comando" aria-label="Buscar un comando" autocomplete="off">
        <button type="button" aria-label="Cerrar comandos">${icon('x')}</button>
      </div>
      <div class="matches">
        ${['Ir a Descargas', 'Buscar archivo', 'Añadir una descarga', 'Abrir la terminal', 'Limitar la velocidad', 'Abrir la guía de Liquid'].map((label, i) => `<button type="button" data-command="${i}">${label}${icon('corner-down-left')}</button>`).join('')}
        <p hidden>Sin coincidencias</p>
      </div>
   </dialog>` +
    guides
      .map(
        (
          guide,
          i,
        ) => `<dialog id="guide-${i}" aria-labelledby="guide-title-${i}" data-app="${apps[i].id}">
    <div class="sheet-top"><span>${appIcon(i)}${apps[i].name}</span><form method="dialog"><button autofocus aria-label="Cerrar guía">${icon('x')}</button></form></div>
    <div class="sheet-body"><h2 id="guide-title-${i}">${guide.title}</h2><p>${guide.tagline}</p>
      ${guide.chapters.map(([name, info], n) => `<details ${n === 0 ? 'open' : ''}><summary>${name} ${icon('plus')}</summary><p>${info}</p></details>`).join('')}
    </div>
  </dialog>`,
      )
      .join('')
  )
}
export function page() {
  return `<!doctype html>
<html lang="es" data-type="software" data-radius="soft" data-ground="sky" data-buttons="solid" data-motion>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="site-kind" content="software">
  <meta name="page-type" content="software">
  <title>DR4 Utilities | Apps para Android, Windows y Linux</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#080b12">
  <meta property="og:title" content="DR4 Utilities">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${url}share.jpg">
  <meta property="og:image:alt" content="Selector de RetroYT, Liquid, SnapSeal y AegisLink">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preload" href="fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
  ${['system', 'ui/cards', 'motion/motion', 'backgrounds/backgrounds', 'layout/layout', 'icons/icon', 'ui/base', 'moments/pinned-chapters/moment'].map((id) => `<link rel="stylesheet" href="assets/${id}.css">`).join('\n  ')}
  <link rel="stylesheet" href="styles.css">
  <script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
  <script src="assets/backgrounds/backgrounds.js"></script>
  <script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
</head>
<body>
  <!-- software · blue-black-cornflower · bricolage · nav-cards · footer-dark · close-type · dark-band · solid · stack · sky · collage · pinned-chapters -->
  ${header()}
  <main id="top">${hero()}${retro()}${liquid()}${snap()}${remote()}</main>
  ${footer()}
  ${sheets()}${downloadSheets()}${selector()}${formatSheet()}${equalizer()}
  <script type="module" src="assets/system.js"></script>
  <script type="module" src="assets/motion/motion.js"></script>
  <script type="module" src="assets/layout/layout.js"></script>
  <script type="module" src="site.js"></script>
</body>
</html>`
}

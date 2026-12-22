import { apps } from './data'
import { guides } from './guide'
import { consoleArt } from './console'
import { icon, appIcon, player, desktop, snapshots, remoteDemo } from './templates'

const url = 'https://dr4g4ns.github.io/DR4-Utilities/'
const description =
  'Prueba el reproductor de RetroYT, la cola de Liquid, los formatos de SnapSeal y el control remoto de AegisLink. Cuatro utilidades para Android y Windows.'

function header() {
  return `<header class="nav nav--cards">
    <div class="wrap nav__bar">
      <a class="skip-link" href="#top">Saltar al contenido</a>
      <a class="nav__logo" href="#top"><img loading="lazy" src="favicon.svg" width="32" height="32" alt="">DR4 Utilities</a>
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
        <div class="systems"><span><img src="icons/android.svg" data-icon="android" width="20" height="17" alt=""> Android</span><i></i><span><img src="icons/windows.svg" data-icon="windows" width="16" height="16" alt=""> Windows</span></div>
        <h1 id="hero-h" data-enter-whole>DR4 Utilities</h1>
        <p class="hero__lead">Cuatro apps para escuchar música, gestionar descargas y controlar tus equipos desde el móvil o el PC.</p>
        <div class="btn-row"><a class="btn btn--primary" href="#retroyt">Explorar las apps ${icon('arrow-down')}</a></div>
      </div>
      <div class="hero__art span-6 start-7">
        <div class="machine">${consoleArt()}</div>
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
function guideButton(i: number) {
  return `<button type="button" class="btn read-more" data-guide="${i}" aria-haspopup="dialog">Guía de ${apps[i].name} ${icon('arrow-up-right')}</button>`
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
        <p class="claim">De tu biblioteca a YouTube.</p>
        ${tabs(0, [
          [
            'Reproductor',
            'Escucha con la pantalla apagada. Cambia entre portada, letras y vídeo sin perder el punto de reproducción. Prueba los controles con tres piezas originales.',
          ],
          [
            'Cola',
            'Mezcla pistas del móvil con búsquedas de YouTube. Adelanta una canción en la lista o vuelve a colocarla al final sin interrumpir la que suena.',
          ],
          [
            'Jam',
            'Comparte la cola por Wi-Fi y elige qué pueden hacer tus invitados. El audio sale del teléfono anfitrión. Cambia los permisos en la demo.',
          ],
        ])}
        ${guideButton(0)}
      </div>
      ${player()}
    </div>
  </section>`
}

function liquid() {
  return `<section id="liquid" class="section chapter" data-stage="0" aria-labelledby="title-liquid">
    <div class="wrap chapter-inner">
      <div class="story">
        <div>${identity(1)}<p class="claim">Una cola, tres formas de usarla.</p></div>
        ${tabs(1, [
          [
            'Ventana',
            'Organiza tus archivos desde la ventana de Windows. Pausa una descarga, filtra por nombre o añade otra pista del catálogo de la demo.',
          ],
          [
            'Terminal',
            'Abre la consola interactiva con liquid tui o consulta la cola con liquid jobs list. La ventana y la terminal usan el mismo perfil. Prueba a reanudar un archivo aquí.',
          ],
          [
            'Límites',
            'Elige cuánta velocidad puede usar la cola. El servicio local reparte el ancho de banda y sigue trabajando aunque cierres la ventana.',
          ],
        ])}
        ${guideButton(1)}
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
        <p class="claim">Elige qué guardar.</p>
        <ol class="mo-pc__steps">${snapshots()}</ol>
        ${guideButton(2)}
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
        <p class="claim">Control en los dos sentidos.</p>
        ${tabs(3, [
          [
            'PC',
            'Abre varios dispositivos Android en Windows con scrcpy. Autoriza cada uno por ADB y elige qué pantalla manejar con el teclado y el ratón.',
          ],
          [
            'Android',
            'Escanea el QR del ordenador y acepta la solicitud en el PC. Aquí puedes mover el puntero del escritorio deslizando el dedo por el panel táctil.',
          ],
          [
            'Archivos',
            'Con un servidor SSH configurado, abre una terminal o usa SFTP para mover archivos. Elige una pista para ver cómo pasaría del PC al móvil.',
          ],
        ])}
        ${guideButton(3)}
      </div>
      ${remoteDemo()}
    </div>
  </section>`
}

function footer() {
  const detail = [
    'Música local, YouTube y Jam',
    'Gestor de descargas portable',
    'Vídeo, audio e imágenes',
    'Escritorio remoto y control de Android',
  ]
  return `<footer class="closing footer--dark" id="descargas" aria-labelledby="close-h">
    <div class="wrap">
      <div class="closing__cta close--type">
        <div class="downloads-head"><h2 id="close-h">Descargas</h2>
        <div class="filters" role="group" aria-label="Filtrar por sistema">
          ${['Todas', 'Android', 'Windows'].map((name, k) => `<button type="button" data-system="${name}" aria-pressed="${!k}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="directory">
        <div class="app-list">
        ${apps
          .map(
            (a, i) => `<div class="download-item" data-os="${a.platform}">
          <a href="#${a.id}">${appIcon(i)}${a.name}${icon('arrow-up-right')}</a>
          <span>${detail[i]}</span>
          <small>${a.platform}${i === 2 ? ' · ARM64' : ''}</small>
          <div class="binaries" data-download="${i}"></div>
        </div>`,
          )
          .join('')}
        </div>
        <p id="download-info" role="status">Consultando GitHub Releases…</p>
        <button class="tab" type="button" id="retry" hidden>Volver a comprobar</button>
      </div>
      </div><div class="footer__legal">
        <span>© 2026 DR4 Utilities</span><span>Las demos se ejecutan en tu navegador.</span>
        <a class="btn btn--primary" href="#top">Volver arriba ${icon('arrow-up')}</a>
      </div>
    </div>
  </footer>`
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
  <title>DR4 Utilities | Apps para Android y Windows</title>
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
  ${sheets()}
  <script type="module" src="assets/system.js"></script>
  <script type="module" src="assets/motion/motion.js"></script>
  <script type="module" src="assets/layout/layout.js"></script>
  <script type="module" src="site.js"></script>
</body>
</html>`
}

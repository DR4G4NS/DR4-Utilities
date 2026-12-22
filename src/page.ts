import { apps, tracks } from './data'
import {
  icon,
  appIcon,
  appTitle,
  previewPlayer,
  snapPhone,
  aegisPhone,
  player,
  desktop,
  snapshots,
  remoteDemo,
  jump,
} from './templates'

const url = 'https://dr4g4ns.github.io/DR4-Utilities/'

const description =
  'Cuatro utilidades para Android y Windows. Conoce RetroYT, Liquid, SnapSeal y AegisLink y prueba sus funciones desde el navegador.'

function header() {
  return `<header class="nav nav--centre">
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
  return `<section class="hero hero--centred" data-enter aria-labelledby="hero-h">
    <div class="wrap">
    <div class="glass" data-fx="fluted-glass" data-fx-seed="28" data-fx-palette='{"bg":"#9acaff","surface":"#deeefe","ink":"#081b50","accent":"#104ae3"}'
      data-fx-params='{"speed":0.065,"ribWidth":23,"highlight":0.33,"shadow":0.28,"distortion":0.8,"calm":0.2,"calmX":0.58,"calmY":0.1}'></div>
    <div class="hero-text">
      <div class="hero__c">
        <div class="systems"><span><img src="icons/android.svg" data-icon="android" width="20" height="16" alt=""> Android</span><i></i><span><img src="icons/windows.svg" data-icon="windows" width="15" height="15" alt=""> Windows</span></div>
        <h1 id="hero-h" data-enter-whole>DR4 Utilities</h1>
        <p class="hero__lead">Cuatro apps para escuchar música, gestionar descargas y controlar tu PC desde el móvil.</p>
        <div class="btn-row"><a href="#retroyt" class="btn btn--primary">Ver las 4 apps ${icon('arrow-down')}</a></div>
      </div>
      <div class="hero__window" role="img" aria-label="Aegis con dos equipos, RetroYT reproduciendo Sol de medianoche y el buscador de SnapSeal">
        <div class="ly-piece devices ui" aria-hidden="true">
          ${aegisPhone()}${previewPlayer()}${snapPhone()}
        </div>
      </div>
    </div></div>
  </section>`
}

function retro() {
  return `<section id="retroyt" class="section product retro-section bg-band bg-bleed" aria-labelledby="title-retroyt">
    <div class="wrap grid">
      <div class="story span-6">
        ${appTitle(0)}
        <p class="claim">Tu música y YouTube en el mismo reproductor.</p>
        <p class="explain">Escucha con la pantalla apagada, sigue la letra o abre una Jam para que tus amigos añadan canciones por Wi-Fi.</p>
        <div class="queue ui" role="group" aria-label="Canciones de demostración">
          ${tracks.map((t, i) => `<button type="button" data-track="${i}" aria-pressed="${i === 0}"><span>${icon('music-2')}</span>${t.title}${icon('audio-lines')}</button>`).join('')}
        </div>
        ${jump(1, 'Ver Liquid')}
      </div>
      <div class="frame span-6 demo-stage record-stage">${player()}</div>
    </div>
  </section>`
}

function liquid() {
  return `<section id="liquid" class="section liquid-section ground-inverse" aria-labelledby="title-liquid">
    <div class="wrap">
      <div class="grid app-intro">
        <div class="span-6">${appTitle(1)}<p class="claim">Una cola para la ventana y la terminal.</p></div>
        <div class="span-6">
          <p class="explain">Pausa un archivo en Windows y reanúdalo desde la terminal. Liquid sigue descargando aunque cierres la ventana.</p>
          <div class="actions"> <button id="run-demo" class="btn btn--secondary">${icon('play')}${icon('pause')}<span>Probar la cola</span></button>${jump(2, 'Ver SnapSeal')}</div>
        </div>
      </div>
      ${desktop()}
    </div>
  </section>`
}

function snap() {
  return `<section id="snapseal" class="section" data-moment="pinned-chapters" aria-labelledby="title-snapseal">
    <div class="wrap mo-pc__grid">
      <div class="mo-pc__text">
        ${appTitle(2)}
        <p class="claim">Del enlace al archivo.</p>
        <ol class="mo-pc__steps">${snapshots()}</ol>
        ${jump(3, 'Ver AegisLink')}
      </div>
      <div class="frame mo-pc__visuals"></div>
    </div>
  </section>`
}

function remote() {
  return `<section id="aegislink" class="section product aegis-section" aria-labelledby="title-aegislink">
    <div class="wrap grid">
      <div class="story span-6">
        ${appTitle(3)}
        <p class="claim">Control remoto en ambos sentidos.</p>
        <div class="tabs" role="tablist" aria-label="Desde qué dispositivo quieres controlar">
          <button class="tab" id="win-tab" role="tab" aria-selected="true" aria-controls="pc-text from-pc">Desde el PC</button>
          <button class="tab" id="mobile-tab" role="tab" aria-selected="false" aria-controls="phone-text from-mobile">Desde Android</button>
        </div>
        <div id="pc-text" role="tabpanel" aria-labelledby="win-tab">
          <p class="explain">Abre varios móviles y tabletas Android en Windows. Maneja cada dispositivo autorizado con el ratón y el teclado desde la misma ventana.</p>
        </div>
        <div id="phone-text" role="tabpanel" aria-labelledby="mobile-tab" hidden>
          <p class="explain">Escanea el QR del ordenador y acepta la conexión en el PC. Desde el móvil puedes ver el escritorio, mover el cursor y escribir.</p>
        </div>
        <a class="link next" href="#descargas">Ver descargas ${icon('arrow-down')}</a>
      </div>
      ${remoteDemo()}
    </div>
  </section>`
}

function footer() {
  return `<footer class="footer closing footer--statement bg-halo" id="descargas" aria-labelledby="close-h">
    <div class="wrap">
      <div class="closing__cta close--word">
        <div class="section-head--split">
          <div><h2 id="close-h">Descargas</h2>
          <p id="download-info" class="t-lead" role="status">Las versiones públicas aparecerán aquí cuando estén disponibles en GitHub.</p>
          <button class="tab" type="button" id="retry" hidden>Volver a comprobar</button></div>
          <a class="btn btn--primary" href="#top">Volver al inicio ${icon('arrow-up')}</a>
        </div>
        <p class="close__word" aria-hidden="true">DR4 Utilities</p>
      </div>
      <div class="directory">
        <div class="app-list">
          ${apps.map((a, i) => `<div class="download-item"><a href="#${a.id}">${appIcon(i)}<span>${a.name}<small>${a.platform}</small></span>${icon('arrow-up')}</a><div class="binaries" data-download="${i}"><small>Sin descarga pública</small></div></div>`).join('')}
        </div>
        <div class="footer__legal">
          <span>© 2026 DR4 Utilities</span>
          <span>Las demos se ejecutan en tu navegador.</span>
          <span>Las marcas y logotipos pertenecen a sus titulares.</span>
        </div>
      </div>
    </div>
  </footer>`
}

export function page() {
  return `<!doctype html>
<html lang="es" data-type="software" data-radius="round" data-ground="sand" data-buttons="solid" data-motion>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="site-kind" content="software">
  <meta name="page-type" content="software">
  <title>DR4 Utilities | Apps para Android y Windows</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#ffffff">
  <meta property="og:title" content="DR4 Utilities">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${url}share.jpg">
  <meta property="og:image:alt" content="Vistas de AegisLink, RetroYT y SnapSeal para Android">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preload" href="fonts/host-grotesk.woff2" as="font" type="font/woff2" crossorigin>
  ${['system', 'ui/cards', 'motion/motion', 'backgrounds/backgrounds', 'layout/layout', 'icons/icon', 'ui/base', 'moments/pinned-chapters/moment'].map((id) => `<link rel="stylesheet" href="assets/${id}.css">`).join('\n  ')}
  <link rel="stylesheet" href="styles.css">
  <script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
  <script src="assets/backgrounds/backgrounds.js"></script>
  <script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
</head>
<body>
  <!-- software · white-link-blue · host · centred · nav-centre · footer-statement · close-word · dark-band · solid · arc · sand · band / halo · fluted-glass · pinned-chapters -->
  ${header()}
  <main id="top">${hero()}${retro()}${liquid()}${snap()}${remote()}</main>
  ${footer()}
  <script type="module">
    import { config } from './assets/effects/fx.js'
    config.maxDpr = .75
  </script>
  <script type="module" src="assets/system.js"></script>
  <script type="module" src="assets/motion/motion.js"></script>
  <script type="module" src="assets/layout/layout.js"></script>
  <script type="module" src="site.js"></script>
</body>
</html>`
}

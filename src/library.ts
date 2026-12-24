import { setup } from './setup'
import { apps } from './data'
import { icon, appIcon } from './templates'
import { repoUrl, type Package } from './releases'
import snapshot from './catalog.json'

const builds: Package[] = snapshot
const notes = [
  'Android 7.0 o posterior. La edición pública usa su propio identificador. Las bibliotecas y los ajustes de otros reproductores no se importan automáticamente.',
  'Los paquetes de prueba no están firmados. En Windows x64, extrae el ZIP completo y abre liquid-desktop.exe. En Linux x86-64, extrae el TAR.GZ y ejecuta ./bin/liquid-desktop. Para usar solo la terminal ejecuta ./bin/liquid tui.',
  'Android 10 o posterior, ARM64. Elige Kotlin para el motor nativo o Compatibilidad para añadir el adaptador de yt-dlp. Comparten firma e identificador. Si tu APK tiene otra firma, haz una copia de tus datos antes de desinstalarlo.',
  'Aegis es el nombre que verás al instalar la app. El APK requiere Android 8.0 o posterior y usa firma de prueba. El EXE de Windows 10/11 x64 está sin firmar. En Linux x86-64, elige DEB o RPM según tu distribución.',
]
const kinds = [
  'Música y sesiones Jam',
  'Colas de descarga',
  'Vídeo, imágenes y audio',
  'Control entre dispositivos',
]
export function codeLink(i: number) {
  return `<a class="source" href="${repoUrl(i)}" target="_blank" rel="noopener noreferrer" aria-label="Código de ${apps[i].name} en GitHub">${icon('code-xml')}<span>Código</span></a>`
}
export function toolsFor(i: number) {
  return `<div class="app-tools">
 <button class="obtain" type="button" data-get="${i}" aria-haspopup="dialog">${icon('download')} Descargar</button>
 <button type="button" class="read-more" data-guide="${i}" aria-haspopup="dialog">${icon('book-open')} Guía</button>
 ${codeLink(i)}
 </div>`
}
function available(i: number) {
  return builds.filter((b) => b.app === i)
}
function packageLink(f: Package, full = false) {
  const title = full && f.platform === 'Android' && f.app === 2 ? f.label : f.platform + ' · ' + f.label
  const mb = (f.size / 1_000_000).toLocaleString('es-ES', { maximumFractionDigits: 1 })
  return `<a class="binary" data-platform="${f.platform}" href="${f.url}" rel="noreferrer" aria-label="Descargar ${apps[f.app].name}, ${title}, ${mb} MB">${icon('arrow-down-to-line')}<span>${title}</span>${full ? `<small>${mb} MB</small>` : ''}</a>`
}
function releaseList(i: number) {
  return `<a class="binary" href="${repoUrl(i)}/releases" rel="noreferrer" target="_blank">${icon('download')} Ver versiones</a>`
}
export function downloadSheets() {
  return apps
    .map((app, i) => {
      const files = available(i)
      return `<dialog class="get-sheet" id="install-${i}" data-app="${app.id}" aria-labelledby="install-title-${i}">
   <div class="sheet-top"><span>${appIcon(i)}${app.name}</span><form method="dialog"><button autofocus aria-label="Cerrar descargas">${icon('x')}</button></form></div>
   <div class="sheet-body">
     <div class="release-meta">${files[0]?.version.replace(/^retroyt-/, '') || app.platform}${files.some((f) => f.preview) ? ' · Versión de prueba' : ''}</div>
     <h2 id="install-title-${i}">Descargar ${app.name}</h2>
     ${i === 3 ? setup() : `<p>${notes[i]}</p>`}
     <div class="install-files">${files.map((f) => `<div>${packageLink(f, true)}${f.sha ? `<button type="button" class="hash" data-digest="${f.sha}" title="Copiar SHA-256 de ${f.label}" aria-label="Copiar SHA-256 de ${f.label}">${icon('copy')}</button>` : ''}</div>`).join('') || releaseList(i)}</div>
     <p class="copy-status" role="status">${files.some((f) => f.sha) ? 'Usa el icono de copia para obtener el SHA-256 del archivo.' : ''}</p>
     ${i === 3 ? `<p class="dev-note">${notes[i]}</p>` : ''}<div class="repolinks">${codeLink(i)}<a href="${repoUrl(i)}/releases" target="_blank" rel="noreferrer">Todas las versiones ${icon('arrow-up-right')}</a></div>
   </div></dialog>`
    })
    .join('')
}
export function footer() {
  return `<footer class="closing footer--dark" id="descargas" aria-labelledby="close-h">
  <div class="wrap">
    <div class="closing__cta close--type">
      <div class="downloads-head">
        <h2 id="close-h">Descargas</h2>
        <div class="filters" role="group" aria-label="Filtrar por sistema">
         ${['Todas', 'Android', 'Windows', 'Linux'].map((name, k) => `<button type="button" data-system="${name}" aria-pressed="${k === 0}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="directory"><div class="app-list">
       ${apps
         .map(
           (a, i) => `<div class="download-item" data-os="${a.platform}" data-app="${a.id}">
          <div class="product-entry"><a href="#${a.id}">${appIcon(i)}${a.name}</a><small>${kinds[i]}</small></div>
          ${codeLink(i)}
          <div class="binaries">${
            available(i)
              .map((f) => packageLink(f))
              .join('') || releaseList(i)
          }</div>
        </div>`,
         )
         .join('')}
      </div>
      <p id="download-info">Ediciones de prueba de GitHub Releases. Consulta los requisitos y la firma en «Descargar» dentro de cada app.</p>
      </div>
    </div>
    <div class="footer__legal">
      <span>© 2026 DR4 Utilities</span><a href="https://github.com/DR4G4NS/DR4-Utilities" target="_blank" rel="noreferrer">Código del hub ${icon('arrow-up-right')}</a>
      <a class="btn btn--primary" href="#top">Volver arriba ${icon('arrow-up')}</a>
    </div>
  </div>
 </footer>`
}

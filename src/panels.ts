import { icon, appIcon } from './templates'
import { apps } from './data'
export function selector() {
  return `<dialog id="explorer" aria-labelledby="selector-title">
  <div class="sheet-top"><span>DR4 Utilities</span><form method="dialog"><button autofocus aria-label="Cerrar selector">${icon('x')}</button></form></div>
  <div class="sheet-body">
   <h2 id="selector-title">¿Qué quieres hacer?</h2>
   <div class="app-choices">${['Escuchar y compartir música', 'Organizar descargas en el PC', 'Guardar una publicación en Android', 'Controlar el móvil o el ordenador'].map((action, i) => `<a href="#${apps[i].id}">${appIcon(i)}<span>${action}<small>${apps[i].name} · ${apps[i].platform}</small></span>${icon('arrow-up-right')}</a>`).join('')}</div>
   <a class="selector-end" href="#descargas">${icon('download')} Ver todas las descargas</a>
  </div></dialog>`
}
export function formatSheet() {
  return `<dialog id="formats" data-app="snapseal" aria-labelledby="format-title"><div class="sheet-top"><span>${appIcon(2)}SnapSeal</span><form method="dialog"><button autofocus aria-label="Cerrar formatos">${icon('x')}</button></form></div>
 <div class="sheet-body">
   <h2 id="format-title">Más formatos</h2><p>Prepara una copia de «Sol de medianoche». La disponibilidad real depende de cada publicación.</p>
   <div class="form-preview"><img src="media/sol-360.webp" width="64" height="64" loading="lazy" alt=""><div><strong id="new-name"></strong><small id="new-dest"></small></div></div>
   <fieldset><legend>Formato</legend>
   ${['MP4 · 1080p', 'MP4 · 720p', 'M4A · 128 kb/s', 'MP3 · 192 kb/s', 'Imagen · JPG'].map((format, i) => `<label><input type="radio" name="quality" value="${i}" ${i === 1 ? 'checked' : ''}>${format}</label>`).join('')}</fieldset>
   <label class="vault"><input type="checkbox" id="private-folder">Guardar en la bóveda privada</label>
   <button class="obtain" id="simulate-task">Añadir a la cola de prueba</button><p class="copy-status" role="status" id="demo-result"></p>
 </div></dialog>`
}
export function equalizer() {
  return `<dialog id="equalizer" data-app="retroyt" aria-labelledby="eq-title">
 <div class="sheet-top"><span>${appIcon(0)}RetroYT</span><form method="dialog"><button autofocus aria-label="Cerrar ecualizador">${icon('x')}</button></form></div>
 <div class="sheet-body"><h2 id="eq-title">Ecualizador</h2><p>Reproduce una de las tres pistas de la demo. Ajusta el sonido mientras escuchas.</p>
 <div class="tuning">${['60 Hz', '230 Hz', '910 Hz', '3,6 kHz', '14 kHz'].map((f, i) => `<label>${f}<input type="range" data-hz="${[60, 230, 910, 3600, 14000][i]}" min="-9" max="9" value="0" step="1"><output>0 dB</output></label>`).join('')}</div>
 <div class="eq-presets">${['Plano', 'Graves', 'Voz', 'Brillo'].map((n, i) => `<button data-preset="${i}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
 <button id="eq-play" class="obtain">${icon('play')}${icon('pause')}<span>Escuchar</span></button>
 <button id="eq-next" aria-label="Siguiente canción">${icon('skip-forward')}</button><p id="eq-track"></p>
 </div></dialog>`
}

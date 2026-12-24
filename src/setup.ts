import { icon } from './templates'

const routes = [
  {
    title: 'Móvil → PC',
    steps: [
      'Instala el APK en el móvil y el paquete de escritorio en el ordenador.',
      'Abre Aegis en ambos. En Android, elige «Vincular un equipo» y escanea el QR del ordenador.',
      'Aprueba ese móvil en el PC. Si usas Wayland, comparte la pantalla cuando lo pida el sistema.',
    ],
    files: 'Necesitas el APK y un paquete de escritorio.',
  },
  {
    title: 'PC → móvil',
    steps: [
      'Instala Aegis en Windows o Linux. Para este modo, el móvil solo necesita la depuración de Android.',
      'Conecta el móvil por USB. Revisa la solicitud de depuración y autoriza únicamente tu ordenador.',
      'Abre el dispositivo en scrcpy. En Windows puedes agrupar varias pantallas. En Linux se abren por separado.',
    ],
    files: 'Elige un paquete de escritorio. El APK es opcional en este modo.',
  },
  {
    title: 'Archivos',
    steps: [
      'Instala el APK de Aegis en el móvil. Habilita SSH y SFTP en el equipo que tiene tus archivos.',
      'Desde Android añade el servidor y comprueba su huella antes de aceptar la conexión.',
      'Abre el explorador SFTP, elige la carpeta de destino y selecciona los archivos que quieres copiar.',
    ],
    files: 'Para conectarte por SFTP a un servidor configurado basta el APK.',
  },
]
export function setup() {
  return `<div class="setup">
    <div class="routes" role="group" aria-label="Qué equipo quieres controlar">${routes.map(({ title }, i) => `<button data-route="${i}" aria-pressed="${!i}">${title}</button>`).join('')}</div>
    ${routes
      .map(
        ({ steps, files }, i) => `<div data-route-info="${i}" ${i ? 'hidden' : ''}>
      <ol>${steps.map((step, k) => `<li><span>${k + 1}</span>${step}</li>`).join('')}</ol>
      <strong>${icon('download')}${files}</strong>
    </div>`,
      )
      .join('')}
  </div>`
}

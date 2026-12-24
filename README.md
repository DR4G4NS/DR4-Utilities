# DR4 Utilities

[Abrir DR4 Utilities](https://dr4g4ns.github.io/DR4-Utilities/) · [Descargas](https://dr4g4ns.github.io/DR4-Utilities/#descargas) · [Cómo contribuir](AGENTS.md)

Sitio estático en español para RetroYT, Liquid, SnapSeal y AegisLink. Se genera con Bun y se sirve desde GitHub Pages en `/DR4-Utilities/`. La navegación, las demostraciones y los datos de compatibilidad se concentran en la misma página.

## Desarrollo

Con Bun 1.5 o posterior, ejecuta `bun install --frozen-lockfile` y `bun run dev`. El servidor local escucha en `127.0.0.1:4173`. Con `bun run check` se regenera `dist/`, se comprueban los tipos y se ejecutan las pruebas de navegación, audio, colas, recursos de demostración y descargas. `bun run preview` sirve la última compilación.

El contenido se edita en `src/page.ts` y `src/guide.ts`. Las cuatro teclas de la portada se dibujan en `src/console.ts`. Las interfaces se generan en `src/templates.ts` a partir de `src/data.ts`. El navegador conecta los capítulos desde `src/client.ts`. Los paneles están en `src/panels.ts` y `src/library.ts`. La reproducción, el control remoto, el ecualizador y los selectores tienen módulos propios. Los estilos se ensamblan desde `src/styles.css` y `src/interactions.css`. Durante la compilación, Bun genera miniaturas para las pantallas pequeñas y reduce el icono de AegisLink a 128 píxeles. Los recursos usados de la base de diseño se mantienen sin cambios en `assets/`.

## Publicación

La rama `main` guarda la web editable. Después de guardar los cambios en Git, `bun run deploy` verifica el sitio y publica únicamente el resultado en la raíz de `gh-pages`. El comando espera el remoto HTTPS de este proyecto y no reescribe el historial remoto. GitHub Pages debe apuntar a esa rama y carpeta. La portada para compartir está en `public/share.jpg`.

## Descargas

Cada paquete se sirve desde el repositorio que lo genera. El hub no redistribuye ejecutables en su árbol ni necesita credenciales para mostrar las descargas.

| Proyecto | Plataformas | Archivos |
| --- | --- | --- |
| [RetroYT](https://github.com/DR4G4NS/RetroYT) | Android 7.0+ | [APK](https://github.com/DR4G4NS/RetroYT/releases) |
| [Liquid](https://github.com/DR4G4NS/Liquid-Desktop) | Windows x64 y Linux x86-64 | [ZIP y TAR.GZ](https://github.com/DR4G4NS/Liquid-Desktop/releases) |
| [SnapSeal](https://github.com/DR4G4NS/SnapSeal) | Android 10+ ARM64 | [APK Kotlin y Compatibilidad](https://github.com/DR4G4NS/SnapSeal/releases) |
| [AegisLink](https://github.com/DR4G4NS/AegisLink) | Android, Windows y Linux | [APK, EXE, DEB y RPM](https://github.com/DR4G4NS/AegisLink/releases) |

Después de publicar una versión, ejecuta `bun scripts/catalog.ts` y revisa el diff de `src/catalog.json`. El script consulta las últimas 20 versiones públicas de cada app. `src/releases.ts` descarta borradores, binarios de terceros y ficheros auxiliares. La página utiliza el catálogo revisado durante la compilación. Cada ficha muestra los requisitos, el tamaño y la suma SHA-256 de los paquetes. Antes de publicar, ejecuta `bun scripts/check-releases.ts`. El comando verifica por streaming el tamaño y SHA-256 de cada adjunto sin guardarlo en el repositorio. A continuación, ejecuta `bun run check`. La [comprobación de GitHub](.github/workflows/check.yml) repite la instalación con el archivo de bloqueo, la compilación, el análisis de tipos y las pruebas en cada cambio de `main`.

## Material de las demos

Cada capítulo avanza con el desplazamiento nativo. Las pestañas permiten tomar el control de cada vista. El botón de pausa de la portada y la preferencia del sistema de reducir el movimiento limitan las animaciones. Las guías se abren dentro de la página y se cierran con Escape.

- **RetroYT** reproduce tres instrumentales sintetizados con Web Audio al pulsar el botón de reproducción. Las barras reaccionan a las frecuencias del sonido. El ecualizador de cinco bandas modifica la señal en tiempo real. Puedes seguir escuchando en el minirreproductor. Los controles de calidad simulan el cambio mediante un filtro. La cola, los favoritos y los permisos de la sesión Jam son de ejemplo.
- **Liquid** comparte una cola simulada entre la ventana y la terminal. Admite búsquedas, límites de velocidad, pausas por archivo y una paleta de comandos con Ctrl+K. Los cambios en la biblioteca y las automatizaciones duran lo que dura la página.
- **SnapSeal** muestra pantallas de búsqueda, formato y lotes procedentes de la documentación de la app. El selector permite ensayar formato y destino sin guardar archivos.
- **AegisLink** permite seleccionar un móvil, controlar el puntero del escritorio y simular una transferencia SFTP en ambos sentidos. El asistente de instalación adapta los pasos y paquetes al modo de control. Todas estas acciones se quedan en la demostración.

El sitio no lee bibliotecas personales, empareja dispositivos ni guarda información de sesión.

Los iconos de las apps pertenecen a sus proyectos. Los créditos de marcas de plataforma se incluyen en `public/icons/icons-credits.json`. Se distribuyen localmente Bricolage Grotesque, Figtree y DM Mono con sus licencias OFL y los iconos de Lucide con su licencia. Las ilustraciones de «Sol de medianoche», «Marea baja» y «Órbita» se generaron para este sitio.

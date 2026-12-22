# DR4 Utilities

Sitio estático en español para RetroYT, Liquid, SnapSeal y AegisLink. Se genera con Bun y se sirve desde GitHub Pages en `/DR4-Utilities/`. La navegación, las demostraciones y los datos de compatibilidad se concentran en la misma página.

## Desarrollo

Con Bun 1.5 o posterior, ejecuta `bun install --frozen-lockfile` y `bun run dev`. El servidor local escucha en `127.0.0.1:4173`. Con `bun run check` se regenera `dist/`, se comprueban los tipos y se ejecutan las pruebas de navegación, audio, colas, recursos de demostración y descargas. `bun run preview` sirve la última compilación.

El contenido se edita en `src/page.ts`. Los componentes de las demostraciones se generan en `src/templates.ts`. El navegador usa `src/client.ts` y `src/audio.ts` para la interacción. La hoja de estilos propia es `src/styles.css`. Durante la compilación, Bun genera miniaturas para las pantallas pequeñas y reduce el icono de AegisLink a 128 píxeles. Los recursos usados de la base de diseño se mantienen sin cambios en `assets/`.

## Publicación

La rama `main` guarda la web editable. Después de guardar los cambios en Git, `bun run deploy` verifica el sitio y publica únicamente el resultado en la raíz de `gh-pages`. El comando espera el remoto HTTPS de este proyecto y no reescribe el historial remoto. GitHub Pages debe apuntar a esa rama y carpeta. La portada para compartir está en `public/share.jpg`.

## Descargas

La sección final consulta las últimas 20 publicaciones públicas de DR4-Utilities y AegisLink en GitHub Releases cuando se acerca a la pantalla. El acceso es anónimo. Las tarjetas solo enlazan a archivos de descarga de GitHub. Si falla la consulta se ofrece reintentar. En ausencia de archivos se indica su estado.

Para distribuir un archivo en Releases del hub, el nombre debe comenzar por `RetroYT-`, `Liquid-`, `SnapSeal-` o `AegisLink-`. Se admiten APK para Android, EXE, MSI y ZIP portable o de Windows, además de RPM y DEB de AegisLink. Se da preferencia a las versiones estables y se identifican las preliminares. Las reglas están en `src/releases.ts`.

## Material de las demos

Las interfaces de RetroYT y Aegis usan datos ficticios. El audio se sintetiza al reproducirlo. Las transferencias de Liquid se simulan en memoria y comparten estado entre las dos vistas. Las pantallas de SnapSeal proceden de la documentación de la app. El sitio no lee bibliotecas, empareja dispositivos ni guarda información de sesión.

Los iconos de las apps pertenecen a sus proyectos. Los créditos de marcas de plataforma se incluyen en `public/icons/icons-credits.json`. Se distribuyen localmente Host Grotesk y JetBrains Mono con sus licencias OFL y los iconos de Lucide con su licencia. La portada de «Sol de medianoche» se generó para la demostración.

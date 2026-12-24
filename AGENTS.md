# DR4 Utilities · Guía para cambios en el hub

## Una web para cuatro aplicaciones

- Usa Bun y TypeScript. El HTML estático se genera desde `src/page.ts`. Mantén contenido, generación de vistas y control de eventos separados. Al añadir interacciones grandes crea un módulo por función que acepte el estado existente. Evita duplicar el reproductor, la cola o los listeners al cambiar de pestaña.
- Cada ejemplo debe enseñar una función que exista en la app. Comprueba la versión y las plataformas en el repositorio de origen antes de cambiar una promesa. Conserva la diferencia entre una vista simulada, una captura y un instalador.
- Usa desplazamiento nativo. Prueba ratón, teclado, Escape, foco al cerrar, táctil y reducción de movimiento. Los controles deben poder accionarse sin pasar el puntero. Deja al menos 44 px de zona táctil cuando el espacio lo permita. Al cambiar de aplicación, comprueba también la anterior y la siguiente.
- Los enlaces externos de producto apuntan a los cuatro repositorios públicos y sus paquetes. Valida el propietario, proyecto, etiqueta, extensión y plataforma. Conserva instaladores distintos de SnapSeal y los dos formatos Linux de AegisLink. Nunca uses un enlace privado ni un ZIP de fuentes como descarga de la app.
- Usa exclusivamente material aprobado y datos de demostración. Para RetroYT no incluyas historial, biblioteca, cuenta o capturas personales. Revisa la imagen social y el árbol completo de `dist`. No empaquetes el espacio de trabajo, informes ni binarios.

## Verificación

Ejecuta `bun install --frozen-lockfile` y `bun run check`. Abre `bun run preview` y revisa al menos 320, 390, 768, 1024 y 1440 px. Comprueba la navegación por anclas bajo la ruta `/DR4-Utilities/`, el selector de sistema y las descargas con el acceso a la API de GitHub bloqueado. Para cambios del catálogo verifica las URL de descarga contra los adjuntos publicados y comprueba las sumas disponibles. La publicación se hace desde una revisión confirmada y autorizada.

## Alcance de cada contribución

- Trabaja sobre el estado real del repositorio. Lee las instrucciones del módulo, revisa `git status --short` y conserva cualquier trabajo ajeno. Antes de editar, escribe qué cambia para la persona usuaria, qué debe seguir igual y cómo reproducir el problema.
- Limita cada PR a un comportamiento verificable y reversible. Como guía, si el cambio supera 300 líneas de lógica escritas a mano o cruza más de dos módulos, identifica cortes independientes. Si dividirlo rompe el contrato entre módulos, explica por qué deben viajar juntos. Cuenta pruebas, traducciones y código generado por separado.
- Separa las actualizaciones de dependencias, movimientos de archivos y reformateos generales. Prefiere ampliar un punto de extensión existente. Evita crear una capa de abstracción para un único caso o añadir otra responsabilidad a un archivo grande.
- Sigue la llamada desde la entrada hasta los datos y de vuelta a la interfaz. Anota consumidores, valores por defecto, permisos, persistencia y tareas concurrentes afectados. Revisa al menos un flujo vecino que comparte el mismo estado.
- Para corregir un fallo, reproduce el caso antes y añade una prueba que falle por la causa correcta. Verifica el camino esperado, una interrupción o error y la recuperación. No rebajes aserciones, ignores pruebas ni desactives controles para conseguir una ejecución verde.
- Si cambia un formato persistente, prueba la actualización desde datos de una versión anterior y conserva una salida segura para volver atrás. Distingue un cambio compatible de uno que exige migración.

## Antes de integrar

Revisa el diff completo y ejecuta `git diff --check`, también con `--cached` si hay cambios preparados. Mantén fuera claves de firma, datos de uso, credenciales, logs privados y salidas de compilación. Usa datos de prueba inventados y acotados. No registres tokens ni enlaces firmados.

En el PR deja una lista breve de los archivos o contratos afectados, la regresión que cubre cada prueba, los comandos y resultados reales, las plataformas pendientes de verificar y cómo deshacer el cambio. Si falla una comprobación requerida, documenta la causa y resuélvela antes de integrar. No publiques un binario desde una rama de contribución.

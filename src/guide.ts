export const guides = [
  {
    title: 'Música local y YouTube',
    tagline: 'Elige qué escuchar y quién controla la cola.',
    chapters: [
      [
        'Biblioteca y búsqueda',
        'Explora canciones, álbumes, artistas, géneros o carpetas del teléfono. Busca una canción o un vídeo en YouTube y añádelo a la cola junto a tus archivos. Puedes usar tu biblioteca sin iniciar sesión.',
      ],
      [
        'Portada, letras y vídeo',
        'Cambia de pestaña en el reproductor sin perder tu posición. Las letras y el vídeo dependen de la fuente. Para escuchar con la pantalla apagada, usa la reproducción en segundo plano. También tienes un minirreproductor, widgets y Android Auto.',
      ],
      [
        'Jam por Wi-Fi',
        'Conecta los teléfonos a la misma red. El anfitrión abre una Jam y decide si los demás pueden añadir pistas, cambiar su orden o controlar la reproducción. El audio sale del equipo anfitrión. Cada entrada de la cola se puede editar por separado, incluso si repites una canción.',
      ],
      [
        'Calidad y archivos',
        'El modo Auto adapta la calidad a la conexión. Elige Ahorro si usas datos móviles o Máx para pedir la mejor opción disponible. Al guardar audio o vídeo, revisa los formatos de la fuente. Para convertir a MP3 elige Fidelidad o Rápido.',
      ],
      [
        'Ecualizador y resumen de escucha',
        'El ecualizador del reproductor ajusta bandas de frecuencia. En esta demo selecciona Graves o Voz y escucha el cambio con auriculares. El resumen de escucha de la app se construye con la actividad del teléfono. La demo solo utiliza tres instrumentales originales.',
      ],
      [
        'Temas y controles',
        'Cambia entre el tema claro, oscuro, negro y Liquid Glass. Ajusta el acento, el tinte y la transparencia del cristal. Desde el reproductor puedes activar el temporizador, repetir una pista y alternar el orden aleatorio.',
      ],
    ],
  },
  {
    title: 'Liquid en Windows y Linux',
    tagline: 'Usa la ventana, la terminal interactiva o comandos sobre la misma cola.',
    chapters: [
      [
        'Windows y perfiles',
        'Extrae el ZIP portable completo en una carpeta con permiso de escritura. Abre liquid-desktop.exe y conserva juntos bin, data y los lanzadores. La ventana y la terminal deben usar el mismo perfil para compartir tareas.',
      ],
      [
        'Linux y terminal sin escritorio',
        'En Linux x86-64, extrae el TAR.GZ y ejecuta ./bin/liquid-desktop. La ventana usa X11 o Wayland, Fontconfig y un controlador Vulkan. Para usar Liquid por SSH puedes trabajar sin escritorio con ./bin/liquid tui o consultar tareas con ./bin/liquid jobs list. El paquete se construye en Ubuntu 24.04.',
      ],
      [
        'Enlaces y navegador',
        'Pulsa Ctrl+N para introducir una URL y elegir destino. Puedes iniciar la descarga o dejarla en cola. En Enlaces, revisa las direcciones recogidas desde el navegador, importa listas Metalink y descarta duplicados antes de confirmar.',
      ],
      [
        'Ventana y terminal',
        'Ctrl+K abre la paleta de comandos. En Windows usa liquid.exe tui para la terminal y liquid.exe jobs list para consultar la cola. Pulsa / en la terminal para buscar. El servicio local conserva la actividad cuando cierras la ventana.',
      ],
      [
        'Colas, límites y reglas',
        'Separa las descargas por destino y prioridad, limita la velocidad y elige cuántas pueden avanzar a la vez. En Automatizaciones puedes programar horarios y previsualizar reglas de extracción, subida o aviso antes de guardarlas.',
      ],
      [
        'Protocolos y biblioteca',
        'Filtra la lista por nombre con Ctrl+F. Junto a HTTP también puedes gestionar FTP, FTPS, SFTP y BitTorrent. Algunas funciones necesitan componentes adicionales. La biblioteca reúne el historial y los archivos terminados para localizarlos o compartirlos con equipos autorizados.',
      ],
    ],
  },
  {
    title: 'Del enlace a tu biblioteca',
    tagline: 'Revisa el formato, la calidad y el destino antes de guardar.',
    chapters: [
      [
        'Buscar o compartir',
        'Pega una dirección HTTPS, comparte desde otra app o busca dentro de SnapSeal. Puedes explorar vídeos, Shorts, canales y música. La disponibilidad de formatos depende de la publicación y del sitio.',
      ],
      [
        'Audio, vídeo e imágenes',
        'Toca la flecha de descarga y abre Más formatos. Si el origen lo permite, elige entre vídeo, una pista de audio o una imagen. El lápiz sirve para cambiar el nombre. La carpeta pública inicial es Download/SnapSeal.',
      ],
      [
        'Descargas por lotes',
        'Mantén pulsado un vídeo, marca los que quieres guardar y revisa el límite de calidad para el lote. En Mis archivos puedes pausar, continuar o cancelar tareas. Ajusta la política de red y el límite compartido de velocidad para las transferencias Kotlin.',
      ],
      [
        'Reproductor y bóveda',
        'Escucha en segundo plano, abre una ventana flotante de vídeo o navega por capítulos y subtítulos cuando existan. En Biblioteca puedes cambiar metadatos, recuperar archivos de la papelera y guardar contenido cifrado en la bóveda.',
      ],
      [
        'Conservar una descarga privada',
        'Una tarea privada guarda el progreso cifrado cuando la pausas o pierdes la conexión. Durante la transferencia pueden quedar fragmentos en el espacio privado de la app. Espera a que finalice la pausa y comprueba el estado antes de cerrar.',
      ],
      [
        'Elegir edición',
        'Las dos ediciones ARM64 incluyen Media3 y FFmpeg. La variante Kotlin usa los lectores propios. La edición con compatibilidad añade FFprobe y un adaptador opcional de yt-dlp para ampliar la cobertura de sitios.',
      ],
    ],
  },
  {
    title: 'Control entre PC y Android',
    tagline: 'Autoriza los dispositivos y elige desde cuál vas a trabajar.',
    chapters: [
      [
        'Vincular un teléfono',
        'Aegis es el nombre que verás en los dos dispositivos. Abre Aegis en el ordenador. En Android 8.0 o posterior, toca Vincular un equipo y escanea el QR firmado que muestra el PC. Revisa la solicitud en el ordenador y acepta solo el dispositivo que reconoces.',
      ],
      [
        'El escritorio en Android',
        'Selecciona el ordenador vinculado para ver la pantalla por WebRTC. Usa el móvil para mover el cursor y escribir. La conexión funciona en red local o por una ruta remota que hayas configurado expresamente.',
      ],
      [
        'Controlar Android desde el ordenador',
        'Autoriza cada teléfono o tableta por ADB. La integración de scrcpy permite abrir varios dispositivos dentro de la misma ventana de Windows y controlarlos con el teclado y el ratón. En Linux, scrcpy presenta cada móvil en una ventana independiente. El código QR se usa para la dirección contraria.',
      ],
      [
        'Archivos y terminal',
        'Abre una terminal SSH o transfiere archivos por SFTP si el equipo tiene el servicio configurado. La app conserva la identidad del servidor para las conexiones siguientes. El portapapeles de texto se puede habilitar por separado.',
      ],
      [
        'Linux, X11 y Wayland',
        'Instala el DEB en sistemas basados en Debian o el RPM en los que usen ese formato. En X11 puedes elegir el monitor. En Wayland, concede acceso mediante el portal de escritorio y PipeWire. Cambiar de pantalla requiere volver a dar permiso.',
      ],
      [
        'Dispositivos y versiones',
        'Revisa los equipos autorizados y retira el acceso de los que ya no utilices. Los paquetes de desarrollo se destinan a evaluación. La versión de producción sigue pendiente de certificación.',
      ],
    ],
  },
]

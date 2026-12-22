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
        'Temas y controles',
        'Cambia entre el tema claro, oscuro, negro y Liquid Glass. Ajusta el acento, el tinte y la transparencia del cristal. Desde el reproductor puedes activar el temporizador, repetir una pista y alternar el orden aleatorio.',
      ],
    ],
  },
  {
    title: 'Transferencias en Windows',
    tagline: 'Usa la ventana, la terminal interactiva o comandos sobre la misma cola.',
    chapters: [
      [
        'Primer inicio y perfil',
        'Extrae el ZIP portable completo en una carpeta con permiso de escritura. Abre liquid-desktop.exe y conserva juntos bin, data y los lanzadores. La ventana y la terminal deben usar el mismo perfil para compartir tareas.',
      ],
      [
        'Enlaces y navegador',
        'Pulsa Ctrl+N para introducir una URL y elegir destino. Puedes iniciar la descarga o dejarla en cola. En Enlaces, revisa las direcciones recogidas desde el navegador, importa listas Metalink y descarta duplicados antes de confirmar.',
      ],
      [
        'Ventana y terminal',
        'Ctrl+K abre la paleta de comandos. En la carpeta portable, liquid.exe tui abre la terminal interactiva y liquid.exe jobs list muestra los trabajos. Pulsa / en la terminal para buscar. El servicio local conserva la actividad cuando cierras la ventana.',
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
        'Abre AegisLink en el ordenador. En Aegis para Android, toca Vincular un equipo y escanea el QR firmado que muestra el PC. Revisa la solicitud en el ordenador y acepta solo el dispositivo que reconoces.',
      ],
      [
        'El escritorio en Android',
        'Selecciona el ordenador vinculado para ver la pantalla por WebRTC. Usa el móvil para mover el cursor y escribir. La conexión funciona en red local o por una ruta remota que hayas configurado expresamente.',
      ],
      [
        'Varios Android en Windows',
        'Autoriza cada teléfono o tableta por ADB. La integración de scrcpy permite abrir varios dispositivos dentro de la misma ventana de Windows y controlarlos con el teclado y el ratón. Es un flujo distinto al del QR para acceder al escritorio.',
      ],
      [
        'Archivos y terminal',
        'Abre una terminal SSH o transfiere archivos por SFTP si el equipo tiene el servicio configurado. La app conserva la identidad del servidor para las conexiones siguientes. El portapapeles de texto se puede habilitar por separado.',
      ],
      [
        'Dispositivos y versiones',
        'Revisa los equipos autorizados y retira el acceso de los que ya no utilices. Los paquetes de desarrollo se destinan a evaluación. La versión de producción sigue pendiente de certificación.',
      ],
    ],
  },
]

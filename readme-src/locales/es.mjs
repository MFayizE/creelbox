const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — shell de escritorio multiplataforma
- **React 19** + **TypeScript** — interfaz de usuario
- **Tailwind CSS v4** — estilos
- **Zustand** — gestión de estado
- **yt-dlp** + **ffmpeg** — motor de descarga y muxing (se obtienen en runtime: yt-dlp se mantiene actualizado; ffmpeg/ffprobe se instalan una sola vez y se conservan entre actualizaciones)
- **Vite** + **electron-vite** — herramientas de compilación
- **Vitest** + **Playwright** — pruebas unitarias y de extremo a extremo

</details>

<details>
<summary><strong>Requisitos previos y configuración por plataforma — Todas, Windows, macOS y Linux</strong></summary>

### Todas las plataformas

| Herramienta | Versión | Instalación |
| --- | --- | --- |
| Git | cualquiera | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` o \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` o \`packageManager\` en \`package.json\` |

Recomendado: instala \`mise\` y ejecuta \`mise install\` en el repositorio clonado. Sin mise, activa manualmente Node.js desde \`.node-version\` y Bun desde \`package.json\` antes de \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desarrollo de escritorio con C++) y Python pueden ser necesarios para recompilaciones nativas.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Tras clonar, ejecuta \`mise trust && mise install\` dentro del repositorio. Si tu shell ya usa \`fnm\`, \`nvm\` o un Bun de Homebrew, activa mise en \`~/.zshrc\` para que Creelbox use Node.js 24.21.0 y Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Dependencias de compilación y runtime de Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Solo para pruebas E2E (Electron necesita pantalla)
sudo apt install -y xvfb
\`\`\`

</details>

### Clonar y ejecutar

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Compilar y empaquetar

\`\`\`bash
bun run build        # comprobación de tipos + compilación
bun run dist         # empaquetar para el sistema operativo actual
bun run dist:win     # empaquetar objetivos de Windows desde un host compatible
\`\`\`

> \`bun run bootstrap\` instala dependencias, recompila módulos nativos de Electron, verifica Electron, prepara ffmpeg/ffprobe embebidos para desarrollo e instala Playwright Chromium. Las compilaciones de lanzamiento obtienen yt-dlp, ffmpeg y ffprobe limpiamente en runtime dentro de tu carpeta de datos de la app — ninguno se incluye dentro del instalador.`;

export const es = {
  icon_alt: "Icono de Creelbox",
  hero_image_alt: "Creelbox: la pantalla URL con un enlace listo para descargar, junto al navegador integrado.",
  hero_banner_line1: "Pega un enlace",
  hero_banner_line2: "o solo navega.",
  title: "**El descargador de vídeo universal** para YouTube y más de 2000 sitios — con un navegador real integrado.<br />Gratuito, de código abierto y tuyo para siempre en **Windows, macOS, Linux y Android**.",
  tagline: "Sin anuncios. Sin cuentas. Sin ventas adicionales. Nada sale de tu equipo salvo la propia descarga.",
  read_in_label: "Leer en:",
  read_in_summary: "Lee este README en {{LANG_COUNT}} idiomas",
  badge_release_alt: "Versión",
  badge_build_alt: "Compilación",
  badge_website_alt: "Sitio web",
  badge_platforms_alt: "Plataformas",
  badge_license_alt: "Licencia",
  badge_i18n_alt: "Idiomas",
    cta_website: "Sitio web",
cta_latest: "↓ Instalar Creelbox",
  cta_screens: "Ver las pantallas",
  cta_source: "Compilar desde el código fuente",
  cta_issue: "Informar de un problema",
  last_updated: "Última actualización: {{LAST_UPDATED}}.",
  toc_heading: "Contenido",
  nav_start: "3 formas de bajar",
  nav_screens: "Las 4 pantallas",
  nav_can: "Qué descarga",
  nav_sites: "Más de 2000 sitios",
  nav_install: "Instalar",
  nav_privacy: "Privacidad",
  nav_faq: "Preguntas",
  nav_tech: "Compilar",
  start_h2: "Tres formas de iniciar una descarga",
  start_paste_h3: "Pega un enlace",
  start_paste: "Copia una dirección en cualquier lugar y Creelbox la tendrá lista al volver. Un clic la envía directo a la cola con tu perfil activo; otro clic más abre el selector de formato paso a paso.",
  start_browse_h3: "Navega hasta él",
  start_browse: "**Explorar** es un navegador real con pestañas integrado en la propia aplicación. Encuentra un vídeo como sueles hacerlo, haz clic en **Descargar**, haz clic derecho en cualquier enlace o captura varios streams con el detector de la página.",
  start_hotkey_h3: "Usa el atajo",
  start_hotkey: "Pulsa el atajo global (`Ctrl+Shift+D` / `Cmd+Shift+D`) desde cualquier aplicación para poner en cola el enlace del portapapeles sin cambiar de ventana, así las descargas empiezan mientras sigues leyendo.",
  screens_h2: "Las cuatro pantallas",
  screen_url_h3: "URL",
  screen_url_subtitle: "Enlaces sueltos y lotes",
  screen_url: "Pega un enlace y Creelbox lee qué hay realmente ahí —un vídeo único, una playlist, un canal o una emisión en directo— y te ofrece las opciones adecuadas. Pega varios enlaces a la vez y los duplicados se limpian automáticamente.",
  screen_explore_h3: "Explorar",
  screen_explore_subtitle: "Navegador integrado en vivo",
  screen_explore: "Un navegador real con pestañas activas: sal de una pestaña y vuelve para encontrarla en el mismo punto y reproduciéndose. Inicia sesión una vez aquí para descargar vídeos privados o de miembros sin exportar ningún archivo de cookies, además de contar con un detector de streams para la página actual.",
  screen_downloads_h3: "Descargas",
  screen_downloads_subtitle: "Cola e inspector",
  screen_downloads: "Todo lo que está en curso y terminado, en una tabla ordenable y con búsqueda o en tarjetas amplias. Filtra por estado, tipo o sitio; actúa en lote sobre las filas marcadas; inspecciona los archivos creados, sus rutas y los registros en bruto en el panel lateral.",
  screen_profiles_h3: "Perfiles",
  screen_profiles_subtitle: "Recetas de descarga guardadas",
  screen_profiles: "Un perfil es una respuesta guardada a <em>«¿cómo debería descargarse esto?»</em> — resolución, códec, subtítulos, SponsorBlock, carpeta y nombre de archivo. Fija hasta 5 en la barra rápida de URL o asígnalos por cada elemento de una playlist.",
  more_screenshots_summary: "Más capturas — URLs en lote, Editor de perfiles, Inicio de sesión en Explorar, 8K HDR, Recorte y Temas",
  shot_bulk_cap: "Filas en lote de URLs",
  shot_editor_cap: "Editor de perfiles y tokens de nombre de archivo",
  shot_explore_cap: "Guía de seguridad para iniciar sesión en Explorar",
  shot_8k_cap: "8K HDR y selección de códec",
  shot_audio_cap: "Pistas de audio en varios idiomas",
  shot_part_cap: "Selector de rango y clips por capítulos",
  shot_per_item_cap: "Anulaciones de perfil por elemento en playlist",
  shot_themes_cap: "Temas oscuro y claro",
  android_h2: "Creelbox para Android",
  android_intro: "Experiencia móvil nativa para **Android 8.0+ (64 bits: `arm64-v8a`, `x86_64`)** — creada con Capacitor, `yt-dlp` + QuickJS-ng integrados, fusión HD sin pérdidas en el dispositivo mediante `MediaMuxer`, recepción desde el menú de compartir (`Share → Creelbox`), navegador Explorar integrado sin anuncios con detección en vivo de enlaces de la página, selector de carpeta SAF y descargas en segundo plano mediante un servicio en primer plano. No se admiten dispositivos Android de 32 bits.",
  android_shot_pull: "Descarga y perfiles rápidos",
  android_shot_explore: "Explorar y detector en vivo",
  android_shot_downloads: "Descargas y progreso en vivo",
  android_shot_profiles: "Perfiles personalizados",
  can_h2: "Qué puede descargar",
  can_quality_h3: "Imagen y sonido",
  can_quality_summary: "• Hasta **8K (4320p) / 4K HDR10** a 60 fps o formatos compactos de 480p–720p<br/>• **Mejor imagen (AV1 · VP9)** o **TV inteligente (MP4 · H.264)**<br/>• Omite por defecto los streams de YouTube **reescalados con IA**<br/>• Estéreo compatible, audio **Surround / Dolby** y pistas multiidioma<br/>• **Solo audio** (tal cual o en MP3, M4A, Opus, WAV, FLAC) y solo subtítulos",
  can_quality_1: "Hasta **8K (4320p)**, pasando por 4K UHD, 1440p, 1080p, 720p e inferiores",
  can_quality_2: "**60 fps y HDR10** conservados tal cual, sin aplanar",
  can_quality_3: "**AV1, VP9 y H.264** — elige el códec o deja que un perfil prefiera uno",
  can_quality_4: "Pistas de audio **Surround y Dolby** cuando el sitio las ofrece",
  can_quality_5: "**Varios idiomas de audio** en un mismo vídeo, elegidos en cada descarga",
  can_quality_6: "**Solo audio**, conservado tal cual o convertido a MP3, M4A, Opus, WAV o FLAC",
  can_pick_h3: "Elegir qué llevarte",
  can_pick_summary: "• Vídeos sueltos, Mixes, playlists, canales y emisiones en directo<br/>• Elige rangos (p. ej., `1–10`), capítulos, recortes exactos por fotograma o pistas concretas<br/>• **Asigna perfiles distintos a cada elemento de la playlist**<br/>• **SponsorBlock** — marca como capítulos o recorta 7 categorías de segmentos<br/>• Incrusta capítulos, metadatos, carátulas y playlists `.m3u`",
  can_pick_1: "**Parte de un vídeo** — arrastra un rango o elige capítulos, con corte exacto al fotograma cuando lo necesites",
  can_pick_2: "**Playlists y canales** — todo completo, los primeros N o los que marques",
  can_pick_3: "**Subtítulos** en cualquier idioma disponible en el sitio, incrustados o junto al archivo, con subtítulos automáticos si no hay otros",
  can_pick_4: "Segmentos de **SponsorBlock** marcados como capítulos o recortados",
  can_pick_5: "**Miniaturas, capítulos y metadatos** escritos dentro del archivo",
  can_where_h3: "Dónde se guarda",
  can_where_summary: "• Destino global o anulaciones de carpeta por perfil<br/>• Subcarpetas automáticas por perfil y playlist con listas `.m3u`<br/>• **14 tokens de nombre de archivo** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Usa `/` en las plantillas para ordenar automáticamente en subcarpetas anidadas<br/>• Ritmo suave de peticiones y límites de velocidad para evitar bloqueos",
  can_where_1: "Una carpeta por perfil, o una sola para todo",
  can_where_2: "Nombres de archivo mediante plantilla — título, autor, fecha, resolución, índice",
  can_where_3: "Playlists guardadas como carpetas, con un `.m3u` al lado",
  can_where_4: "Varias descargas a la vez, con límite de velocidad si quieres",
  sites_h2: "Sitios",
  sites_line: "Creelbox descarga desde **YouTube** y **más de 2000 otros sitios de vídeo, audio y retransmisión** — incluidos Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion y PeerTube. Impulsado por motores `yt-dlp` y `FFmpeg` gestionados en runtime que se actualizan automáticamente dentro de la app sin configurar nada por línea de comandos.",
  dl_h2: "Instalar",
  dl_requirements: "**Requisitos:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon e Intel) · Linux x86_64 (AppImage, Flatpak o tar.gz) · Android 8.0+ (APK de 64 bits) — no se necesita Python, FFmpeg ni herramientas de línea de comandos.",
  dl_oneline_note: "El script de instalación de Linux instala la compilación `x86_64` en `~/.local/bin` y avisa si `~/.local/bin` aún no está en tu PATH.",
  dl_platform_col: "Plataforma",
  dl_format_col: "Descarga",
  dl_notes_col: "Notas",
  dl_win_package_note: "Instalador NSIS estándar (`Setup.exe`), versión portátil (`.exe`, comparte `%APPDATA%\\creelbox`) o Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Arrástralo a `Applications` (Apple Silicon e Intel) o instálalo mediante el cask de Homebrew.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), paquete Flatpak o archivo portátil `.tar.gz`.",
  dl_android_package_note: "APK de 64 bits para Android 8.0+ (`arm64-v8a`, `x86_64` o `universal` de 64 bits) con actualizador integrado; no se admite Android de 32 bits.",
  dl_cli_summary: "Comandos de Homebrew e instalador de una sola línea",
  dl_grab: "Obtener la última versión",
  dl_win_first_h3: "Windows: primer inicio",
  dl_win_smartscreen_intro: "Creelbox aún no está firmado con certificado de código, por lo que Windows SmartScreen te avisará la primera vez. Elige **Más información** y luego **Ejecutar de todas formas**. Las sumas de comprobación publicadas con cada versión te permiten verificar el archivo antes de ejecutarlo.",
  dl_macos_first_h3: "macOS: primer inicio",
  dl_macos_first: "El cask de Homebrew se encarga de esto por ti. Si descargaste el `.dmg` directamente, macOS bloqueará el primer inicio; abre **Ajustes del sistema → Privacidad y seguridad** y elige **Abrir de todas formas**, o elimina el indicador de cuarentena:",
  dl_linux_first_h3: "Linux: primer inicio",
  dl_linux_first: "El AppImage necesita el permiso de ejecución (`chmod +x`). Las compilaciones Flatpak y tar.gz funcionan tal cual. En Wayland, Creelbox usa el portal para los cuadros de diálogo de archivos y los atajos globales (confirma o asigna el atajo en los ajustes de atajos de teclado de tu escritorio si es necesario); el descifrado de cookies del navegador usa el Secret Service del escritorio (`org.freedesktop.secrets`). Si la ventana se abre en blanco por un problema con el controlador de GPU, crea `argv.json` en tu carpeta de datos de usuario con `{\"disable-hardware-acceleration\": true}` y reinicia.",
  shot_smartscreen_more_alt: "Windows SmartScreen, con Más información resaltado",
  shot_smartscreen_run_alt: "Windows SmartScreen, con Ejecutar de todas formas resaltado",
  privacy_h2: "Privacidad",
  privacy_tip_title: "Local primero por diseño.",
  privacy_tip_body: "Creelbox no tiene cuentas de usuario, ni anuncios, ni rastreo. Tus descargas, perfiles y sesiones del navegador de Explorar se quedan estrictamente en tu propio equipo.",
  privacy_1: "**Nada sale sin pedir permiso.** El único tráfico que genera Creelbox de forma predeterminada es hacia los sitios que indicas, hacia GitHub para sus propias actualizaciones y las herramientas `yt-dlp` / `FFmpeg` en tiempo de ejecución, y una solicitud a YouTube al iniciar para preparar los tokens de sesión.",
  privacy_2: "**Señal anónima opcional (desactivada por defecto):** Si se activa en *Ajustes → Comportamiento*, envía un aviso diario solo con la versión de la app, canal de instalación, sistema operativo, idioma, país y estado de configuración del motor — **nunca IDs, URLs, títulos de vídeo ni nombres de archivo**.",
  privacy_3: "**Los inicios de sesión permanecen aislados.** Las sesiones de Explorar viven en un perfil de navegador aislado en el disco; cuando descargas desde un sitio en el que has iniciado sesión, las cookies se leen y copian en este equipo, se envían solo al sitio desde el que descargas y nunca se envían a Creelbox.",
  privacy_4: "**Tu biblioteca son archivos normales.** La configuración, el estado de la cola, los inicios de sesión de Explorar y las herramientas descargadas viven en tu carpeta de datos de usuario (`%APPDATA%\\creelbox` en Windows, incluida la versión portátil/Scoop, `~/Library/Application Support/creelbox` en macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` en Linux y `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` en Flatpak); al desinstalar se deja esta carpeta intacta a menos que elijas eliminarla. *Guardar diagnósticos* elimina tu nombre de usuario y ruta del sistema operativo antes de empaquetar los registros.",
  privacy_warn_title: "Aviso sobre la cuenta al usar Cookies / Inicio de sesión de Explorar:",
  privacy_warn_body: "Sitios como YouTube pueden marcar —y a veces restringir— las cuentas cuyas cookies utilizan herramientas de descarga. Si inicias sesión dentro de Explorar para vídeos privados o con restricción de edad, usa una cuenta secundaria siempre que sea posible.",
  faq_h2: "Preguntas frecuentes",
  faq_q1: "¿Necesito instalar yt-dlp o FFmpeg por mi cuenta?",
  faq_a1: "No. Creelbox descarga ambos en el primer arranque y mantiene yt-dlp actualizado por sí solo. FFmpeg se instala una vez y se conserva entre actualizaciones.",
  faq_q2: "¿Por qué hay un navegador dentro de un descargador?",
  faq_a2: "Porque algunos vídeos solo existen para una cuenta que pueda verlos, y porque encontrar un vídeo es más fácil que copiar su dirección. Iniciar sesión dentro de Explorar permite que Creelbox descargue tus propios vídeos privados y tus listas Ver más tarde y Vídeos que te gustan sin tener que exportar un archivo de cookies.",
  faq_q3: "¿Es buena idea usar una segunda cuenta?",
  faq_a3: "Para YouTube, sí. Descargar mucho desde una misma cuenta puede llamar la atención sobre ella. Creelbox sugiere una cuenta secundaria en el primer uso por ese motivo, y la decisión es tuya.",
  faq_q4: "¿Dejará de funcionar cuando cambie un sitio?",
  faq_a4: "A veces, brevemente. yt-dlp es quien se adapta y Creelbox lo mantiene actualizado automáticamente, así que la mayoría de los fallos se corrigen solos sin necesidad de actualizar la app.",
  faq_q5: "¿Por qué «Mejor imagen» (AV1 / VP9) a veces no se reproduce en QuickTime o en televisores antiguos?",
  faq_a5: "AV1 y VP9 ofrecen la mayor nitidez con el menor tamaño de archivo y se reproducen sin problemas en VLC, mpv y los navegadores modernos. Para garantizar compatibilidad en televisores antiguos, QuickTime o editores de vídeo, elige cualquier perfil **TV inteligente (MP4 · H.264)**.",
  faq_q6: "¿Puedo descargar solo el audio o evitar límites en playlists grandes?",
  faq_a6: "Sí — extrae el audio tal cual o conviértelo a MP3, M4A, Opus, WAV o FLAC con carátula y etiquetas incrustadas. Para playlists grandes, mantén **Descargas suaves** en *Equilibrado* o *Cuidadoso* en *Ajustes → Red* y deja *Descargas a la vez* en un valor bajo (1–2).",
  faq_q7: "¿En cuántos idiomas está disponible la app?",
  faq_a7: "La interfaz está traducida a {{LANG_COUNT}} idiomas y sigue por defecto el idioma de tu sistema.",
  faq_q8: "¿Es legal?",
  faq_a8: "Descargar algo que tienes derecho a tener lo es. Descargar algo sobre lo que no tienes derecho no lo es, y ninguna herramienta cambia eso. Consulta las condiciones más abajo.",
  trouble_h2: "Cuando algo sale mal",
  trouble_intro: "1. **Inspecciona el registro de la fila:** En la pantalla *Descargas*, selecciona el elemento fallido y abre la pestaña **Registros** en el inspector derecho para ver el mensaje exacto del motor.\n2. **Guarda un archivo de diagnóstico:** Ve a *Ajustes → Comportamiento → Guardar archivo de diagnóstico* para empaquetar versiones y registros recientes sin la ruta de tu carpeta de usuario.\n3. **Abre un issue:** Adjunta ese archivo en [GitHub Issues](https://github.com/MFayizE/creelbox/issues) para que podamos reproducirlo y solucionarlo rápido.",
  trouble_terminal_summary: "Ejecutar desde terminal para ver registros detallados de inicio (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Adjunta el archivo generado o la salida de la terminal a tu informe del problema.",
  tech_h2: "Bajo el capó",
  tech_content: TECH_CONTENT,
  contrib_h2: "Contribuir",
  contrib_line: "Los informes de errores, traducciones ({{LANG_COUNT}} idiomas), mejoras de interfaz y pull requests son bienvenidos. Lee [`CONTRIBUTING.md`](CONTRIBUTING.md) para ver los commits convencionales, fragmentos de changelog, reglas de PR solo en inglés y comprobaciones obligatorias, y [`AGENTS.md`](AGENTS.md) para la arquitectura del código.",
  tos_h2: "Términos de uso y licencia",
  tos_note: "Creelbox es una herramienta de escritorio de propósito general para uso personal. Lo que descargues con ella, y si tienes derecho a hacerlo, es responsabilidad tuya — incluidas las condiciones del sitio y las leyes de propiedad intelectual donde vives. No la uses para copiar ni redistribuir obras sobre las que no tengas derechos; los autores no aceptan ninguna responsabilidad por un mal uso.",
  license_h2: "Licencia",
  license_note: "Publicado bajo la [**Licencia Pública General de GNU v3.0 o posterior (GPLv3)**](LICENSE) — gratuito, de código abierto y tuyo para siempre. Creelbox comenzó como un fork de [Arroxy](https://github.com/Arroxy/Arroxy), de [Antonio Orionus](https://github.com/antonio-orionus), cuyos avisos de copyright permanecen en `LICENSE` y `THIRD_PARTY_NOTICES.txt` tal como exige dicha licencia; Creelbox no es ese proyecto, no lleva nada de su marca y no cuenta con el respaldo ni el soporte de su autor. Los errores de esta aplicación deben reportarse en [este repositorio](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Volver arriba",
  footer_credit: "GPLv3 · Creado por <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

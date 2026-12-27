const TECH_CONTENT = `<details>
<summary><strong>Tecnoloxía</strong></summary>

- **Electron** — contedor de escritorio multiplataforma
- **React 19** + **TypeScript** — interface de usuario
- **Tailwind CSS v4** — estilos
- **Zustand** — xestión do estado
- **yt-dlp** + **ffmpeg** — motor de descarga e multiplexado (obtidos en execución: yt-dlp mantense actualizado; ffmpeg/ffprobe instálanse unha vez e consérvanse entre actualizacións)
- **Vite** + **electron-vite** — ferramentas de compilación
- **Vitest** + **Playwright** — probas unitarias e de extremo a extremo

</details>

<details>
<summary><strong>Requisitos previos e configuración — Todas as plataformas, Windows, macOS e Linux</strong></summary>

### Todas as plataformas

| Ferramenta | Versión | Instalación |
| --- | --- | --- |
| Git | calquera | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` ou \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` ou \`package.json\` \`packageManager\` |

Recomendado: instala \`mise\` e despois executa \`mise install\` no repositorio clonado. Sen mise, activa manualmente Node.js desde \`.node-version\` e Bun desde \`package.json\` antes de \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Pode que fagan falta Visual Studio Build Tools (Desenvolvemento de escritorio con C++) e Python para as recompilacións nativas.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Despois de clonar, executa \`mise trust && mise install\` desde o directorio do proxecto. Se o teu shell xa usa \`fnm\`, \`nvm\` ou un Bun de Homebrew, activa mise en \`~/.zshrc\` para que Creelbox use Node.js 24.21.0 e Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Dependencias de compilación e de execución de Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Só para probas E2E (Electron precisa unha pantalla)
sudo apt install -y xvfb
\`\`\`

</details>

### Clonar e executar

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Compilar e empaquetar

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # empaqueta para o SO actual
bun run dist:win     # empaqueta os destinos de Windows nun host compatible
\`\`\`

> \`bun run bootstrap\` instala as dependencias, recompila os módulos nativos de Electron, verifica Electron, prepara ffmpeg/ffprobe integrados para o desenvolvemento e instala Playwright Chromium. As compilacións de publicación obteñen yt-dlp, ffmpeg e ffprobe en execución no cartafol de datos da túa aplicación; ningunha delas vai dentro do instalador.`;

export const gl = {
  icon_alt: "Icona de Creelbox",
  hero_image_alt: "Creelbox: a pantalla de URL cunha ligazón lista para descargar, xunto ao navegador integrado.",
  hero_banner_line1: "Pega unha ligazón,",
  hero_banner_line2: "ou simplemente navega.",
  title: "**O descargador de vídeo universal** para YouTube e máis de 2000 sitios — cun navegador real integrado.<br />Gratuíto, de código aberto e teu para sempre en **Windows, macOS, Linux e Android**.",
  tagline: "Sen anuncios. Sen contas. Sen pagos ocultos. Nada sae do teu equipo agás a propia descarga.",
  read_in_label: "Ler en:",
  read_in_summary: "Ler este README en {{LANG_COUNT}} idiomas",
  badge_release_alt: "Versión",
  badge_build_alt: "Compilación",
  badge_website_alt: "Sitio web",
  badge_platforms_alt: "Plataformas",
  badge_license_alt: "Licenza",
  badge_i18n_alt: "Idiomas",
    cta_website: "Sitio web",
cta_latest: "↓ Instalar Creelbox",
  cta_screens: "Ver as pantallas",
  cta_source: "Compilar desde o código fonte",
  cta_issue: "Informar dun problema",
  last_updated: "Última actualización: {{LAST_UPDATED}}.",
  toc_heading: "Contido",
  nav_start: "3 xeitos de descargar",
  nav_screens: "As 4 pantallas",
  nav_can: "Que descarga",
  nav_sites: "Máis de 2000 sitios",
  nav_install: "Instalar",
  nav_privacy: "Privacidade",
  nav_faq: "Preguntas",
  nav_tech: "Compilación",
  start_h2: "Tres xeitos de iniciar unha descarga",
  start_paste_h3: "Pega unha ligazón",
  start_paste: "Copia un enderezo en calquera lugar e Creelbox térao agardando cando volvas. Cun clic envíase directamente á cola co teu perfil activo; con outro ábrese o selector de formato paso a paso.",
  start_browse_h3: "Navega ata ela",
  start_browse: "**Explorar** é un navegador real con varias lapelas integrado na propia aplicación. Atopa un vídeo como fas normalmente, preme en **Descargar**, fai clic co botón dereito en calquera ligazón ou colle varios fluxos co detector da páxina.",
  start_hotkey_h3: "Usa o atallo",
  start_hotkey: "Preme o atallo global (`Ctrl+Shift+D` / `Cmd+Shift+D`) desde calquera aplicación para poñer na cola a ligazón que teñas no portapapeis sen cambiar de xanela, para que as descargas comecen mentres segues lendo.",
  screens_h2: "As catro pantallas",
  screen_url_h3: "URL",
  screen_url_subtitle: "Ligazóns soltas e lotes",
  screen_url: "Pega unha ligazón e Creelbox le o que hai realmente —un vídeo individual, unha lista de reprodución, unha canle ou unha emisión en directo— e ofréceche as opcións axeitadas. Pega varias ligazóns á vez e os duplicados límpanse automaticamente.",
  screen_explore_h3: "Explorar",
  screen_explore_subtitle: "Navegador integrado en vivo",
  screen_explore: "Un navegador real con lapelas activas: deixa unha lapela e volve atopala tal cal a deixaches e reproducíndose. Inicia sesión aquí unha vez para descargar vídeos privados ou para membros sen exportar ningún ficheiro de cookies, ademais dun detector de fluxos para a páxina actual.",
  screen_downloads_h3: "Descargas",
  screen_downloads_subtitle: "Cola e inspector",
  screen_downloads: "Todo o que está en curso e rematado, nunha táboa ordenable e con busca ou en tarxetas amplas. Filtra por estado, tipo ou sitio; actúa en lote sobre as filas marcadas; inspecciona os ficheiros creados, as rutas e os rexistros sen procesar no panel lateral.",
  screen_profiles_h3: "Perfís",
  screen_profiles_subtitle: "Receitas de descarga gardadas",
  screen_profiles: "Un perfil é unha resposta gardada a <em>«como se debe descargar isto?»</em> — resolución, códec, subtítulos, SponsorBlock, cartafol e nome de ficheiro. Fixa ata 5 na barra rápida de URL ou asígnaos por elemento da lista.",
  more_screenshots_summary: "Máis capturas — URLs en lote, editor de perfís, inicio de sesión en Explorar, 8K HDR, recorte e temas",
  shot_bulk_cap: "Filas de URLs en lote",
  shot_editor_cap: "Editor de perfís e tokens de nome de ficheiro",
  shot_explore_cap: "Guía de seguridade para o inicio de sesión en Explorar",
  shot_8k_cap: "Selección de 8K HDR e códec",
  shot_audio_cap: "Pistas de audio en varios idiomas",
  shot_part_cap: "Control deslizante de treito e clips por capítulos",
  shot_per_item_cap: "Sobrescritura de perfil por elemento na lista",
  shot_themes_cap: "Temas escuro e claro",
  android_h2: "Creelbox para Android",
  android_intro: "Experiencia móbil nativa para **Android 8.0+ (64 bits: `arm64-v8a`, `x86_64`)** — construída con Capacitor, `yt-dlp` + QuickJS-ng integrados, fusión HD sen perdas no dispositivo mediante `MediaMuxer`, entrada desde a folla de compartir (`Share → Creelbox`), navegador Explorar integrado sen anuncios con detección de ligazóns da páxina en directo, selector de cartafol de gardado SAF e descargas en segundo plano mediante servizo en primeiro plano. Os dispositivos Android de 32 bits non son compatibles.",
  android_shot_pull: "Descarga e perfís rápidos",
  android_shot_explore: "Explorar e detector en directo",
  android_shot_downloads: "Descargas e progreso en directo",
  android_shot_profiles: "Perfís personalizados",
  can_h2: "O que pode descargar",
  can_quality_h3: "Imaxe e son",
  can_quality_summary: "• Ata **8K (4320p) / 4K HDR10** a 60 fps ou 480p–720p compacto<br/>• **Mellor imaxe (AV1 · VP9)** ou **Smart TV (MP4 · H.264)**<br/>• Omite os fluxos **escalados con IA** de YouTube de xeito predeterminado<br/>• Estéreo compatible, audio **envolvente / Dolby** e pistas en varios idiomas<br/>• **Só audio** (tal cal ou en MP3, M4A, Opus, WAV, FLAC) e só subtítulos",
  can_quality_1: "Ata **8K (4320p)**, pasando por 4K UHD, 1440p, 1080p, 720p e inferiores",
  can_quality_2: "**60 fps e HDR10** conservados tal cal, sen aplanar",
  can_quality_3: "**AV1, VP9 e H.264** — escolle o códec ou deixa que un perfil dea preferencia a un",
  can_quality_4: "Pistas de audio **envolvente e Dolby** cando o sitio as ofrece",
  can_quality_5: "**Varios idiomas de audio** nun mesmo vídeo, escollidos en cada descarga",
  can_quality_6: "**Só audio**, conservado tal cal ou convertido a MP3, M4A, Opus, WAV ou FLAC",
  can_pick_h3: "Escoller que coller",
  can_pick_summary: "• Vídeos individuais, Mixes, listas de reprodución, canles e emisións en directo<br/>• Escolle intervalos (p. ex., `1–10`), capítulos, recortes exactos por fotograma ou pistas concretas<br/>• **Asigna perfís distintos a cada elemento da lista**<br/>• **SponsorBlock** — marca como capítulos ou corta 7 categorías de segmentos<br/>• Incorpora capítulos, metadatos, portadas e listas `.m3u`",
  can_pick_1: "**Parte dun vídeo** — arrastra un treito ou escolle capítulos, cun corte exacto cando precises o fotograma",
  can_pick_2: "**Listas e canles** — todo, os primeiros N ou os que marques",
  can_pick_3: "**Subtítulos** en calquera idioma dispoñible no sitio, incorporados ou xunto ao ficheiro, con subtítulos automáticos cando non haxa outros",
  can_pick_4: "Segmentos de **SponsorBlock** marcados como capítulos ou cortados",
  can_pick_5: "**Miniaturas, capítulos e metadatos** escritos dentro do ficheiro",
  can_where_h3: "Onde vai",
  can_where_summary: "• Destino global ou sobrescritura de cartafol por perfil<br/>• Subcartafoles automáticos por perfil e por lista con listas `.m3u`<br/>• **14 tokens de nome de ficheiro** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Usa `/` nos modelos para ordenar automaticamente en cartafoles aniñados<br/>• Ritmo moderado de solicitudes e límites de velocidade para evitar bloqueos",
  can_where_1: "Un cartafol por perfil ou un para todo",
  can_where_2: "Nomes de ficheiro a partir dun modelo — título, autor, data, resolución, índice",
  can_where_3: "Listas gardadas en cartafoles, cun `.m3u` ao carón",
  can_where_4: "Varias descargas á vez, cun límite de velocidade se o queres",
  sites_h2: "Sitios",
  sites_line: "Creelbox descarga de **YouTube** e de **máis de 2000 outros sitios de vídeo, audio e emisións** — incluídos Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion e PeerTube. Impulsado polos motores `yt-dlp` e `FFmpeg` xestionados en execución que se actualizan automaticamente dentro da aplicación sen ningunha configuración por liña de comandos.",
  dl_h2: "Instalación",
  dl_requirements: "**Requisitos:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon e Intel) · Linux x86_64 (AppImage, Flatpak ou tar.gz) · Android 8.0+ (APK de 64 bits) — non fai falta Python, FFmpeg nin ferramentas de liña de ordes.",
  dl_oneline_note: "O script de instalación de Linux instala a compilación `x86_64` en `~/.local/bin` e avisa se `~/.local/bin` aínda non está no teu PATH.",
  dl_platform_col: "Plataforma",
  dl_format_col: "Descarga",
  dl_notes_col: "Notas",
  dl_win_package_note: "Instalador NSIS estándar (`Setup.exe`), portátil (`.exe`, comparte `%APPDATA%\\creelbox`) ou Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Arrastra a `Applications` (Apple Silicon e Intel), ou instala mediante o cask de Homebrew.",
  dl_linux_package_note: "AppImage `x86_64` (`chmod +x`), paquete Flatpak ou arquivo portátil `.tar.gz`.",
  dl_android_package_note: "APK de 64 bits para Android 8.0+ (`arm64-v8a`, `x86_64` ou `universal` de 64 bits) con actualizador integrado na aplicación; Android de 32 bits non é compatible.",
  dl_cli_summary: "Comandos de Homebrew e instalador nunha liña",
  dl_grab: "Obter a última versión",
  dl_win_first_h3: "Primeiro inicio en Windows",
  dl_win_smartscreen_intro: "Creelbox aínda non ten sinatura de código, polo que Windows SmartScreen avisarate a primeira vez. Escolle **Máis información** e despois **Executar de todos os xeitos**. As sumas de verificación publicadas en cada versión permítenche comprobar o ficheiro antes de executalo.",
  dl_macos_first_h3: "Primeiro inicio en macOS",
  dl_macos_first: "O cask de Homebrew encárgase diso por ti. Se descargaches o `.dmg` directamente, macOS bloqueará o primeiro inicio; abre **Configuración do sistema → Privacidade e seguridade** e escolle **Abrir igualmente**, ou elimina a marca de corentena:",
  dl_linux_first_h3: "Primeiro inicio en Linux",
  dl_linux_first: "O AppImage precisa do permiso de execución (`chmod +x`). As compilacións Flatpak e tar.gz execútanse tal como veñen. En Wayland, Creelbox usa o portal para os diálogos de ficheiros e os atallos globais (confirma ou asigna o atallo na configuración de Atallos de teclado do teu escritorio se é necesario); o descifrado das cookies do navegador usa o Secret Service do escritorio (`org.freedesktop.secrets`). Se a xanela se abre en branco por un problema co controlador GPU, crea `argv.json` no teu cartafol de datos de usuario con `{\"disable-hardware-acceleration\": true}` e reinicia.",
  shot_smartscreen_more_alt: "Windows SmartScreen con «Máis información» resaltado",
  shot_smartscreen_run_alt: "Windows SmartScreen con «Executar de todos os xeitos» resaltado",
  privacy_h2: "Privacidade",
  privacy_tip_title: "Deseñado primeiro para o teu equipo.",
  privacy_tip_body: "Creelbox non ten contas de usuario, nin anuncios, nin seguimento. As túas descargas, perfís e sesións do navegador Explorar quedan estritamente no teu propio equipo.",
  privacy_1: "**Nada sae sen preguntar.** O único tráfico que Creelbox fai por defecto é aos sitios aos que o dirixes, a GitHub para as súas propias actualizacións e as ferramentas en tempo de execución `yt-dlp` / `FFmpeg`, e unha solicitude a YouTube ao iniciar para preparar os tokens de sesión.",
  privacy_2: "**Sinal anónimo de actividade opcional (desactivado por defecto):** Se o activas en *Configuración → Comportamento*, envía un aviso diario só coa versión da aplicación, canle de instalación, SO, idioma, país e estado da configuración do motor — **nunca IDs, URLs, títulos de vídeos nin nomes de ficheiros**.",
  privacy_3: "**Os inicios de sesión permanecen separados.** As sesións en Explorar viven nun perfil de navegador illado no disco; cando descargas dun sitio no que tes sesión iniciada, as cookies lense e cópianse neste ordenador, envíanse unicamente ao sitio que se está descargando e nunca a Creelbox.",
  privacy_4: "**A túa biblioteca son ficheiros normais.** A configuración, o estado da cola, os inicios de sesión de Explorar e as ferramentas descargadas residen no teu cartafol de datos de usuario (`%APPDATA%\\creelbox` en Windows, incluíndo portátil/Scoop, `~/Library/Application Support/creelbox` en macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` en Linux e `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` en Flatpak); desinstalar deixa este cartafol intacto salvo que elixas eliminalo. *Gardar ficheiro de diagnóstico* elimina o teu nome de usuario/ruta do sistema antes de empaquetar os rexistros.",
  privacy_warn_title: "Aviso sobre a conta ao usar Cookies / inicio de sesión en Explorar:",
  privacy_warn_body: "Sitios como YouTube poden marcar —e ás veces restrinxir— as contas cuxas cookies usan ferramentas de descarga. Se inicias sesión en Explorar para vídeos privados ou con restrición de idade, usa unha conta secundaria sempre que sexa posible.",
  faq_h2: "Preguntas frecuentes",
  faq_q1: "Teño que instalar yt-dlp ou FFmpeg pola miña conta?",
  faq_a1: "Non. Creelbox obtén ambos no primeiro inicio e mantén yt-dlp ao día pola súa conta. FFmpeg instálase unha vez e consérvase entre actualizacións.",
  faq_q2: "Por que un navegador dentro dun descargador?",
  faq_a2: "Porque algúns vídeos só existen para unha conta que os poida ver, e porque atopar un vídeo é máis doado que copiar o seu enderezo. Iniciar sesión en Explorar fai que Creelbox poida descargar os teus vídeos privados e as túas listas Ver máis tarde e Vídeos que che gustan sen teres que exportar un ficheiro de cookies.",
  faq_q3: "É boa idea usar unha conta secundaria?",
  faq_a3: "Para YouTube, si. Descargar moito desde unha mesma conta pode chamar a atención sobre ela. Creelbox suxire unha conta secundaria no primeiro uso por ese motivo, e a decisión é túa.",
  faq_q4: "Deixará de funcionar cando cambie un sitio?",
  faq_a4: "Ás veces, brevemente. yt-dlp é o que se adapta, e Creelbox manteno actualizado automaticamente, polo que a maioría dos fallos arránxanse sós sen precisar unha actualización da aplicación.",
  faq_q5: "Por que «Mellor imaxe» (AV1 / VP9) ás veces non se reproduce en QuickTime ou en televisores antigos?",
  faq_a5: "AV1 e VP9 ofrecen a imaxe máis nítida co menor tamaño de ficheiro e reprodúcense sen problemas en VLC, mpv e navegadores modernos. Para garantir a compatibilidade en televisores antigos, QuickTime ou editores de vídeo, escolle calquera perfil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Podo coller só o audio ou evitar límites de solicitudes en listas grandes?",
  faq_a6: "Si — extrae o audio tal cal ou convérteo a MP3, M4A, Opus, WAV ou FLAC coa portada e as etiquetas incorporadas. Para listas grandes, mantén **Descargas amables** en *Equilibrado* ou *Prudente* en *Configuración → Rede* e mantén baixo o valor de *Descargas simultáneas* (1–2).",
  faq_q7: "Cantos idiomas fala a aplicación?",
  faq_a7: "A interface está traducida a {{LANG_COUNT}} idiomas e segue o teu sistema de xeito predeterminado.",
  faq_q8: "É legal isto?",
  faq_a8: "Descargar algo ao que tes dereito si o é. Descargar algo ao que non tes dereito non o é, e ningunha ferramenta cambia iso. Consulta os termos a continuación.",
  trouble_h2: "Cando algo sae mal",
  trouble_intro: "1. **Inspecciona o rexistro da fila:** Na pantalla *Descargas*, selecciona o elemento fallado e abre a lapela **Rexistros** no inspector da dereita para ver a mensaxe exacta do motor.\n2. **Garda un ficheiro de diagnóstico:** Vai a *Configuración → Comportamento → Gardar ficheiro de diagnóstico* para empaquetar as versións e os rexistros recentes sen a ruta do teu cartafol de usuario.\n3. **Abre unha incidencia:** Anexa ese paquete en [GitHub Issues](https://github.com/MFayizE/creelbox/issues) para que poidamos reproducilo e arranxalo rápido.",
  trouble_terminal_summary: "Iniciar desde a terminal para ver rexistros detallados de inicio (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Anexa o ficheiro xerado ou a saída da terminal ao teu informe de incidencia.",
  tech_h2: "Baixo o capó",
  tech_content: TECH_CONTENT,
  contrib_h2: "Contribuír",
  contrib_line: "Os informes de erros, traducións ({{LANG_COUNT}} idiomas), melloras da interface e pull requests son benvidos. Le [`CONTRIBUTING.md`](CONTRIBUTING.md) para ver os commits convencionais, os fragmentos do rexistro de cambios, as regras de PR só en inglés e as comprobacións obrigatorias, e [`AGENTS.md`](AGENTS.md) para a arquitectura do código.",
  tos_h2: "Termos de uso e licenza",
  tos_note: "Creelbox é unha ferramenta de escritorio de propósito xeral para uso persoal. O que descargas con ela, e se tes dereito a facelo, é responsabilidade túa — incluídos os termos de cada sitio e a lexislación sobre dereitos de autor do lugar onde vives. Non a uses para copiar ou redistribuír obras sobre as que non teñas dereito; os autores non asumen ningunha responsabilidade por un mal uso.",
  license_h2: "Licenza",
  license_note: "Publicado baixo a [**Licenza Pública Xeral de GNU v3.0 ou posterior (GPLv3)**](LICENSE) — gratuíto, de código aberto e teu para sempre. Creelbox comezou como unha bifurcación de [Arroxy](https://github.com/Arroxy/Arroxy), de [Antonio Orionus](https://github.com/antonio-orionus), cuxos avisos de dereitos de autor permanecen en `LICENSE` e `THIRD_PARTY_NOTICES.txt` tal e como esixe esa licenza; Creelbox non é ese proxecto, non leva ningunha da súa imaxe de marca e non está avalado nin soportado polo seu autor. Os erros de aquí corresponden a [este repositorio](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Volver arriba",
  footer_credit: "GPLv3 · Desenvolvido por <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

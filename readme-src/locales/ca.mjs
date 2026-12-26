const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — shell d'escriptori multiplataforma
- **React 19** + **TypeScript** — interfície d'usuari
- **Tailwind CSS v4** — estils
- **Zustand** — gestió de l'estat
- **yt-dlp** + **ffmpeg** — motor de descàrrega i combinació (s'obtenen en temps d'execució: yt-dlp es manté actualitzat; ffmpeg/ffprobe s'instal·len una sola vegada i es conserven entre actualitzacions)
- **Vite** + **electron-vite** — eines de compilació
- **Vitest** + **Playwright** — proves unitàries i d'extrem a extrem

</details>

<details>
<summary><strong>Requisits previs i configuració per plataforma — Totes les plataformes, Windows, macOS i Linux</strong></summary>

### Totes les plataformes

| Eina | Versió | Instal·lació |
| --- | --- | --- |
| Git | qualsevol | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` o \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` o \`package.json\` \`packageManager\` |

Recomanat: instal·la \`mise\` i després executa \`mise install\` al repositori clonat. Sense mise, activa manualment Node.js des de \`.node-version\` i Bun des de \`package.json\` abans de \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Pot ser que calguin Visual Studio Build Tools (Desenvolupament d'escriptori amb C++) i Python per a les recompilacions natives.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Després de clonar, executa \`mise trust && mise install\` des del directori del repositori. Si el teu shell ja fa servir \`fnm\`, \`nvm\` o un Bun instal·lat amb Homebrew, activa mise a \`~/.zshrc\` perquè Creelbox faci servir Node.js 24.21.0 i Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Dependències de compilació i d'execució d'Electron
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Només per a les proves E2E (Electron necessita una pantalla)
sudo apt install -y xvfb
\`\`\`

</details>

### Clona i executa

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Compila i empaqueta

\`\`\`bash
bun run build        # comprovació de tipus + compilació
bun run dist         # empaqueta per al sistema operatiu actual
bun run dist:win     # empaqueta per a Windows quan s'executa en un amfitrió compatible
\`\`\`

> \`bun run bootstrap\` instal·la les dependències, recompila els mòduls natius d'Electron, verifica Electron, prepara ffmpeg/ffprobe incrustats per al desenvolupament i instal·la Chromium de Playwright. Les versions publicades obtenen yt-dlp, ffmpeg i ffprobe netament en temps d'execució a la carpeta de dades de l'aplicació; cap d'ells no s'inclou dins l'instal·lador.`;

export const ca = {
  icon_alt: "Icona de Creelbox",
  hero_image_alt: "Creelbox: la pantalla d'URL amb un enllaç a punt per descarregar, al costat del navegador integrat.",
  hero_banner_line1: "Enganxa un enllaç,",
  hero_banner_line2: "o simplement navega.",
  title: "**El descarregador universal de vídeo** per a YouTube i més de 2.000 llocs més — amb un navegador real integrat.<br />Gratuït, de codi obert i teu per sempre a **Windows, macOS, Linux i Android**.",
  tagline: "Sense anuncis. Sense comptes. Sense pagaments ocults. Res no surt del teu equip excepte la descàrrega mateixa.",
  read_in_label: "Llegeix-ho en:",
  read_in_summary: "Llegeix aquest README en {{LANG_COUNT}} idiomes",
  badge_release_alt: "Versió",
  badge_build_alt: "Compilació",
  badge_website_alt: "Lloc web",
  badge_platforms_alt: "Plataformes",
  badge_license_alt: "Llicència",
  badge_i18n_alt: "Idiomes",
    cta_website: "Lloc web",
cta_latest: "↓ Instal·la Creelbox",
  cta_screens: "Descobreix les pantalles",
  cta_source: "Compila des del codi font",
  cta_issue: "Informa d'un problema",
  last_updated: "Última actualització: {{LAST_UPDATED}}.",
  toc_heading: "Contingut",
  nav_start: "3 maneres de començar",
  nav_screens: "Les 4 pantalles",
  nav_can: "Què pot baixar",
  nav_sites: "Més de 2.000 llocs",
  nav_install: "Instal·lació",
  nav_privacy: "Privadesa",
  nav_faq: "Preguntes freqüents",
  nav_tech: "Compilació",
  start_h2: "Tres maneres d'iniciar una descàrrega",
  start_paste_h3: "Enganxa un enllaç",
  start_paste: "Copia una adreça a qualsevol lloc i Creelbox ja la tindrà a punt quan hi tornis. Un clic l'envia directament a la cua amb el teu perfil actiu; un altre clic obre el selector de formats pas a pas.",
  start_browse_h3: "Navega-hi directament",
  start_browse: "**Explora** és un navegador real amb diverses pestanyes integrat dins l'aplicació. Troba un vídeo com ho fas normalment, fes clic a **Descarrega**, fes clic dret en qualsevol enllaç o captura diversos fluxos amb el detector de la pàgina.",
  start_hotkey_h3: "Fes servir la drecera",
  start_hotkey: "Prem la drecera global (`Ctrl+Shift+D` / `Cmd+Shift+D`) des de qualsevol aplicació per posar a la cua l'enllaç que tinguis al porta-retalls sense canviar de finestra, de manera que les descàrregues comencen mentre continues llegint.",
  screens_h2: "Les quatre pantalles",
  screen_url_h3: "URL",
  screen_url_subtitle: "Enllaços individuals i lots",
  screen_url: "Enganxa un enllaç i Creelbox llegeix què hi ha realment —un vídeo individual, una llista de reproducció, un canal o un directe— i t'ofereix les opcions adequades. Enganxa diversos enllaços alhora i els duplicats s'eliminen automàticament.",
  screen_explore_h3: "Explora",
  screen_explore_subtitle: "Navegador integrat en viu",
  screen_explore: "Un navegador real amb pestanyes actives: deixa una pestanya i, quan hi tornis, encara serà al mateix punt i reproduint-se. Inicia la sessió una vegada aquí per obtenir vídeos privats o per a membres sense haver d'exportar cap fitxer de galetes, a més d'un detector de fluxos per a la pàgina actual.",
  screen_downloads_h3: "Descàrregues",
  screen_downloads_subtitle: "Cua i inspector",
  screen_downloads: "Tot el que està en curs i acabat, en una taula ordenable i cercable o en targetes àmplies. Filtra per estat, tipus o lloc; aplica accions en bloc sobre les files marcades; inspecciona els fitxers escrits, les rutes i els registres originals al tauler lateral.",
  screen_profiles_h3: "Perfils",
  screen_profiles_subtitle: "Configuracions de descàrrega desades",
  screen_profiles: "Un perfil és una resposta desada a <em>«com s'hauria de descarregar això?»</em> — resolució, còdec, subtítols, SponsorBlock, carpeta i nom del fitxer. Fixa'n fins a 5 a la barra ràpida d'URL o assigna'ls per a cada element d'una llista.",
  more_screenshots_summary: "Més captures de pantalla — URL en bloc, Editor de perfils, Inici de sessió a Explora, 8K HDR, Retalls i Temes",
  shot_bulk_cap: "Files del lot d'URL en bloc",
  shot_editor_cap: "Editor de perfils i variables de nom de fitxer",
  shot_explore_cap: "Guia de seguretat per a l'inici de sessió a Explora",
  shot_8k_cap: "Selecció de 8K HDR i còdec",
  shot_audio_cap: "Pistes d'àudio en diversos idiomes",
  shot_part_cap: "Control lliscant d'interval i fragments per capítols",
  shot_per_item_cap: "Assignació de perfils per element a les llistes",
  shot_themes_cap: "Temes fosc i clar",
  android_h2: "Creelbox per a Android",
  android_intro: "Experiència mòbil nativa per a **Android 8.0+ (64 bits: `arm64-v8a`, `x86_64`)** — creada amb Capacitor, `yt-dlp` + QuickJS-ng integrats, fusió HD sense pèrdua al dispositiu amb `MediaMuxer`, recepció des del menú de compartir (`Share → Creelbox`), navegador Explora integrat sense anuncis amb detecció en directe d'enllaços de la pàgina, selector de carpeta SAF i descàrregues en segon pla mitjançant un servei en primer pla. Els dispositius Android de 32 bits no són compatibles.",
  android_shot_pull: "Baixada i perfils ràpids",
  android_shot_explore: "Explora i detector en directe",
  android_shot_downloads: "Descàrregues i progrés en directe",
  android_shot_profiles: "Perfils personalitzats",
  can_h2: "Què pot descarregar",
  can_quality_h3: "Imatge i so",
  can_quality_summary: "• Fins a **8K (4320p) / 4K HDR10** a 60 fps o formats compactes de 480p–720p<br/>• **Millor imatge (AV1 · VP9)** o **Smart TV (MP4 · H.264)**<br/>• Omet per defecte els fluxos **escalats amb IA** de YouTube<br/>• Estèreo compatible, àudio **envolvent / Dolby** i pistes en diversos idiomes<br/>• **Només àudio** (tal qual o en MP3, M4A, Opus, WAV, FLAC) i només subtítols",
  can_quality_1: "Fins a **8K (4320p)**, passant per 4K UHD, 1440p, 1080p, 720p i inferiors",
  can_quality_2: "**60 fps i HDR10** conservats tal qual, mai rebaixats",
  can_quality_3: "**AV1, VP9 i H.264** — tria el còdec o deixa que un perfil en prefereixi un",
  can_quality_4: "Pistes d'àudio **envolvent i Dolby** quan el lloc n'ofereix",
  can_quality_5: "**Diversos idiomes d'àudio** en un mateix vídeo, triats en cada descàrrega",
  can_quality_6: "**Només àudio**, conservat tal qual o convertit a MP3, M4A, Opus, WAV o FLAC",
  can_pick_h3: "Triar què agafar",
  can_pick_summary: "• Vídeos individuals, Mix, llistes de reproducció, canals i directes<br/>• Tria intervals (p. ex., `1–10`), capítols, retalls exactes al fotograma o pistes concretes<br/>• **Assigna perfils diferents a cada element d'una llista**<br/>• **SponsorBlock** — marca com a capítols o retalla 7 categories de segments<br/>• Incrusta capítols, metadades, caràtules i llistes `.m3u`",
  can_pick_1: "**Fragment d'un vídeo** — arrossega un interval o tria capítols, amb tall exacte quan necessitis el fotograma precís",
  can_pick_2: "**Llistes de reproducció i canals** — tot sencer, els primers N o els que marquis",
  can_pick_3: "**Subtítols** en qualsevol idioma disponible al lloc, incrustats o al costat del fitxer, amb subtítols automàtics quan no n'hi ha d'altres",
  can_pick_4: "Segments de **SponsorBlock** marcats com a capítols o eliminats",
  can_pick_5: "**Miniatures, capítols i metadades** escrits dins del fitxer",
  can_where_h3: "On es desa",
  can_where_summary: "• Destinació global o carpetes pròpies per perfil<br/>• Subcarpetes automàtiques per perfil i per llista de reproducció amb llistes `.m3u`<br/>• **14 variables de nom de fitxer** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Fes servir `/` a les plantilles per classificar automàticament en carpetes imbricades<br/>• Ritme de sol·licituds suau i límits de velocitat per evitar restriccions",
  can_where_1: "Una carpeta per perfil o una per a tot",
  can_where_2: "Noms de fitxer a partir d'una plantilla — títol, autor, data, resolució, índex",
  can_where_3: "Llistes de reproducció desades en carpetes, amb un fitxer `.m3u` al costat",
  can_where_4: "Diverses descàrregues alhora, amb un límit de velocitat si en vols un",
  sites_h2: "Llocs compatibles",
  sites_line: "Creelbox descarrega de **YouTube** i de **més de 2.000 llocs de vídeo, àudio i retransmissió** — inclosos Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion i PeerTube. Impulsat per `yt-dlp` i `FFmpeg` gestionats en temps d'execució que s'actualitzen automàticament dins l'aplicació sense configurar cap línia d'ordres.",
  dl_h2: "Instal·lació",
  dl_requirements: "**Requisits:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon i Intel) · Linux x86_64 (AppImage, Flatpak o tar.gz) · Android 8.0+ (APK de 64 bits) — no cal Python, FFmpeg ni eines CLI.",
  dl_oneline_note: "L'script d'instal·lació de Linux instal·la la compilació `x86_64` a `~/.local/bin` i avisa si `~/.local/bin` encara no és al teu PATH.",
  dl_platform_col: "Plataforma",
  dl_format_col: "Descàrrega",
  dl_notes_col: "Notes",
  dl_win_package_note: "Instal·lador NSIS estàndard (`Setup.exe`), versió portàtil (`.exe`, comparteix `%APPDATA%\\creelbox`) o Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Arrossega a `Applications` (Apple Silicon i Intel), o instal·la-ho mitjançant el cask de Homebrew.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), paquet Flatpak o arxiu portàtil `.tar.gz`.",
  dl_android_package_note: "APK de 64 bits per a Android 8.0+ (`arm64-v8a`, `x86_64` o `universal` de 64 bits) amb actualitzador integrat; Android de 32 bits no és compatible.",
  dl_cli_summary: "Ordres de Homebrew i d'instal·lació en una línia",
  dl_grab: "Obtén l'última versió",
  dl_win_first_h3: "Windows: primer inici",
  dl_win_smartscreen_intro: "Creelbox encara no té signatura de codi, així que Windows SmartScreen t'avisarà la primera vegada. Tria **Més informació** i després **Executa igualment**. Les sumes de verificació publicades amb cada versió et permeten comprovar el fitxer abans d'executar-lo.",
  dl_macos_first_h3: "macOS: primer inici",
  dl_macos_first: "El cask de Homebrew se n'encarrega automàticament. Si has descarregat el `.dmg` directament, macOS bloquejarà el primer inici; obre **Configuració del sistema → Privadesa i seguretat** i tria **Obre igualment**, o elimina el senyalador de quarantena:",
  dl_linux_first_h3: "Linux: primer inici",
  dl_linux_first: "L'AppImage necessita el permís d'execució (`chmod +x`). Les compilacions Flatpak i tar.gz s'executen tal qual. A Wayland, Creelbox utilitza el portal per als diàlegs de fitxers i les dreceres globals (confirma o assigna la drecera a la configuració de dreceres de teclat del teu escriptori si cal); el desxifratge de galetes del navegador utilitza el Secret Service de l'escriptori (`org.freedesktop.secrets`). Si la finestra s'obre en blanc per un problema de controlador de GPU, crea `argv.json` a la carpeta de dades d'usuari amb `{\"disable-hardware-acceleration\": true}` i reinicia.",
  shot_smartscreen_more_alt: "Windows SmartScreen, amb «Més informació» ressaltat",
  shot_smartscreen_run_alt: "Windows SmartScreen, amb «Executa igualment» ressaltat",
  privacy_h2: "Privadesa",
  privacy_tip_title: "Local per disseny.",
  privacy_tip_body: "Creelbox no té comptes d'usuari, ni anuncis, ni seguiment. Les teves descàrregues, perfils i sessions del navegador Explora es queden estrictament al teu equip.",
  privacy_1: "**Res no surt sense demanar permís.** L'únic trànsit que fa Creelbox per defecte és cap als llocs que indiques, cap a GitHub per a les seves pròpies actualitzacions i les eines `yt-dlp` / `FFmpeg` en temps d'execució, i una sol·licitud a YouTube en iniciar per preparar els testimonis de sessió.",
  privacy_2: "**Senyal anònim d'activitat opcional (desactivat per defecte):** si s'activa a *Configuració → Comportament*, envia un avís diari només amb la versió de l'aplicació, el canal d'instal·lació, el sistema operatiu, l'idioma, el país i l'estat de configuració del motor — **mai identificadors, URL, títols de vídeos ni noms de fitxers**.",
  privacy_3: "**Els inicis de sessió es mantenen aïllats.** Les sessions d'Explora viuen en un perfil de navegador aïllat al disc; quan descarregues des d'un lloc on tens la sessió iniciada, les galetes es llegeixen i es copien en aquest ordinador, s'envien només al lloc des d'on descarregues i mai no s'envien a Creelbox.",
  privacy_4: "**La teva biblioteca són fitxers normals.** La configuració, l'estat de la cua, els inicis de sessió d'Explora i les eines descarregades es guarden a la carpeta de dades d'usuari (`%APPDATA%\\creelbox` a Windows incloent-hi Portàtil/Scoop, `~/Library/Application Support/creelbox` a macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` a Linux i `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` a Flatpak); desinstal·lar deixa aquesta carpeta intacta tret que triïs eliminar-la. *Desa els diagnòstics* elimina el teu nom d'usuari i ruta del sistema operatiu abans d'empaquetar els registres.",
  privacy_warn_title: "Avís sobre el compte en fer servir galetes o l'inici de sessió a Explora:",
  privacy_warn_body: "Llocs com YouTube poden marcar —i de vegades restringir— els comptes les galetes dels quals fan servir eines de descàrrega. Si inicies la sessió dins d'Explora per a vídeos privats o amb restricció d'edat, fes servir un compte secundari sempre que sigui possible.",
  faq_h2: "Preguntes",
  faq_q1: "He d'instal·lar yt-dlp o FFmpeg pel meu compte?",
  faq_a1: "No. Creelbox obté tots dos en el primer inici i manté yt-dlp actualitzat tot sol. FFmpeg s'instal·la una sola vegada i es conserva entre actualitzacions.",
  faq_q2: "Per què un navegador dins d'un descarregador?",
  faq_a2: "Perquè alguns vídeos només existeixen per a un compte que hi té accés, i perquè trobar un vídeo és més fàcil que copiar-ne l'adreça. Iniciar la sessió dins d'Explora permet que Creelbox obtingui els teus vídeos privats i les llistes Mira-ho més tard i Vídeos que t'agraden sense que hagis d'exportar cap fitxer de galetes.",
  faq_q3: "És bona idea fer servir un compte secundari?",
  faq_a3: "Per a YouTube, sí. Descarregar molt des d'un sol compte pot cridar l'atenció sobre ell. Creelbox suggereix un compte secundari en el primer ús per aquest motiu, i la decisió és teva.",
  faq_q4: "Deixarà de funcionar quan un lloc canviï?",
  faq_a4: "De vegades, breument. És yt-dlp qui s'hi adapta, i Creelbox el manté actualitzat automàticament, de manera que la majoria d'errors es resolen sols sense haver d'actualitzar l'aplicació.",
  faq_q5: "Per què «Millor imatge» (AV1 / VP9) de vegades no es reprodueix al QuickTime o en televisors antics?",
  faq_a5: "AV1 i VP9 ofereixen la màxima nitidesa amb la mida de fitxer més petita i es reprodueixen sense problemes a VLC, mpv i els navegadors moderns. Per garantir la compatibilitat amb televisors antics, QuickTime o editors de vídeo, tria qualsevol perfil **Smart TV (MP4 · H.264)**.",
  faq_q6: "Puc agafar només l'àudio o evitar límits de sol·licituds en llistes grans?",
  faq_a6: "Sí — extreu l'àudio tal qual o converteix-lo a MP3, M4A, Opus, WAV o FLAC amb la caràtula i les etiquetes incrustades. Per a llistes de reproducció grans, mantén **Descàrregues suaus** a *Equilibrada* o *Cautelosa* dins de *Configuració → Xarxa* i mantén baix el valor de *Descàrregues alhora* (1–2).",
  faq_q7: "Quants idiomes parla l'aplicació?",
  faq_a7: "La interfície està traduïda a {{LANG_COUNT}} idiomes i segueix l'idioma del teu sistema per defecte.",
  faq_q8: "Això és legal?",
  faq_a8: "Descarregar allò que tens dret a tenir ho és. Descarregar allò que no tens dret a tenir no ho és, i cap eina no canvia això. Consulta les condicions a sota.",
  trouble_h2: "Quan alguna cosa va malament",
  trouble_intro: "1. **Inspecciona el registre de la fila:** a la pantalla *Descàrregues*, selecciona l'element que ha fallat i obre la pestanya **Registres** a l'inspector de la dreta per veure el missatge exacte del motor.\n2. **Desa un fitxer de diagnòstic:** ves a *Configuració → Comportament → Desa el fitxer de diagnòstic* per empaquetar les versions i els registres recents sense la ruta de la teva carpeta d'usuari.\n3. **Obre una incidència:** adjunta aquest paquet a [GitHub Issues](https://github.com/MFayizE/creelbox/issues) perquè ho puguem reproduir i corregir ràpidament.",
  trouble_terminal_summary: "Inicia des del terminal per obtenir registres d'arrencada detallats (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Adjunta el fitxer generat o la sortida del terminal al teu informe d'incidència.",
  tech_h2: "Com funciona per dins",
  tech_content: TECH_CONTENT,
  contrib_h2: "Col·laboració",
  contrib_line: "Els informes d'error, les traduccions ({{LANG_COUNT}} idiomes), les millores d'interfície i les pull requests són benvinguts. Llegeix [`CONTRIBUTING.md`](CONTRIBUTING.md) per a les convencions de commits, fragments del registre de canvis, regles de PR només en anglès i comprovacions obligatòries, i [`AGENTS.md`](AGENTS.md) per a l'arquitectura del codi.",
  tos_h2: "Condicions d'ús i llicència",
  tos_note: "Creelbox és una eina d'escriptori d'ús general per a ús personal. Allò que hi descarreguis, i si tens dret a fer-ho, és responsabilitat teva — incloses les condicions de cada lloc i la llei de drets d'autor del teu país. No la facis servir per copiar ni redistribuir obres sobre les quals no tinguis drets; els autors no accepten cap responsabilitat per un mal ús.",
  license_h2: "Llicència",
  license_note: "Publicat sota la [**GNU General Public License v3.0 o posterior (GPLv3)**](LICENSE) — gratuït, de codi obert i teu per sempre. Creelbox va començar com una bifurcació d'[Arroxy](https://github.com/Arroxy/Arroxy), d'[Antonio Orionus](https://github.com/antonio-orionus), els avisos de drets d'autor del qual es mantenen a `LICENSE` i `THIRD_PARTY_NOTICES.txt` tal com exigeix la llicència; Creelbox no és aquell projecte, no en porta cap marca i no té l'aval ni el suport del seu autor. Els errors d'aquesta aplicació s'han d'informar en [aquest repositori](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Torna a dalt",
  footer_credit: "GPLv3 · Desenvolupat per <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

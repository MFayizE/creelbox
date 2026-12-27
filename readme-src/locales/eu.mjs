const TECH_CONTENT = `<details>
<summary><strong>Teknologia-pila</strong></summary>

- **Electron** — plataforma anitzeko mahaigaineko oskola
- **React 19** + **TypeScript** — UI
- **Tailwind CSS v4** — estiloak
- **Zustand** — egoeraren kudeaketa
- **yt-dlp** + **ffmpeg** — deskarga- eta muxing-motorra (exekuzio-denboran eskuratua: yt-dlp eguneratuta mantentzen da, ffmpeg/ffprobe behin instalatzen dira eta eguneratzeen artean mantentzen dira)
- **Vite** + **electron-vite** — eraikuntza-tresnak
- **Vitest** + **Playwright** — unitate- eta muturretik muturrerako probak

</details>

<details>
<summary><strong>Aurrebaldintzak eta plataformaren konfigurazioa — Plataforma guztiak, Windows, macOS eta Linux</strong></summary>

### Plataforma guztiak

| Tresna | Bertsioa | Instalazioa |
| --- | --- | --- |
| Git | edozein | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` edo \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` edo \`package.json\` \`packageManager\` |

Gomendatua: instalatu \`mise\`, eta gero exekutatu \`mise install\` checkout-ean. mise gabe, aktibatu eskuz Node.js \`.node-version\` fitxategitik eta Bun \`package.json\` fitxategitik \`bun run bootstrap\` aurretik.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Baliteke Visual Studio Build Tools (Mahaigaineko garapena C++-rekin) eta Python behar izatea berreraikuntza natiboetarako.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Klonatu ondoren, exekutatu \`mise trust && mise install\` checkout-etik. Zure shell-ak jada \`fnm\`, \`nvm\` edo Homebrew-eko Bun erabiltzen badu, aktibatu mise \`~/.zshrc\` fitxategian Creelbox-k Node.js 24.21.0 eta Bun 1.4.2 lor ditzan:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Build + Electron runtime deps
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# E2E tests only (Electron needs a display)
sudo apt install -y xvfb
\`\`\`

</details>

### Klonatu eta exekutatu

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Eraiki eta paketatu

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
\`\`\`

> \`bun run bootstrap\` komandoak mendekotasunak instalatzen ditu, Electron-en modulu natiboak berreraikitzen ditu, Electron egiaztatzen du, garapenerako txertatutako ffmpeg/ffprobe prestatzen ditu eta Playwright Chromium instalatzen du. Kaleratze-eraikinek yt-dlp, ffmpeg eta ffprobe garbi eskuratzen dituzte exekuzio-denboran zure aplikazio-datuen karpetan — ez da horietako bat ere instalatzailearen barruan sartzen.`;

export const eu = {
  icon_alt: "Creelbox ikonoa",
  hero_image_alt: "Creelbox: URL pantaila deskargatzeko prest dagoen esteka batekin, nabigatzaile integratuaren ondoan.",
  hero_banner_line1: "Itsatsi esteka bat,",
  hero_banner_line2: "edo nabigatu besterik gabe.",
  title: "**YouTube-tik eta 2.000+ gunetatik deskargatzeko bideo-deskargatzaile unibertsala** — benetako nabigatzaile integratu batekin.<br />Librea, kode irekikoa eta zurea betiko **Windows, macOS, Linux eta Android** sistemetan.",
  tagline: "Iragarkirik gabe. Konturik gabe. Salmenta gehigarririk gabe. Ezer ez da zure makinatik ateratzen, deskarga bera izan ezik.",
  read_in_label: "Irakurri hemen:",
  read_in_summary: "Irakurri README hau {{LANG_COUNT}} hizkuntzatan",
  badge_release_alt: "Bertsioa",
  badge_build_alt: "Konpilazioa",
  badge_website_alt: "Webgunea",
  badge_platforms_alt: "Plataformak",
  badge_license_alt: "Lizentzia",
  badge_i18n_alt: "Hizkuntzak",
    cta_website: "Webgunea",
cta_latest: "↓ Instalatu Creelbox",
  cta_screens: "Arakatu pantailak",
  cta_source: "Eraiki iturburutik",
  cta_issue: "Jakinarazi arazo bat",
  last_updated: "Azken eguneratzea: {{LAST_UPDATED}}.",
  toc_heading: "Edukia",
  nav_start: "Deskargatzeko 3 modu",
  nav_screens: "4 pantailak",
  nav_can: "Zer deskargatzen duen",
  nav_sites: "2.000+ gune",
  nav_install: "Instalatu",
  nav_privacy: "Pribatutasuna",
  nav_faq: "Maiz egindako galderak",
  nav_tech: "Eraiki",
  start_h2: "Deskarga bat hasteko hiru modu",
  start_paste_h3: "Itsatsi esteka bat",
  start_paste: "Kopiatu helbide bat edonon eta Creelbox-k zain izango du itzultzen zarenean. Klik bakar batek zuzenean ilarara bidaltzen du zure profil aktiboarekin; beste klik batek urratsez urratseko formatu-hautatzailea irekitzen du.",
  start_browse_h3: "Nabigatu bertara",
  start_browse: "**Esploratu** aplikazioan bertan integratutako fitxa anitzeko benetako nabigatzaile bat da. Bilatu bideo bat ohi bezala, egin klik **Deskargatu** aukeran, egin klik eskuineko botoiarekin edozein estekatan, edo hartu hainbat korronte orri-detektagailuaren bidez.",
  start_hotkey_h3: "Erabili lasterbidea",
  start_hotkey: "Sakatu lasterbide globala (`Ctrl+Shift+D` / `Cmd+Shift+D`) edozein aplikaziotatik arbelean dagoen esteka ilaran jartzeko leihoz aldatu gabe, deskargak irakurtzen jarraitzen duzun bitartean has daitezen.",
  screens_h2: "Lau pantailak",
  screen_url_h3: "URLa",
  screen_url_subtitle: "Esteka bakarrak eta multzoak",
  screen_url: "Itsatsi esteka bat eta Creelbox-k benetan hor zer dagoen irakurtzen du — bideo bakar bat, erreprodukzio-zerrenda, kanala edo zuzeneko emankizuna — eta egokitzen diren aukerak eskaintzen ditu. Itsatsi hainbat esteka batera eta bikoizketak automatikoki garbitzen dira.",
  screen_explore_h3: "Esploratu",
  screen_explore_subtitle: "Zuzeneko nabigatzaile integratua",
  screen_explore: "Zuzeneko fitxak dituen benetako nabigatzaile bat: utzi fitxa bat eta itzultzean korrituta eta erreproduzitzen jarraitzen duela ikusiko duzu. Hasi saioa behin hemen bideo pribatuak edo kideentzakoak eskuratzeko cookie-fitxategirik esportatu gabe, eta erabili uneko orrirako korronte-detektagailua.",
  screen_downloads_h3: "Deskargak",
  screen_downloads_subtitle: "Ilara eta ikuskatzailea",
  screen_downloads: "Abian dagoen eta amaitutako guztia, ordenatu eta bilatu daitekeen taula gisa edo txartel zabal gisa. Iragazi egoeraren, motaren edo gunearen arabera; eragin multzoka markatutako errenkadei; ikuskatu idatzitako fitxategiak, bide-izenak eta erregistro gordinak alboko panelean.",
  screen_profiles_h3: "Profilak",
  screen_profiles_subtitle: "Gordetako deskarga-errezetak",
  screen_profiles: "Profila <em>\"nola deskargatu behar da hau?\"</em> galderaren erantzun gordea da — bereizmena, kodeka, azpitituluak, SponsorBlock, karpeta eta fitxategi-izena. Ainguratu gehienez 5 URL barra bizkorrean edo esleitu erreprodukzio-zerrendako elementu bakoitzari.",
  more_screenshots_summary: "Pantaila-argazki gehiago — URL masiboak, Profil-editorea, Esploratu saio-hasiera, 8K HDR, Mozketa eta Gaiak",
  shot_bulk_cap: "URL masiboen multzo-errenkadak",
  shot_editor_cap: "Profil-editorea eta fitxategi-izenaren tokenak",
  shot_explore_cap: "Esploratu saio-hasierako segurtasun-aholkuak",
  shot_8k_cap: "8K HDR eta kodek-hautapena",
  shot_audio_cap: "Hizkuntza anitzeko audio-pistak",
  shot_part_cap: "Tarte-graduatzailea eta kapitulu-klipak",
  shot_per_item_cap: "Erreprodukzio-zerrendako elementu bakoitzeko profil-gainidazketak",
  shot_themes_cap: "Gai iluna eta argia",
  android_h2: "Creelbox Androiderako",
  android_intro: "Mugikorreko esperientzia natiboa **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** sistemarako — Capacitorrekin eraikia, `yt-dlp` + QuickJS-ng txertatua, galerarik gabeko `MediaMuxer` HD fusioa gailuan bertan, Partekatze-orriaren bidezko harrera (`Share → Creelbox`), iragarkirik gabeko Esploratu nabigatzaile integratua orriko estekak denbora errealean detektatzeko, SAF gordetze-karpeta hautatzailea eta atzeko planoko aurreko planoko zerbitzu bidezko deskargak. 32 biteko Android gailuak ez dira onartzen.",
  android_shot_pull: "Deskarga eta profil azkarrak",
  android_shot_explore: "Esploratu eta zuzeneko detektagailua",
  android_shot_downloads: "Deskargak eta zuzeneko aurrerapena",
  android_shot_profiles: "Profil pertsonalizatuak",
  can_h2: "Zer deskarga dezakeen",
  can_quality_h3: "Irudia eta soinua",
  can_quality_summary: "• **8K (4320p) / 4K HDR10** arte 60 fps-an edo 480p–720p trinkoan<br/>• **Irudi onena (AV1 · VP9)** edo **Smart TV (MP4 · H.264)**<br/>• YouTube-ko **AA bidez handitutako** korronteak saltatzen ditu lehenespenez<br/>• Estereo bateragarria, **Inguruko / Dolby** audioa eta hizkuntza anitzeko pistak<br/>• **Audioa soilik** (dagoen bezala edo MP3, M4A, Opus, WAV, FLAC) eta azpitituluak soilik",
  can_quality_1: "**8K (4320p)** arte, 4K UHD, 1440p, 1080p, 720p eta beheragotik pasatuta",
  can_quality_2: "**60 fps eta HDR10** dauden bezala mantenduta, inoiz zapaldu gabe",
  can_quality_3: "**AV1, VP9 eta H.264** — aukeratu kodeka, edo utzi profil bati bat lehenesten",
  can_quality_4: "**Inguruko eta Dolby** audio-pistak guneak eskaintzen dituenean",
  can_quality_5: "**Hainbat audio-hizkuntza** bideo bakarrean, deskarga bakoitzerako aukeratuta",
  can_quality_6: "**Audioa soilik**, dagoen bezala mantenduta edo MP3, M4A, Opus, WAV edo FLAC formatura bihurtuta",
  can_pick_h3: "Zer hartu aukeratzea",
  can_pick_summary: "• Bideo bakarrak, Mix-ak, erreprodukzio-zerrendak, kanalak eta zuzeneko emankizunak<br/>• Aukeratu tarteak (adib. `1–10`), kapituluak, fotograma zehatzeko mozketak edo pista jakinak<br/>• **Esleitu profil ezberdinak erreprodukzio-zerrendako elementu bakoitzari**<br/>• **SponsorBlock** — markatu kapitulu gisa edo moztu 7 segmentu-kategoria<br/>• Txertatu kapituluak, metadatuak, azala eta `.m3u` erreprodukzio-zerrendak",
  can_pick_1: "**Bideo baten zatia** — arrastatu tarte bat, edo aukeratu kapituluak, ebaki zehatzarekin fotograma behar duzunean",
  can_pick_2: "**Erreprodukzio-zerrendak eta kanalak** — dena, lehenengo N-ak, edo markatzen dituzunak",
  can_pick_3: "**Azpitituluak** guneak duen edozein hizkuntzatan, txertatuta edo fitxategiaren ondoan, azpititulu automatikoekin besterik ez dagoenean",
  can_pick_4: "**SponsorBlock** segmentuak kapitulu gisa markatuta edo moztuta",
  can_pick_5: "**Miniaturak, kapituluak eta metadatuak** fitxategian bertan idatzita",
  can_where_h3: "Nora doan",
  can_where_summary: "• Helburu orokorra edo profil bakoitzeko karpeta-gainidazketak<br/>• Profilen eta erreprodukzio-zerrenden azpikarpeta automatikoak `.m3u` zerrendekin<br/>• **Fitxategi-izeneko 14 token** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Erabili `/` txantiloietan habiaratutako karpetetan automatikoki sailkatzeko<br/>• Eskaera-erritmo leuna eta abiadura-mugak muga-arazoak saihesteko",
  can_where_1: "Karpeta bat profil bakoitzeko, edo bakarra denetarako",
  can_where_2: "Fitxategi-izenak txantiloi batetik — izenburua, igotzailea, data, bereizmena, indizea",
  can_where_3: "Erreprodukzio-zerrendak karpeta gisa gordeta, `.m3u` batekin ondoan",
  can_where_4: "Hainbat deskarga aldi berean, nahi baduzu abiadura-muga batekin",
  sites_h2: "Guneak",
  sites_line: "Creelbox-k **YouTube**-tik eta **2.000+ bideo-, audio- eta emankizun-gunetatik** deskargatzen du — Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion eta PeerTube barne. Exekuzio-denboran kudeatutako `yt-dlp` eta `FFmpeg` motorrekin dabil, aplikazioaren barruan automatikoki eguneratzen direnak komando-lerroko konfiguraziorik gabe.",
  dl_h2: "Instalatu",
  dl_requirements: "**Baldintzak:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon eta Intel) · Linux x86_64 (AppImage, Flatpak edo tar.gz) · Android 8.0+ (64 biteko APK) — ez da Python, FFmpeg edo CLI tresnarik behar.",
  dl_oneline_note: "Linuxeko instalazio-scriptak `x86_64` eraikuntza `~/.local/bin` karpetan instalatzen du, eta abisua ematen du `~/.local/bin` oraindik zure PATH aldagaian ez badago.",
  dl_platform_col: "Plataforma",
  dl_format_col: "Deskarga",
  dl_notes_col: "Oharrak",
  dl_win_package_note: "NSIS instalatzaile estandarra (`Setup.exe`), eramangarria (`.exe`, `%APPDATA%\\creelbox` partekatzen du) edo Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Arrastatu `Applications` karpetara (Apple Silicon eta Intel), edo instalatu Homebrew cask bidez.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak paketea edo `.tar.gz` artxibo eramangarria.",
  dl_android_package_note: "Android 8.0+ 64 biteko APKak (`arm64-v8a`, `x86_64` edo 64 biteko `universal`) aplikazio barruko eguneratzailearekin; 32 biteko Android ez da onartzen.",
  dl_cli_summary: "Homebrew eta lerro bakarreko shell instalatzaile-komandoak",
  dl_grab: "Eskuratu azken bertsioa",
  dl_win_first_h3: "Windows: lehen abioa",
  dl_win_smartscreen_intro: "Creelbox oraindik ez dago kode-sinatuta, beraz Windows SmartScreen-ek abisua emango dizu lehen aldian. Aukeratu **More info** (Informazio gehiago), eta gero **Run anyway** (Exekutatu hala ere). Bertsio bakoitzarekin argitaratutako egiaztatze-batuketek fitxategia exekutatu aurretik egiaztatzeko aukera ematen dizute.",
  dl_macos_first_h3: "macOS: lehen abioa",
  dl_macos_first: "Homebrew cask paketeak zure ordez egiten du hau. `.dmg` fitxategia zuzenean deskargatu baduzu, macOSek lehen abiaraztea blokeatuko du; ireki **Sistema-ezarpenak → Pribatutasuna eta segurtasuna** eta aukeratu **Ireki hala ere**, edo garbitu berrogeialdi-marka:",
  dl_linux_first_h3: "Linux: lehen abioa",
  dl_linux_first: "AppImage fitxategiak exekuzio-baimena behar du (`chmod +x`). Flatpak eta tar.gz eraikuntzak bere horretan exekutatzen dira. Waylanden, Creelboxek ataria erabiltzen du fitxategi-elkarrizketetarako eta lasterbide globaletarako (behar izanez gero, berretsi edo esleitu lasterbidea zure mahaigaineko Teklatu-lasterbideen ezarpenetan); nabigatzaileko cookie-en desenkriptatzeak mahaigaineko Secret Service (`org.freedesktop.secrets`) erabiltzen du. GPU kontrolatzailearen arazo batengatik leihoa hutsik irekitzen bada, sortu `argv.json` zure erabiltzaile-datuen karpetan `{\"disable-hardware-acceleration\": true}` edukiarekin eta berrabiarazi.",
  shot_smartscreen_more_alt: "Windows SmartScreen, More info nabarmenduta",
  shot_smartscreen_run_alt: "Windows SmartScreen, Run anyway nabarmenduta",
  privacy_h2: "Pribatutasuna",
  privacy_tip_title: "Diseinuz tokikoa lehenik.",
  privacy_tip_body: "Creelbox-k ez du erabiltzaile-konturik, iragarkirik edo jarraipenik. Zure deskargak, profilak eta Esploratu nabigatzaile-saioak zure makinan geratzen dira zorrozki.",
  privacy_1: "**Ezer ez da baimenik gabe ateratzen.** Creelboxek lehenespenez egiten duen trafiko bakarra zuk adierazitako guneetara, GitHubera bere eguneratzeetarako eta exekuzio-garaiko `yt-dlp` / `FFmpeg` tresnetarako, eta abiaraztean YouTubera egindako eskaera batera da, saio-tokenak prestatzeko.",
  privacy_2: "**Aukerako seinale anonimoa (desaktibatuta lehenespenez):** *Ezarpenak → Portaera* atalean gaitzen bada, eguneroko ping bat bidaltzen du aplikazioaren bertsioa, instalazio-kanala, sistema eragilea, hizkuntza, herrialdea eta motorraren konfigurazio-egoerarekin soilik — **inoiz ez IDak, URLak, bideo-izenburuak edo fitxategi-izenak**.",
  privacy_3: "**Saio-hasierak banatuta geratzen dira.** Esploratu ataleko saioak diskoko nabigatzaile-profil isolatu batean gordetzen dira; saioa hasita duzun gune batetik deskargatzean, cookie-ak ordenagailu honetan irakurri eta kopiatzen dira, deskargatzen ari den gunera soilik bidaltzen dira eta ez dira inoiz Creelboxera bidaltzen.",
  privacy_4: "**Zure liburutegia fitxategi soilak dira.** Ezarpenak, ilararen egoera, Esploratu saio-hasierak eta deskargatutako tresnak zure erabiltzaile-datuen karpetan gordetzen dira (`%APPDATA%\\creelbox` Windowsen, eramangarria eta Scoop barne; `~/Library/Application Support/creelbox` macOSen; `${XDG_CONFIG_HOME:-~/.config}/creelbox` Linuxen; eta `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` Flatpaken); desinstalatzeak karpeta hau ukitu gabe uzten du, zuk ezabatzea aukeratzen ez baduzu. *Gorde diagnostiko-fitxategia* aukerak zure sistema eragileko erabiltzaile-izena/bidea kentzen du erregistroak paketatu aurretik.",
  privacy_warn_title: "Kontu-oharra Cookie-ak / Esploratu saio-hasiera erabiltzean:",
  privacy_warn_body: "YouTube bezalako guneek deskarga-tresnek erabiltzen dituzten cookie-en kontuak markatu — eta batzuetan mugatu — ditzakete. Bideo pribatuetarako edo adin-murrizketadunetarako Esploratu barruan saioa hasten baduzu, erabili bigarren mailako kontu bat ahal denean.",
  faq_h2: "Galderak",
  faq_q1: "yt-dlp edo FFmpeg neuk instalatu behar al ditut?",
  faq_a1: "Ez. Creelbox-k biak eskuratzen ditu lehen abioan eta yt-dlp eguneratuta mantentzen du bere kabuz. FFmpeg behin instalatzen da eta eguneratzeen artean mantentzen da.",
  faq_q2: "Zergatik nabigatzaile bat deskargatzaile baten barruan?",
  faq_a2: "Bideo batzuk ikus ditzakeen kontu batentzat bakarrik daudelako, eta bideo bat bilatzea helbidea kopiatzea baino errazagoa delako. Esploratu barruan saioa hasteak esan nahi du Creelbox-k zure bideo pribatuak, Ikusi geroago eta Gustatu zaizkizun bideoak zerrendak eskuratu ditzakeela cookie-fitxategi bat esportatu gabe.",
  faq_q3: "Bigarren kontu bat ideia ona al da?",
  faq_a3: "YouTube-rako, bai. Kontu bakar batetik asko deskargatzeak arreta erakar dezake bertara. Creelbox-k bigarren mailako kontu bat iradokitzen du lehen erabileran arrazoi horrengatik, eta aukera zurea da.",
  faq_q4: "Hautsi egingo al da gune bat aldatzen denean?",
  faq_a4: "Batzuetan, laburki. yt-dlp da egokitzen dena, eta Creelbox-k automatikoki mantentzen du eguneratuta, beraz haustura gehienak berez konpontzen dira aplikazioa eguneratu gabe.",
  faq_q5: "Zergatik ez da batzuetan «Irudi onena» (AV1 / VP9) QuickTime-n edo telebista zaharretan erreproduzitzen?",
  faq_a5: "AV1-ek eta VP9-k kalitate zorrotzena ematen dute fitxategi-tamaina txikienean, eta garbi erreproduzitzen dira VLC, mpv eta nabigatzaile modernoetan. Telebista zaharretan, QuickTime-n edo bideo-editoreetan bateragarritasun bermatua izateko, aukeratu edozein **Smart TV (MP4 · H.264)** profil.",
  faq_q6: "Audioa bakarrik har dezaket edo abiadura-mugak saihestu erreprodukzio-zerrenda handietan?",
  faq_a6: "Bai — atera audioa dagoen bezala edo bihurtu MP3, M4A, Opus, WAV edo FLAC formatura azala eta etiketak txertatuta. Erreprodukzio-zerrenda handietarako, mantendu **Deskarga leunak** *Orekatua* edo *Zuhurra* moduan *Ezarpenak → Sarea* atalean eta mantendu *Aldi berako deskargak* baxu (1–2).",
  faq_q7: "Zenbat hizkuntzatan mintzo da aplikazioa?",
  faq_a7: "Interfazea {{LANG_COUNT}} hizkuntzatara itzulita dago eta zure sistemarena jarraitzen du lehenespenez.",
  faq_q8: "Legezkoa al da hau?",
  faq_a8: "Edukitzeko eskubidea duzun zerbait deskargatzea bada. Ez duzuna deskargatzea ez da, eta ez du tresna batek ere hori aldatzen. Ikusi beheko baldintzak.",
  trouble_h2: "Zerbait gaizki doanean",
  trouble_intro: "1. **Ikuskatu errenkadaren erregistroa:** *Deskargak* pantailan, hautatu huts egindako elementua eta ireki **Erregistroak** fitxa eskuineko ikuskatzailean motorraren mezu zehatza ikusteko.\n2. **Gorde diagnostiko-fitxategi bat:** Joan *Ezarpenak → Portaera → Gorde diagnostiko-fitxategia* aukerara bertsioak eta azken erregistroak biltzeko, zure erabiltzaile-karpetaren bidea kenduta.\n3. **Ireki arazo-txosten bat:** Erantsi pakete hori [GitHub Issues](https://github.com/MFayizE/creelbox/issues) atalean, azkar erreproduzitu eta konpondu ahal izateko.",
  trouble_terminal_summary: "Abiarazi terminaletik abio-erregistro xehatuak lortzeko (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Erantsi sortutako fitxategia edo terminaleko irteera zure arazo-txostenari.",
  tech_h2: "Barrualdea",
  tech_content: TECH_CONTENT,
  contrib_h2: "Laguntzea",
  contrib_line: "Akatsen txostenak, itzulpenak ({{LANG_COUNT}} hizkuntza), UI doikuntzak eta pull request-ak ongi etorriak dira. Irakurri [`CONTRIBUTING.md`](CONTRIBUTING.md) konpromiso konbentzionaletarako, aldaketa-erregistroko zatietarako, ingelesezko PR arauetarako eta derrigorrezko egiaztapenetarako, eta [`AGENTS.md`](AGENTS.md) kode-basearen arkitekturarako.",
  tos_h2: "Erabilera-baldintzak eta lizentzia",
  tos_note: "Creelbox erabilera pertsonalerako helburu orokorreko mahaigaineko tresna bat da. Harekin zer deskargatzen duzun, eta horretarako eskubidea duzun ala ez, zeuk erantzun behar duzu — gunearen baldintzak eta bizi zaren tokiko copyright-legea barne. Ez erabili eskubiderik ez duzun lanak kopiatzeko edo birbanatzeko; egileek ez dute erantzukizunik onartzen erabilera okerragatik.",
  license_h2: "Lizentzia",
  license_note: "[**GNU General Public License v3.0 edo berriagoa (GPLv3)**](LICENSE) lizentziapean argitaratua — librea, kode irekikoa eta zurea betiko. Creelbox [Antonio Orionus](https://github.com/antonio-orionus)-en [Arroxy](https://github.com/Arroxy/Arroxy) proiektuaren adarkadura gisa hasi zen, zeinaren copyright-oharrak `LICENSE` eta `THIRD_PARTY_NOTICES.txt` fitxategietan mantentzen diren lizentzia horrek eskatzen duen bezala; Creelbox ez da proiektu hori, ez darama haren markarik, eta ez du haren egileak babesten edo laguntzen. Hemengo akatsak [biltegi honetan](https://github.com/MFayizE/creelbox/issues) jakinarazi behar dira.",
  back_to_top: "↑ Itzuli gora",
  footer_credit: "GPLv3 · Egilea: <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — desktop-skal på tværs af platforme
- **React 19** + **TypeScript** — brugerflade
- **Tailwind CSS v4** — styling
- **Zustand** — tilstandshåndtering
- **yt-dlp** + **ffmpeg** — download- og mux-motor (hentes under kørsel: yt-dlp holdes opdateret, ffmpeg/ffprobe installeres én gang og bevares på tværs af opdateringer)
- **Vite** + **electron-vite** — byggeværktøjer
- **Vitest** + **Playwright** — enheds- og end-to-end-tests

</details>

<details>
<summary><strong>Forudsætninger &amp; platformsopsætning — Alle platforme, Windows, macOS &amp; Linux</strong></summary>

### Alle platforme

| Værktøj | Version | Installation |
| --- | --- | --- |
| Git | enhver | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` eller \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` eller \`package.json\` \`packageManager\` |

Anbefalet: installer \`mise\`, og kør derefter \`mise install\` i checkouten. Uden mise skal du manuelt aktivere Node.js fra \`.node-version\` og Bun fra \`package.json\` før \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktop development with C++) og Python kan være nødvendige til native genopbygninger.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Når du har klonet, så kør \`mise trust && mise install\` fra checkouten. Hvis din shell allerede bruger \`fnm\`, \`nvm\` eller en Homebrew-Bun, så aktivér mise i \`~/.zshrc\`, så Creelbox får Node.js 24.21.0 og Bun 1.4.2:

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

### Klon &amp; kør

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Byg &amp; pak

\`\`\`bash
bun run build        # typecheck + compile
bun run dist         # package for current OS
bun run dist:win     # package Windows targets when run on a supported host
\`\`\`

> \`bun run bootstrap\` installerer afhængigheder, genopbygger Electrons native moduler, verificerer Electron, klargør indlejret ffmpeg/ffprobe til udvikling og installerer Playwright Chromium. Release-builds henter yt-dlp, ffmpeg og ffprobe rent under kørsel i din appdatamappe — ingen af dem følger med i installationsprogrammet.`;

export const da = {
  icon_alt: "Creelbox-ikon",
  hero_image_alt: "Creelbox: URL-skærmen med et link klar til download ved siden af den indbyggede browser.",
  hero_banner_line1: "Indsæt et link,",
  hero_banner_line2: "eller gå på opdagelse.",
  title: "**Den universelle videodownloader** til YouTube og over 2.000 andre websteder — med en rigtig indbygget browser.<br />Gratis, open source og din til at beholde på **Windows, macOS, Linux og Android**.",
  tagline: "Ingen reklamer. Ingen konti. Intet mersalg. Intet forlader din computer ud over selve downloadet.",
  read_in_label: "Læs på:",
  read_in_summary: "Læs denne README på {{LANG_COUNT}} sprog",
  badge_release_alt: "Udgivelse",
  badge_build_alt: "Build",
  badge_website_alt: "Hjemmeside",
  badge_platforms_alt: "Platforme",
  badge_license_alt: "Licens",
  badge_i18n_alt: "Sprog",
    cta_website: "Hjemmeside",
cta_latest: "↓ Installer Creelbox",
  cta_screens: "Udforsk skærmene",
  cta_source: "Byg fra kildekode",
  cta_issue: "Rapportér et problem",
  last_updated: "Sidst opdateret: {{LAST_UPDATED}}.",
  toc_heading: "Indhold",
  nav_start: "3 måder at hente på",
  nav_screens: "De 4 skærme",
  nav_can: "Hvad den kan hente",
  nav_sites: "2.000+ websteder",
  nav_install: "Installer",
  nav_privacy: "Privatliv",
  nav_faq: "Ofte stillede spørgsmål",
  nav_tech: "Byg",
  start_h2: "Tre måder at starte et download på",
  start_paste_h3: "Indsæt et link",
  start_paste: "Kopiér en adresse hvor som helst, så har Creelbox den klar, når du skifter tilbage. Ét klik sender den direkte i køen med din aktive profil; ét klik mere åbner den trinvise formatvælger.",
  start_browse_h3: "Surf frem til det",
  start_browse: "**Udforsk** er en rigtig browser med flere faner indbygget direkte i appen. Find en video, som du plejer, klik på **Download**, højreklik på et link, eller hent flere streams via sidedetektoren.",
  start_hotkey_h3: "Brug genvejstasten",
  start_hotkey: "Tryk på den globale genvej (`Ctrl+Shift+D` / `Cmd+Shift+D`) fra en hvilken som helst app for at sætte det link, der ligger i din udklipsholder, i kø uden at skifte vindue, så downloads starter, mens du læser videre.",
  screens_h2: "De fire skærme",
  screen_url_h3: "URL",
  screen_url_subtitle: "Enkelte links & partier",
  screen_url: "Indsæt ét link, så læser Creelbox, hvad der faktisk er der — en enkelt video, afspilningsliste, kanal eller livestream — og tilbyder de valg, der passer. Indsæt flere links på én gang, så ryddes dubletter automatisk.",
  screen_explore_h3: "Udforsk",
  screen_explore_subtitle: "Indbygget live-browser",
  screen_explore: "En rigtig browser med levende faner: forlad en fane og vend tilbage til, at den stadig er rullet ned og afspiller. Log ind én gang her for at hente private videoer eller medlemsvideoer uden at eksportere en cookiefil, plus en streamdetektor til den aktuelle side.",
  screen_downloads_h3: "Downloads",
  screen_downloads_subtitle: "Kø & inspektør",
  screen_downloads: "Alt, der er i gang og færdigt, som en tabel, der kan sorteres og søges i, eller rummelige kort. Filtrér efter status, type eller websted; udfør massehandlinger på afkrydsede rækker; se gemte filer, stier og rå logfiler i sidepanelet.",
  screen_profiles_h3: "Profiler",
  screen_profiles_subtitle: "Gemte downloadopskrifter",
  screen_profiles: "En profil er et gemt svar på <em>»hvordan skal dette downloades?«</em> — opløsning, codec, undertekster, SponsorBlock, mappe og filnavn. Fastgør op til 5 til hurtiglinjen på URL-skærmen, eller tildel pr. element i en afspilningsliste.",
  more_screenshots_summary: "Flere skærmbilleder — Bulk-URL'er, Profilredigering, Login i Udforsk, 8K HDR, Trimning & Temaer",
  shot_bulk_cap: "Bulk-URL'er i rækker",
  shot_editor_cap: "Profilredigering & filnavnsmærker",
  shot_explore_cap: "Sikkerhedsvejledning til login i Udforsk",
  shot_8k_cap: "8K HDR & valg af codec",
  shot_audio_cap: "Flersprogede lydspor",
  shot_part_cap: "Intervalskyder & kapitelklip",
  shot_per_item_cap: "Profil-tilsidesættelser pr. element i afspilningslister",
  shot_themes_cap: "Mørkt & lyst tema",
  android_h2: "Creelbox til Android",
  android_intro: "Nativ mobiloplevelse til **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — bygget med Capacitor, indlejret `yt-dlp` + QuickJS-ng, tabsfri HD-fletning på enheden med `MediaMuxer`, modtagelse via delingsmenu (`Share → Creelbox`), indbygget reklamefri Udforsk-browser med live registrering af sidelinks, SAF-mappevælger og baggrundsdownloads via forgrundstjeneste. 32-bit Android-enheder understøttes ikke.",
  android_shot_pull: "Hentning og hurtigprofiler",
  android_shot_explore: "Udforsk og live-registrering",
  android_shot_downloads: "Downloads og live-status",
  android_shot_profiles: "Egne profiler",
  can_h2: "Hvad den kan hente",
  can_quality_h3: "Billede og lyd",
  can_quality_summary: "• Op til **8K (4320p) / 4K HDR10** ved 60 fps eller kompakt 480p–720p<br/>• **Bedste billede (AV1 · VP9)** eller **Smart TV (MP4 · H.264)**<br/>• Springer YouTubes **AI-opskalerede** streams over som standard<br/>• Kompatibel stereo, **Surround / Dolby**-lyd & flersprogede spor<br/>• **Kun lyd** (beholdt som den er eller MP3, M4A, Opus, WAV, FLAC) & kun undertekster",
  can_quality_1: "Op til **8K (4320p)**, gennem 4K UHD, 1440p, 1080p, 720p og derunder",
  can_quality_2: "**60 fps og HDR10** bevares, som de er, uden at blive fladet ud",
  can_quality_3: "**AV1, VP9 og H.264** — vælg codec, eller lad en profil foretrække én",
  can_quality_4: "**Surround- og Dolby**-lydspor, hvor et websted tilbyder dem",
  can_quality_5: "**Flere lydsprog** på én video, valgt pr. download",
  can_quality_6: "**Kun lyd**, beholdt som den er eller konverteret til MP3, M4A, Opus, WAV eller FLAC",
  can_pick_h3: "Vælg, hvad du vil have med",
  can_pick_summary: "• Enkelte videoer, Mixes, afspilningslister, kanaler & livestreams<br/>• Vælg intervaller (f.eks. `1–10`), kapitler, billednøjagtige klip eller bestemte spor<br/>• **Tildel forskellige profiler pr. element i en afspilningsliste**<br/>• **SponsorBlock** — markér som kapitler eller klip 7 segmentkategorier ud<br/>• Indlejr kapitler, metadata, coverbillede & `.m3u`-afspilningslister",
  can_pick_1: "**En del af en video** — træk et interval, eller vælg kapitler, med et præcist klip, når billedet skal sidde på rammen",
  can_pick_2: "**Afspilningslister og kanaler** — det hele, de første N eller dem, du krydser af",
  can_pick_3: "**Undertekster** på ethvert sprog, webstedet har, indlejret eller ved siden af filen, med automatiske undertekster, når der ikke er andet",
  can_pick_4: "**SponsorBlock**-segmenter markeret som kapitler eller klippet ud",
  can_pick_5: "**Miniaturer, kapitler og metadata** skrevet ind i filen",
  can_where_h3: "Hvor det ender",
  can_where_summary: "• Globalt mål eller mappe-tilsidesættelser pr. profil<br/>• Automatiske undermapper til profiler & afspilningslister med `.m3u`-lister<br/>• **14 filnavnsmærker** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Brug `/` i skabeloner for automatisk at sortere i indlejrede mapper<br/>• Skånsomt anmodningstempo & hastighedsgrænser for at undgå hastighedsbegrænsning",
  can_where_1: "En mappe pr. profil, eller én til det hele",
  can_where_2: "Filnavne ud fra en skabelon — titel, uploader, dato, opløsning, indeks",
  can_where_3: "Afspilningslister gemt som mapper med en `.m3u` ved siden af",
  can_where_4: "Flere downloads samtidig, med en hastighedsgrænse hvis du ønsker det",
  sites_h2: "Websteder",
  sites_line: "Creelbox downloader fra **YouTube** og **over 2.000 andre video-, lyd- og udsendelseswebsteder** — herunder Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion og PeerTube. Drevet af `yt-dlp`- og `FFmpeg`-motorer, der håndteres under kørsel og opdateres automatisk i appen uden opsætning via kommandolinjen.",
  dl_h2: "Installer",
  dl_requirements: "**Krav:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak eller tar.gz) · Android 8.0+ (64-bit APK) — ingen Python, FFmpeg eller CLI-værktøjer kræves.",
  dl_oneline_note: "Linux-installationsscriptet installerer `x86_64`-bygget i `~/.local/bin` og advarer, hvis `~/.local/bin` endnu ikke er i din PATH.",
  dl_platform_col: "Platform",
  dl_format_col: "Download",
  dl_notes_col: "Noter",
  dl_win_package_note: "Standard NSIS-installationsprogram (`Setup.exe`), bærbar (`.exe`, deler `%APPDATA%\\creelbox`) eller Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Træk til `Applications` (Apple Silicon & Intel), eller installer via Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak-pakke eller bærbart `.tar.gz`-arkiv.",
  dl_android_package_note: "Android 8.0+ 64-bit APK'er (`arm64-v8a`, `x86_64` eller 64-bit `universal`) med indbygget opdateringsfunktion; 32-bit Android understøttes ikke.",
  dl_cli_summary: "Homebrew- & énlinjes shell-installationskommandoer",
  dl_grab: "Hent den seneste udgivelse",
  dl_win_first_h3: "Windows: første start",
  dl_win_smartscreen_intro: "Creelbox er endnu ikke kodesigneret, så Windows SmartScreen advarer dig første gang. Vælg **Flere oplysninger**, og derefter **Kør alligevel**. De kontrolsummer, der udgives med hver version, lader dig verificere filen, før du kører den.",
  dl_macos_first_h3: "macOS: første start",
  dl_macos_first: "Homebrew-casken håndterer dette for dig. Hvis du downloadede `.dmg` direkte, blokerer macOS den første opstart; åbn **Systemindstillinger → Anonymitet & sikkerhed** og vælg **Åbn alligevel**, eller fjern karantæneflaget:",
  dl_linux_first_h3: "Linux: første start",
  dl_linux_first: "AppImage kræver eksekveringsrettigheden (`chmod +x`). Flatpak- og tar.gz-byg kører direkte. På Wayland bruger Creelbox portalen til fildialoger og globale genveje (bekræft eller tilknyt genvejen i dit skrivebords indstillinger for tastaturgenveje, hvis det er nødvendigt); dekryptering af browsercookies bruger skrivebordets Secret Service (`org.freedesktop.secrets`). Hvis vinduet åbner blankt på grund af en GPU-driverfejl, skal du oprette `argv.json` i din brugerdatamappe med `{\"disable-hardware-acceleration\": true}` og genstarte.",
  shot_smartscreen_more_alt: "Windows SmartScreen med Flere oplysninger fremhævet",
  shot_smartscreen_run_alt: "Windows SmartScreen med Kør alligevel fremhævet",
  privacy_h2: "Privatliv",
  privacy_tip_title: "Lokal først af design.",
  privacy_tip_body: "Creelbox har ingen brugerkonti, ingen reklamer og ingen sporing. Dine downloads, profiler og browser-sessioner i Udforsk bliver strengt på din egen maskine.",
  privacy_1: "**Intet forlader enheden uden at spørge.** Den eneste trafik Creelbox som standard foretager, er til de websteder du angiver, til GitHub for egne opdateringer og `yt-dlp` / `FFmpeg`-værktøjer under kørsel samt en forespørgsel til YouTube ved opstart for at klargøre sessionstokens.",
  privacy_2: "**Valgfrit anonymt livstegn (slået fra som standard):** Hvis det er aktiveret under *Indstillinger → Adfærd*, sendes et dagligt ping med kun appversion, installationskanal, OS, sprog, land og opsætningstilstand for motoren — **aldrig id'er, URL'er, videotitler eller filnavne**.",
  privacy_3: "**Logins forbliver adskilte.** Sessioner i Udforsk ligger i en isoleret browserprofil på disken; når du downloader fra et websted du er logget ind på, læses og kopieres cookies på denne computer, sendes kun til det websted der downloades fra og sendes aldrig til Creelbox.",
  privacy_4: "**Dit bibliotek er almindelige filer.** Indstillinger, køstatus, Udforsk-logins og downloadede værktøjer ligger i din brugerdatamappe (`%APPDATA%\\creelbox` på Windows inklusive Bærbar/Scoop, `~/Library/Application Support/creelbox` på macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` på Linux og `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` på Flatpak); afinstallation lader denne mappe være i fred, medmindre du vælger at slette den. *Gem diagnosticering* fjerner dit OS-brugernavn/sti, før logfilerne pakkes.",
  privacy_warn_title: "Kontobemærkning ved brug af Cookies / login i Udforsk:",
  privacy_warn_body: "Websteder som YouTube kan markere — og nogle gange begrænse — konti, hvis cookies bruges af downloadværktøjer. Hvis du logger ind i Udforsk for at hente private eller aldersbegrænsede videoer, bør du bruge en sekundær konto, når det er muligt.",
  faq_h2: "Ofte stillede spørgsmål",
  faq_q1: "Skal jeg selv installere yt-dlp eller FFmpeg?",
  faq_a1: "Nej. Creelbox henter begge ved første kørsel og holder selv yt-dlp opdateret. FFmpeg installeres én gang og bevares på tværs af opdateringer.",
  faq_q2: "Hvorfor er der en browser inde i en downloader?",
  faq_a2: "Fordi nogle videoer kun findes for en konto, der kan se dem, og fordi det er nemmere at finde en video end at kopiere dens adresse. Når du logger ind i Udforsk, kan Creelbox hente dine egne private videoer samt listerne Se senere og Videoer, du synes godt om, uden at du skal eksportere en cookiefil.",
  faq_q3: "Er en sekundær konto en god idé?",
  faq_a3: "Til YouTube, ja. Kraftig download fra én konto kan tiltrække opmærksomhed. Creelbox foreslår af samme grund en sekundær konto ved første brug, og valget er dit.",
  faq_q4: "Går det i stykker, når et websted ændrer sig?",
  faq_a4: "Sommetider, kortvarigt. yt-dlp er det, der tilpasser sig, og Creelbox holder den automatisk opdateret, så de fleste nedbrud retter sig selv uden en appopdatering.",
  faq_q5: "Hvorfor vil »Bedste billede« (AV1 / VP9) nogle gange ikke afspille i QuickTime eller på ældre tv?",
  faq_a5: "AV1 og VP9 leverer den skarpeste kvalitet ved den mindste filstørrelse og afspilles problemfrit i VLC, mpv og moderne browsere. For garanteret kompatibilitet på ældre tv, i QuickTime eller i videoredigeringsprogrammer kan du vælge en hvilken som helst **Smart TV (MP4 · H.264)**-profil.",
  faq_q6: "Kan jeg nøjes med lyden eller undgå hastighedsgrænser på store afspilningslister?",
  faq_a6: "Ja — udtræk lyden, som den er, eller konvertér til MP3, M4A, Opus, WAV eller FLAC med indlejret coverbillede og tags. Ved store afspilningslister bør du holde **Skånsomme downloads** på *Afbalanceret* eller *Forsigtig* under *Indstillinger → Netværk* og holde *Downloads ad gangen* lavt (1–2).",
  faq_q7: "Hvor mange sprog taler appen?",
  faq_a7: "Brugerfladen er oversat til {{LANG_COUNT}} sprog og følger som standard dit system.",
  faq_q8: "Er dette lovligt?",
  faq_a8: "At downloade noget, du har ret til at have, er. At downloade noget, du ikke har ret til, er ikke, og intet værktøj ændrer på det. Se vilkårene nedenfor.",
  trouble_h2: "Når noget går galt",
  trouble_intro: "1. **Se rækkens log:** På skærmen *Downloads* vælger du det mislykkede element og åbner fanen **Logfiler** i inspektøren til højre for at se den præcise meddelelse fra download-motoren.\n2. **Gem en diagnosticeringsfil:** Gå til *Indstillinger → Adfærd → Gem diagnosticeringsfil* for at samle versioner og seneste logfiler med stien til din brugermappe fjernet.\n3. **Åbn et issue:** Vedhæft den pakke på [GitHub Issues](https://github.com/MFayizE/creelbox/issues), så vi hurtigt kan genskabe og rette fejlen.",
  trouble_terminal_summary: "Start fra terminalen for udførlige opstartslogfiler (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Vedhæft den genererede fil eller terminaloutputtet til din fejlrapport.",
  tech_h2: "Under motorhjelmen",
  tech_content: TECH_CONTENT,
  contrib_h2: "Bidrag",
  contrib_line: "Fejlrapporter, oversættelser ({{LANG_COUNT}} sprog), UI-finpudsning og pull requests er velkomne. Læs [`CONTRIBUTING.md`](CONTRIBUTING.md) for konventionelle commits, changelog-fragmenter, regler om kun-engelske PR'er og påkrævede kontroller, samt [`AGENTS.md`](AGENTS.md) for kodebasens arkitektur.",
  tos_h2: "Brugsvilkår &amp; Licens",
  tos_note: "Creelbox er et generelt desktopværktøj til personlig brug. Hvad du downloader med det, og om du har ret til det, er dit ansvar at vurdere — herunder websteders vilkår og ophavsretslovgivningen, hvor du bor. Brug det ikke til at kopiere eller videredistribuere værker, du ikke har ret til; forfatterne påtager sig intet ansvar for misbrug.",
  license_h2: "Licens",
  license_note: "Udgivet under [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — gratis, open source og din til at beholde. Creelbox begyndte som en fork af [Arroxy](https://github.com/Arroxy/Arroxy) af [Antonio Orionus](https://github.com/antonio-orionus), hvis ophavsretsmeddelelser forbliver i `LICENSE` og `THIRD_PARTY_NOTICES.txt`, som denne licens kræver; Creelbox er ikke det projekt, bærer intet af dets branding og er hverken godkendt eller understøttet af dets ophavsmand. Fejl her hører til i [dette repository](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Tilbage til toppen",
  footer_credit: "GPLv3 · Bygget af <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

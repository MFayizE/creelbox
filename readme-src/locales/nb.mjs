const TECH_CONTENT = `<details>
<summary><strong>Teknologi</strong></summary>

- **Electron** — plattformuavhengig skrivebordsskall
- **React 19** + **TypeScript** — brukergrensesnitt
- **Tailwind CSS v4** — styling
- **Zustand** — tilstandshåndtering
- **yt-dlp** + **ffmpeg** — nedlastings- og muxing-motor (hentes under kjøring: yt-dlp holdes oppdatert, ffmpeg/ffprobe installeres én gang og beholdes på tvers av oppdateringer)
- **Vite** + **electron-vite** — byggeverktøy
- **Vitest** + **Playwright** — enhetstester og ende-til-ende-tester

</details>

<details>
<summary><strong>Forutsetninger og plattformoppsett — Alle plattformer, Windows, macOS og Linux</strong></summary>

### Alle plattformer

| Verktøy | Versjon | Installasjon |
| --- | --- | --- |
| Git | alle | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` eller \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` eller \`package.json\` \`packageManager\` |

Anbefalt: installer \`mise\`, og kjør deretter \`mise install\` i det utsjekkede prosjektet. Uten mise må du aktivere Node.js fra \`.node-version\` og Bun fra \`package.json\` manuelt før \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (skrivebordsutvikling med C++) og Python kan være nødvendig for native ombygginger.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Etter kloning kjører du \`mise trust && mise install\` fra det utsjekkede prosjektet. Hvis skallet ditt allerede bruker \`fnm\`, \`nvm\` eller en Bun fra Homebrew, aktiverer du mise i \`~/.zshrc\` slik at Creelbox får Node.js 24.21.0 og Bun 1.4.2:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Bygg- og Electron-kjøretidsavhengigheter
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Kun E2E-tester (Electron trenger en skjerm)
sudo apt install -y xvfb
\`\`\`

</details>

### Klon og kjør

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Bygg og pakk

\`\`\`bash
bun run build        # typekontroll + kompilering
bun run dist         # pakk for gjeldende OS
bun run dist:win     # pakk Windows-mål når kjørt på en støttet vert
\`\`\`

> \`bun run bootstrap\` installerer avhengigheter, bygger Electron-native-moduler på nytt, verifiserer Electron, klargjør innebygd ffmpeg/ffprobe for utvikling og installerer Playwright Chromium. Utgivelsesbygg henter yt-dlp, ffmpeg og ffprobe rent under kjøring i appdatamappen din — ingen følger med inne i installasjonsprogrammet.`;

export const nb = {
  icon_alt: "Creelbox-ikon",
  hero_image_alt: "Creelbox: URL-skjermen med en lenke klar til nedlasting, ved siden av den innebygde nettleseren.",
  hero_banner_line1: "Lim inn en lenke,",
  hero_banner_line2: "eller bare surf.",
  title: "**Den universelle videonedlasteren** for YouTube og over 2000 andre nettsteder — med en ekte innebygd nettleser.<br />Gratis, åpen kildekode og din til odel og eie på **Windows, macOS, Linux og Android**.",
  tagline: "Ingen reklame. Ingen kontoer. Ingen mersalg. Ingenting forlater maskinen din bortsett fra selve nedlastingen.",
  read_in_label: "Les på:",
  read_in_summary: "Les denne README-en på {{LANG_COUNT}} språk",
  badge_release_alt: "Utgivelse",
  badge_build_alt: "Bygg",
  badge_website_alt: "Nettsted",
  badge_platforms_alt: "Plattformer",
  badge_license_alt: "Lisens",
  badge_i18n_alt: "Språk",
    cta_website: "Nettsted",
cta_latest: "↓ Installer Creelbox",
  cta_screens: "Utforsk skjermbildene",
  cta_source: "Bygg fra kildekode",
  cta_issue: "Rapporter et problem",
  last_updated: "Sist oppdatert: {{LAST_UPDATED}}.",
  toc_heading: "Innhold",
  nav_start: "3 måter å hente på",
  nav_screens: "De 4 skjermene",
  nav_can: "Hva den henter",
  nav_sites: "2000+ nettsteder",
  nav_install: "Installer",
  nav_privacy: "Personvern",
  nav_faq: "Spørsmål",
  nav_tech: "Bygg",
  start_h2: "Tre måter å starte en nedlasting på",
  start_paste_h3: "Lim inn en lenke",
  start_paste: "Kopier en adresse hvor som helst, så har Creelbox den klar når du bytter tilbake. Ett klikk sender den rett til køen med den aktive profilen din; ett klikk til åpner den trinnvise formatvelgeren.",
  start_browse_h3: "Surf til den",
  start_browse: "**Utforsk** er en ekte nettleser med flere faner bygget rett inn i appen. Finn en video slik du pleier, klikk på **Last ned**, høyreklikk på en hvilken som helst lenke, eller hent flere strømmer via sidedetektoren.",
  start_hotkey_h3: "Bruk hurtigtasten",
  start_hotkey: "Trykk på den globale snarveien (`Ctrl+Shift+D` / `Cmd+Shift+D`) fra en hvilken som helst app for å legge lenken på utklippstavlen i køen uten å bytte vindu, slik at nedlastingene starter mens du leser videre.",
  screens_h2: "De fire skjermene",
  screen_url_h3: "URL",
  screen_url_subtitle: "Enkeltlenker og grupper",
  screen_url: "Lim inn én lenke, så leser Creelbox hva som faktisk ligger der — en enkelt video, spilleliste, kanal eller direktesending — og tilbyr valgene som passer. Lim inn flere lenker samtidig, så fjernes duplikater automatisk.",
  screen_explore_h3: "Utforsk",
  screen_explore_subtitle: "Innebygd ekte nettleser",
  screen_explore: "En ekte nettleser med levende faner: forlat en fane og kom tilbake til samme rulleposisjon og avspilling. Logg på én gang her for å hente private videoer eller medlemsvideoer uten å eksportere noen informasjonskapselfil, pluss en strømdetektor for den gjeldende siden.",
  screen_downloads_h3: "Nedlastinger",
  screen_downloads_subtitle: "Kø og detaljer",
  screen_downloads: "Alt som pågår og er fullført, som en sorterbar og søkbar tabell eller romslige kort. Filtrer etter status, type eller nettsted; utfør massehandlinger på avkryssede rader; og se skrevne filer, baner og rå logger i sidepanelet.",
  screen_profiles_h3: "Profiler",
  screen_profiles_subtitle: "Lagrede nedlastingsoppskrifter",
  screen_profiles: "En profil er et lagret svar på <em>«hvordan skal dette lastes ned?»</em> — oppløsning, kodek, undertekster, SponsorBlock, mappe og filnavn. Fest opptil 5 til hurtiglinjen på URL-skjermen eller tildel per spillelisteelement.",
  more_screenshots_summary: "Flere skjermbilder — Flere URL-er, Profilredigering, Utforsk-pålogging, 8K HDR, Klipping og Temaer",
  shot_bulk_cap: "Rader for flere URL-er",
  shot_editor_cap: "Profilredigering og filnavn-tokens",
  shot_explore_cap: "Sikkerhetsveiledning for Utforsk-pålogging",
  shot_8k_cap: "8K HDR og valg av kodek",
  shot_audio_cap: "Lydspor på flere språk",
  shot_part_cap: "Områdebryter og kapittelklipp",
  shot_per_item_cap: "Overstyring av profil per spillelisteelement",
  shot_themes_cap: "Mørkt og lyst tema",
  android_h2: "Creelbox for Android",
  android_intro: "Egen mobilopplevelse for **Android 8.0+ (64-biters: `arm64-v8a`, `x86_64`)** — bygget med Capacitor, innebygd `yt-dlp` + QuickJS-ng, tapsfri HD-sammenslåing med `MediaMuxer` på enheten, mottak fra delingsarket (`Share → Creelbox`), innebygd reklamefri Utforsk-nettleser med sanntids lenkegjenkjenning på siden, SAF-mappevelger og bakgrunnsnedlastinger med forgrunnstjeneste. 32-biters Android-enheter støttes ikke.",
  android_shot_pull: "Nedlasting og hurtigprofiler",
  android_shot_explore: "Utforsk og direkte oppdaging",
  android_shot_downloads: "Nedlastinger og direkte fremdrift",
  android_shot_profiles: "Egne profiler",
  can_h2: "Hva den kan hente",
  can_quality_h3: "Bilde og lyd",
  can_quality_summary: "• Opptil **8K (4320p) / 4K HDR10** i 60 fps eller kompakt 480p–720p<br/>• **Beste bilde (AV1 · VP9)** eller **Smart-TV (MP4 · H.264)**<br/>• Hopper over YouTubes **KI-oppskalerte** strømmer som standard<br/>• Kompatibel stereo, **Surround / Dolby**-lyd og flerspråklige spor<br/>• **Bare lyd** (beholdt som den er eller MP3, M4A, Opus, WAV, FLAC) og bare undertekster",
  can_quality_1: "Opptil **8K (4320p)**, gjennom 4K UHD, 1440p, 1080p, 720p og lavere",
  can_quality_2: "**60 fps og HDR10** beholdes slik de er, uten å flates ut",
  can_quality_3: "**AV1, VP9 og H.264** — velg kodeken, eller la en profil foretrekke én",
  can_quality_4: "**Surround- og Dolby**-lydspor der et nettsted tilbyr dem",
  can_quality_5: "**Flere lydspråk** på én video, valgt per nedlasting",
  can_quality_6: "**Bare lyd**, beholdt som den er eller konvertert til MP3, M4A, Opus, WAV eller FLAC",
  can_pick_h3: "Velge hva som skal tas med",
  can_pick_summary: "• Enkeltvideoer, Mixer, spillelister, kanaler og direktesendinger<br/>• Velg områder (f.eks. `1–10`), kapitler, bildenøyaktig klipping eller bestemte spor<br/>• **Tildel ulike profiler per spillelisteelement**<br/>• **SponsorBlock** — marker som kapitler eller klipp ut 7 segmentkategorier<br/>• Bygg inn kapitler, metadata, omslagsbilde og `.m3u`-spillelister",
  can_pick_1: "**Del av en video** — dra et område eller velg kapitler, med et nøyaktig kutt når du trenger riktig bilde",
  can_pick_2: "**Spillelister og kanaler** — alt sammen, de første N, eller de du krysser av",
  can_pick_3: "**Undertekster** på alle språk nettstedet har, bygget inn eller ved siden av filen, med automatisk teksting når det ikke finnes annet",
  can_pick_4: "**SponsorBlock**-segmenter markert som kapitler eller klippet ut",
  can_pick_5: "**Miniatyrbilder, kapitler og metadata** skrevet inn i filen",
  can_where_h3: "Hvor det havner",
  can_where_summary: "• Global målmappe eller overstyring per profil<br/>• Automatiske undermapper for profil og spilleliste med `.m3u`-lister<br/>• **14 filnavn-tokens** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Bruk `/` i maler for å sortere automatisk inn i nøstede mapper<br/>• Skånsomt forespørselstempo og hastighetsgrenser for å unngå begrensninger",
  can_where_1: "Én mappe per profil, eller én for alt",
  can_where_2: "Filnavn fra en mal — tittel, opplaster, dato, oppløsning, indeks",
  can_where_3: "Spillelister lagret som mapper, med en `.m3u`-fil ved siden av",
  can_where_4: "Flere nedlastinger samtidig, med en hastighetsgrense hvis du ønsker det",
  sites_h2: "Nettsteder",
  sites_line: "Creelbox laster ned fra **YouTube** og **over 2000 andre video-, lyd- og kringkastingsnettsteder** — inkludert Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion og PeerTube. Drevet av `yt-dlp`- og `FFmpeg`-motorer som oppdateres automatisk inne i appen uten kommandolinjeoppsett.",
  dl_h2: "Installer",
  dl_requirements: "**Krav:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon og Intel) · Linux x86_64 (AppImage, Flatpak eller tar.gz) · Android 8.0+ (64-biters APK) — ingen Python, FFmpeg eller CLI-verktøy kreves.",
  dl_oneline_note: "Linux-installasjonsskriptet installerer `x86_64`-bygget i `~/.local/bin` og advarer hvis `~/.local/bin` ikke er i PATH ennå.",
  dl_platform_col: "Plattform",
  dl_format_col: "Nedlasting",
  dl_notes_col: "Merknader",
  dl_win_package_note: "Standard NSIS-installasjonsprogram (`Setup.exe`), bærbar (`.exe`, deler `%APPDATA%\\creelbox`) eller Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Dra til `Applications` (Apple Silicon og Intel), eller installer via Homebrew-cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak-pakke eller bærbart `.tar.gz`-arkiv.",
  dl_android_package_note: "64-biters APK-er for Android 8.0+ (`arm64-v8a`, `x86_64` eller 64-biters `universal`) med innebygd oppdatering; 32-biters Android støttes ikke.",
  dl_cli_summary: "Homebrew- og énlinjers skallkommandoer for installasjon",
  dl_grab: "Hent nyeste utgivelse",
  dl_win_first_h3: "Windows: første oppstart",
  dl_win_smartscreen_intro: "Creelbox er ikke kodesignert ennå, så Windows SmartScreen vil advare deg første gang. Velg **Mer informasjon**, og deretter **Kjør likevel**. Kontrollsummene som publiseres med hver utgivelse lar deg verifisere filen før du kjører den.",
  dl_macos_first_h3: "macOS: første oppstart",
  dl_macos_first: "Homebrew-casken ordner dette for deg. Hvis du lastet ned `.dmg` direkte, vil macOS blokkere første oppstart; åpne **Systeminnstillinger → Personvern og sikkerhet** og velg **Åpne likevel**, eller fjern karanteneflagget:",
  dl_linux_first_h3: "Linux: første oppstart",
  dl_linux_first: "AppImage trenger kjørerettigheter (`chmod +x`). Flatpak- og tar.gz-bygg kjører som de er. På Wayland bruker Creelbox portalen for fildialoger og globale snarveier (bekreft eller bind snarveien i skrivebordets innstillinger for tastatursnarveier ved behov); dekryptering av nettleserkapsler bruker skrivebordets Secret Service (`org.freedesktop.secrets`). Hvis vinduet åpnes blankt på grunn av en GPU-driverfeil, oppretter du `argv.json` i brukerdatamappen med `{\"disable-hardware-acceleration\": true}` og starter på nytt.",
  shot_smartscreen_more_alt: "Windows SmartScreen, med Mer informasjon uthevet",
  shot_smartscreen_run_alt: "Windows SmartScreen, med Kjør likevel uthevet",
  privacy_h2: "Personvern",
  privacy_tip_title: "Lokalt først, av design.",
  privacy_tip_body: "Creelbox har ingen brukerkontoer, ingen reklame og ingen sporing. Nedlastingene, profilene og nettleserøktene dine i Utforsk forblir utelukkende på din egen maskin.",
  privacy_1: "**Ingenting sendes ut uten å spørre.** Den eneste trafikken Creelbox gjør som standard er til nettstedene du peker den mot, til GitHub for egne oppdateringer og kjøretidsverktøyene `yt-dlp` / `FFmpeg`, samt en forespørsel til YouTube ved oppstart for å varme opp økttokens.",
  privacy_2: "**Valgfritt anonymt hjerteslag (av som standard):** Hvis slått på under *Innstillinger → Atferd*, sendes et daglig ping med bare appversjon, installasjonskanal, OS, språk, land og tilstanden til nedlastingsmotorens oppsett — **aldri ID-er, URL-er, videotitler eller filnavn**.",
  privacy_3: "**Innlogginger forblir adskilt.** Økter i Utforsk lagres i en isolert nettleserprofil på disken; når du laster ned fra et nettsted du er logget inn på, leses og kopieres informasjonskapslene på denne datamaskinen, sendes bare til nettstedet som lastes ned, og sendes aldri til Creelbox.",
  privacy_4: "**Biblioteket ditt er vanlige filer.** Innstillinger, køtilstand, Utforsk-innlogginger og nedlastede verktøy ligger i brukerdatamappen din (`%APPDATA%\\creelbox` på Windows inkludert bærbar/Scoop, `~/Library/Application Support/creelbox` på macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` på Linux og `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` på Flatpak); avinstallering lar denne mappen stå med mindre du velger å slette den. *Lagre diagnosefil* fjerner OS-brukernavnet og stien din før logger pakkes.",
  privacy_warn_title: "Kontovarsel ved bruk av informasjonskapsler / Utforsk-pålogging:",
  privacy_warn_body: "Nettsteder som YouTube kan flagge — og noen ganger begrense — kontoer hvis informasjonskapsler brukes av nedlastingsverktøy. Hvis du logger på inne i Utforsk for private eller aldersbegrensede videoer, bruk helst en sekundær konto når det er mulig.",
  faq_h2: "Spørsmål",
  faq_q1: "Må jeg installere yt-dlp eller FFmpeg selv?",
  faq_a1: "Nei. Creelbox henter begge ved første kjøring og holder yt-dlp oppdatert på egen hånd. FFmpeg installeres én gang og beholdes på tvers av oppdateringer.",
  faq_q2: "Hvorfor en nettleser inni en nedlaster?",
  faq_a2: "Fordi enkelte videoer bare finnes for en konto som kan se dem, og fordi det er enklere å finne en video enn å kopiere adressen dens. Når du logger på inne i Utforsk, kan Creelbox hente dine egne private videoer samt listene Se senere og Likte videoer uten at du trenger å eksportere en informasjonskapselfil.",
  faq_q3: "Er en sekundær konto lurt?",
  faq_a3: "For YouTube, ja. Mye nedlasting fra én konto kan tiltrekke seg oppmerksomhet. Creelbox foreslår en sekundær konto ved første gangs bruk av den grunnen, og valget er ditt.",
  faq_q4: "Slutter den å virke når et nettsted endrer seg?",
  faq_a4: "Av og til, kortvarig. Det er yt-dlp som tilpasser seg, og Creelbox holder den oppdatert automatisk, så de fleste feil fikser seg selv uten en appoppdatering.",
  faq_q5: "Hvorfor spilles «Beste bilde» (AV1 / VP9) noen ganger ikke av i QuickTime eller på eldre TV-er?",
  faq_a5: "AV1 og VP9 gir skarpest kvalitet ved minst filstørrelse og spilles av uten problemer i VLC, mpv og moderne nettlesere. For garantert kompatibilitet på eldre TV-er, QuickTime eller videoredigeringsprogrammer velger du en **Smart-TV (MP4 · H.264)**-profil.",
  faq_q6: "Kan jeg hente bare lyden eller unngå forespørselsgrenser på store spillelister?",
  faq_a6: "Ja — hent ut lyden som den er, eller konverter til MP3, M4A, Opus, WAV eller FLAC med omslagsbilde og tagger innebygd. For store spillelister bør du la **Skånsomme nedlastinger** stå på *Balansert* eller *Forsiktig* under *Innstillinger → Nettverk*, og holde *Samtidige nedlastinger* lavt (1–2).",
  faq_q7: "Hvor mange språk snakker appen?",
  faq_a7: "Grensesnittet er oversatt til {{LANG_COUNT}} språk og følger systemet ditt som standard.",
  faq_q8: "Er dette lovlig?",
  faq_a8: "Å laste ned noe du har rett til å ha er lovlig. Å laste ned noe du ikke har rett til er det ikke, og ingen verktøy endrer på det. Se vilkårene nedenfor.",
  trouble_h2: "Når noe går galt",
  trouble_intro: "1. **Undersøk radloggen:** På skjermen *Nedlastinger* velger du det mislykkede elementet og åpner fanen **Logger** i detaljpanelet til høyre for å se den nøyaktige meldingen fra nedlastingsmotoren.\n2. **Lagre en diagnosefil:** Gå til *Innstillinger → Atferd → Lagre diagnosefil* for å samle versjoner og nylige logger med brukermappebanen din fjernet.\n3. **Opprett en sak:** Legg ved den pakken på [GitHub Issues](https://github.com/MFayizE/creelbox/issues) så vi raskt kan gjenskape og rette feilen.",
  trouble_terminal_summary: "Start fra terminal for utførlige oppstartslogger (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Legg ved den genererte filen eller terminalutdataene i problemrapporten din.",
  tech_h2: "Under panseret",
  tech_content: TECH_CONTENT,
  contrib_h2: "Bidra",
  contrib_line: "Feilrapporter, oversettelser ({{LANG_COUNT}} språk), finpuss av grensesnittet og pull-forespørsler er velkomne. Les [`CONTRIBUTING.md`](CONTRIBUTING.md) for konvensjonelle commits, endringsloggfragmenter, regler for kun engelsk i PR-er og påkrevde kontroller, samt [`AGENTS.md`](AGENTS.md) for arkitekturen til kodebasen.",
  tos_h2: "Bruksvilkår og lisens",
  tos_note: "Creelbox er et generelt skrivebordsverktøy til personlig bruk. Hva du laster ned med det, og om du har rett til det, er ditt eget ansvar — inkludert nettstedsvilkår og opphavsrettslovene der du bor. Ikke bruk det til å kopiere eller videredistribuere arbeid du ikke har rett til; utviklerne påtar seg intet ansvar for misbruk.",
  license_h2: "Lisens",
  license_note: "Utgitt under [**GNU General Public License v3.0 or later (GPLv3)**](LICENSE) — gratis, åpen kildekode og din til odel og eie. Creelbox begynte som en fork av [Arroxy](https://github.com/Arroxy/Arroxy) av [Antonio Orionus](https://github.com/antonio-orionus), hvis opphavsrettsmerknader forblir i `LICENSE` og `THIRD_PARTY_NOTICES.txt` slik lisensen krever; Creelbox er ikke det prosjektet, bærer ingen av dets merkevarebygging, og er verken anbefalt eller støttet av opphavsmannen. Feil her hører hjemme i [dette repositoriet](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Tilbake til toppen",
  footer_credit: "GPLv3 · Bygget av <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

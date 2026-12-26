const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — platformonafhankelijke desktopschil
- **React 19** + **TypeScript** — gebruikersinterface
- **Tailwind CSS v4** — opmaak
- **Zustand** — statusbeheer
- **yt-dlp** + **ffmpeg** — download- en muxengine (tijdens runtime opgehaald: yt-dlp wordt actueel gehouden, ffmpeg/ffprobe worden eenmalig geïnstalleerd en blijven behouden bij updates)
- **Vite** + **electron-vite** — buildtools
- **Vitest** + **Playwright** — unit- en end-to-endtests

</details>

<details>
<summary><strong>Vereisten &amp; platformconfiguratie — Alle platforms, Windows, macOS &amp; Linux</strong></summary>

### Alle platforms

| Tool | Versie | Installatie |
| --- | --- | --- |
| Git | elke | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` of \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` of \`package.json\` \`packageManager\` |

Aanbevolen: installeer \`mise\` en voer daarna \`mise install\` uit in de checkout. Zonder mise activeer je Node.js uit \`.node-version\` en Bun uit \`package.json\` handmatig vóór \`bun run bootstrap\`.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Voor native herbouwen zijn mogelijk Visual Studio Build Tools (Desktopontwikkeling met C++) en Python nodig.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Voer na het klonen \`mise trust && mise install\` uit in de checkout. Als je shell al \`fnm\`, \`nvm\` of een Bun van Homebrew gebruikt, activeer mise dan in \`~/.zshrc\` zodat Creelbox Node.js 24.21.0 en Bun 1.4.2 krijgt:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Build- en Electron-runtime-afhankelijkheden
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Alleen voor E2E-tests (Electron heeft een scherm nodig)
sudo apt install -y xvfb
\`\`\`

</details>

### Klonen &amp; uitvoeren

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Bouwen &amp; verpakken

\`\`\`bash
bun run build        # typecontrole + compileren
bun run dist         # verpakken voor huidig besturingssysteem
bun run dist:win     # Windows-doelen verpakken op een ondersteunde host
\`\`\`

> \`bun run bootstrap\` installeert afhankelijkheden, herbouwt native Electron-modules, controleert Electron, bereidt ingebouwde ffmpeg/ffprobe voor op ontwikkeling en installeert Playwright Chromium. Releasebuilds halen yt-dlp, ffmpeg en ffprobe netjes tijdens runtime op in je appgegevensmap — niets wordt in het installatieprogramma meegeleverd.`;

export const nl = {
  icon_alt: "Creelbox-pictogram",
  hero_image_alt: "Creelbox: het URL-scherm met een link die klaarstaat om te downloaden, naast de ingebouwde browser.",
  hero_banner_line1: "Plak een link,",
  hero_banner_line2: "of surf gewoon rond.",
  title: "**De universele videodownloader** voor YouTube en 2.000+ andere sites — met een echte ingebouwde browser.<br />Gratis, open source en van jou om te houden op **Windows, macOS, Linux en Android**.",
  tagline: "Geen advertenties. Geen accounts. Geen upsell. Niets verlaat je computer behalve de download zelf.",
  read_in_label: "Lees in:",
  read_in_summary: "Lees deze README in {{LANG_COUNT}} talen",
  badge_release_alt: "Release",
  badge_build_alt: "Build",
  badge_website_alt: "Website",
  badge_platforms_alt: "Platforms",
  badge_license_alt: "Licentie",
  badge_i18n_alt: "Talen",
    cta_website: "Website",
cta_latest: "↓ Creelbox installeren",
  cta_screens: "Ontdek de schermen",
  cta_source: "Bouwen vanuit broncode",
  cta_issue: "Een probleem melden",
  last_updated: "Laatst bijgewerkt: {{LAST_UPDATED}}.",
  toc_heading: "Inhoud",
  nav_start: "3 manieren",
  nav_screens: "De 4 schermen",
  nav_can: "Mogelijkheden",
  nav_sites: "2.000+ sites",
  nav_install: "Installeren",
  nav_privacy: "Privacy",
  nav_faq: "Vragen",
  nav_tech: "Bouwen",
  start_h2: "Drie manieren om een download te starten",
  start_paste_h3: "Plak een link",
  start_paste: "Kopieer ergens een adres en Creelbox heeft het klaarstaan zodra je terugschakelt. Met één klik gaat het direct naar de wachtrij met je actieve profiel; nog een klik opent de stapsgewijze formaatkiezer.",
  start_browse_h3: "Surf erheen",
  start_browse: "**Verkennen** is een echte browser met meerdere tabbladen, rechtstreeks in de app gebouwd. Zoek een video zoals je gewend bent, klik op **Downloaden**, klik met rechts op een link of haal meerdere streams binnen via de paginadetector.",
  start_hotkey_h3: "Gebruik de sneltoets",
  start_hotkey: "Druk vanuit elke app op de algemene sneltoets (`Ctrl+Shift+D` / `Cmd+Shift+D`) om de link op je klembord in de wachtrij te zetten zonder van venster te wisselen, zodat downloads starten terwijl jij verder leest.",
  screens_h2: "De vier schermen",
  screen_url_h3: "URL",
  screen_url_subtitle: "Enkele links & batches",
  screen_url: "Plak één link en Creelbox ziet wat er werkelijk staat — een losse video, afspeellijst, kanaal of livestream — en biedt passende keuzes. Plak meerdere links tegelijk en duplicaten worden automatisch opgeruimd.",
  screen_explore_h3: "Verkennen",
  screen_explore_subtitle: "Ingebouwde live browser",
  screen_explore: "Een echte browser met actieve tabbladen: verlaat een tabblad en kom terug terwijl hij nog steeds gescrold is en afspeelt. Meld je hier één keer aan om privé- of ledenspecial-video’s te downloaden zonder een cookiebestand te exporteren, plus een streamdetector voor de huidige pagina.",
  screen_downloads_h3: "Downloads",
  screen_downloads_subtitle: "Wachtrij & detailpaneel",
  screen_downloads: "Alles wat bezig en voltooid is, als sorteerbare en doorzoekbare tabel of ruime kaarten. Filter op status, type of site; voer acties uit op aangevinkte rijen; bekijk geschreven bestanden, paden en onbewerkte logboeken in het zijpaneel.",
  screen_profiles_h3: "Profielen",
  screen_profiles_subtitle: "Opgeslagen downloadrecepten",
  screen_profiles: "Een profiel is een opgeslagen antwoord op <em>\"hoe moet dit worden gedownload?\"</em> — resolutie, codec, ondertitels, SponsorBlock, map en bestandsnaam. Maak er maximaal 5 vast aan de URL-snelbalk of wijs ze per afspeellijstitem toe.",
  more_screenshots_summary: "Meer schermafbeeldingen — Meerdere URL’s, Profielbewerker, Aanmelding in Verkennen, 8K HDR, Knippen & Thema’s",
  shot_bulk_cap: "Batchrijen met meerdere URL’s",
  shot_editor_cap: "Profielbewerker & bestandsnaamtokens",
  shot_explore_cap: "Veiligheidsadvies voor aanmelden in Verkennen",
  shot_8k_cap: "8K HDR & codecselectie",
  shot_audio_cap: "Meertalige audiotracks",
  shot_part_cap: "Bereikschuifregelaar & hoofdstukclips",
  shot_per_item_cap: "Profielvervangingen per afspeellijstitem",
  shot_themes_cap: "Donkere & lichte thema’s",
  android_h2: "Creelbox voor Android",
  android_intro: "Eigen mobiele ervaring voor **Android 8.0+ (64-bit: `arm64-v8a`, `x86_64`)** — gebouwd met Capacitor, ingebouwde `yt-dlp` + QuickJS-ng, verliesvrije `MediaMuxer` HD-samenvoeging op het apparaat, verwerking vanuit het deelmenu (`Share → Creelbox`), ingebouwde advertentievrije browser Verkennen met directe detectie van paginalinks, SAF-mapkiezer en achtergronddownloads via een voorgrondservice. 32-bit Android-apparaten worden niet ondersteund.",
  android_shot_pull: "Downloaden en snelprofielen",
  android_shot_explore: "Verkennen en live detectie",
  android_shot_downloads: "Downloads en live voortgang",
  android_shot_profiles: "Eigen profielen",
  can_h2: "Wat het kan binnenhalen",
  can_quality_h3: "Beeld en geluid",
  can_quality_summary: "• Tot **8K (4320p) / 4K HDR10** op 60 fps of compact 480p–720p<br/>• **Beste beeld (AV1 · VP9)** of **Smart-tv (MP4 · H.264)**<br/>• Slaat door YouTube **met AI opgeschaalde** streams standaard over<br/>• Compatibele stereo, **Surround / Dolby**-audio & meertalige tracks<br/>• **Alleen audio** (ongewijzigd of MP3, M4A, Opus, WAV, FLAC) & alleen ondertitels",
  can_quality_1: "Tot **8K (4320p)**, via 4K UHD, 1440p, 1080p, 720p en lager",
  can_quality_2: "**60 fps en HDR10** behouden zoals ze zijn, nooit afgevlakt",
  can_quality_3: "**AV1, VP9 en H.264** — kies de codec of laat een profiel de voorkeur geven",
  can_quality_4: "**Surround- en Dolby**-audiotracks wanneer een site die aanbiedt",
  can_quality_5: "**Meerdere audiotalen** bij één video, per download gekozen",
  can_quality_6: "**Alleen audio**, ongewijzigd behouden of geconverteerd naar MP3, M4A, Opus, WAV of FLAC",
  can_pick_h3: "Kiezen wat je meeneemt",
  can_pick_summary: "• Enkele video’s, Mixen, afspeellijsten, kanalen & livestreams<br/>• Kies bereiken (bijv. `1–10`), hoofdstukken, frame-exacte knips of specifieke tracks<br/>• **Wijs verschillende profielen per afspeellijstitem toe**<br/>• **SponsorBlock** — markeer als hoofdstukken of knip 7 segmentcategorieën weg<br/>• Hoofdstukken, metagegevens, albumhoezen & `.m3u`-afspeellijsten insluiten",
  can_pick_1: "**Deel van een video** — sleep een bereik of kies hoofdstukken, met een exacte knip als je op het frame nauwkeurig wilt",
  can_pick_2: "**Afspeellijsten en kanalen** — alles, de eerste N, of de items die je aanvinkt",
  can_pick_3: "**Ondertitels** in elke taal die de site heeft, ingesloten of naast het bestand, met automatische ondertitels als er niets anders is",
  can_pick_4: "**SponsorBlock**-segmenten gemarkeerd als hoofdstukken of weggeknipt",
  can_pick_5: "**Miniaturen, hoofdstukken en metagegevens** in het bestand geschreven",
  can_where_h3: "Waar het terechtkomt",
  can_where_summary: "• Algemene bestemming of mapvervangingen per profiel<br/>• Automatische profiel- & afspeellijstsubmappen met `.m3u`-lijsten<br/>• **14 bestandsnaamtokens** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Gebruik `/` in sjablonen om automatisch in geneste mappen te sorteren<br/>• Rustig verzoektempo & snelheidslimieten om beperkingen te voorkomen",
  can_where_1: "Een map per profiel, of één voor alles",
  can_where_2: "Bestandsnamen uit een sjabloon — titel, uploader, datum, resolutie, index",
  can_where_3: "Afspeellijsten bewaard als mappen, met een `.m3u` ernaast",
  can_where_4: "Meerdere downloads tegelijk, desgewenst met een snelheidslimiet",
  sites_h2: "Sites",
  sites_line: "Creelbox downloadt van **YouTube** en **2.000+ andere video-, audio- en uitzendsites** — waaronder Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion en PeerTube. Aangedreven door tijdens runtime beheerde `yt-dlp`- en `FFmpeg`-engines die automatisch binnen de app worden bijgewerkt, zonder enige opdrachtregelinstallatie.",
  dl_h2: "Installeren",
  dl_requirements: "**Vereisten:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak of tar.gz) · Android 8.0+ (64-bit APK) — geen Python, FFmpeg of CLI-tools vereist.",
  dl_oneline_note: "Het Linux-installatiescript installeert de `x86_64`-build in `~/.local/bin` en waarschuwt als `~/.local/bin` nog niet in je PATH staat.",
  dl_platform_col: "Platform",
  dl_format_col: "Download",
  dl_notes_col: "Opmerkingen",
  dl_win_package_note: "Standaard NSIS-installatieprogramma (`Setup.exe`), draagbaar (`.exe`, deelt `%APPDATA%\\creelbox`) of Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "Sleep naar `Applications` (Apple Silicon & Intel), of installeer via Homebrew cask.",
  dl_linux_package_note: "`x86_64` AppImage (`chmod +x`), Flatpak-pakket of draagbaar `.tar.gz`-archief.",
  dl_android_package_note: "Android 8.0+ 64-bit APK's (`arm64-v8a`, `x86_64` of 64-bit `universal`) met in-app updater; 32-bit Android wordt niet ondersteund.",
  dl_cli_summary: "Homebrew- & eenregelige shell-installatieopdrachten",
  dl_grab: "Nieuwste release ophalen",
  dl_win_first_h3: "Windows: eerste keer starten",
  dl_win_smartscreen_intro: "Creelbox heeft nog geen codeondertekening, dus Windows SmartScreen zal de eerste keer waarschuwen. Kies **Meer informatie** en daarna **Toch uitvoeren**. Met de controlesommen die bij elke release worden gepubliceerd kun je het bestand controleren voordat je het uitvoert.",
  dl_macos_first_h3: "macOS: eerste keer starten",
  dl_macos_first: "De Homebrew-cask regelt dit voor je. Als je de `.dmg` rechtstreeks hebt gedownload, blokkeert macOS de eerste keer opstarten; open **Systeeminstellingen → Privacy en beveiliging** en kies **Open toch**, of verwijder de quarantainevlag:",
  dl_linux_first_h3: "Linux: eerste keer starten",
  dl_linux_first: "De AppImage heeft uitvoeringsrechten nodig (`chmod +x`). Flatpak- en tar.gz-builds werken direct. Op Wayland gebruikt Creelbox het portaal voor bestandsdialogen en globale sneltoetsen (bevestig of wijs de sneltoets zo nodig toe in de sneltoetsinstellingen van je bureaublad); het ontsleutelen van browsercookies gebruikt de Secret Service van het bureaublad (`org.freedesktop.secrets`). Als het venster leeg opent door een probleem met het GPU-stuurprogramma, maak dan `argv.json` aan in je gebruikersgegevensmap met `{\"disable-hardware-acceleration\": true}` en start opnieuw op.",
  shot_smartscreen_more_alt: "Windows SmartScreen, met Meer informatie gemarkeerd",
  shot_smartscreen_run_alt: "Windows SmartScreen, met Toch uitvoeren gemarkeerd",
  privacy_h2: "Privacy",
  privacy_tip_title: "Ontworpen om lokaal te blijven.",
  privacy_tip_body: "Creelbox heeft geen gebruikersaccounts, geen advertenties en geen tracking. Je downloads, profielen en browsersessies in Verkennen blijven strikt op je eigen machine.",
  privacy_1: "**Er gaat niets weg zonder te vragen.** Het enige verkeer dat Creelbox standaard maakt is naar de sites die je opgeeft, naar GitHub voor eigen updates en runtime-tools `yt-dlp` / `FFmpeg`, en een verzoek aan YouTube bij het opstarten om sessietokens op te warmen.",
  privacy_2: "**Optionele anonieme heartbeat (standaard uit):** Indien ingeschakeld onder *Instellingen → Gedrag*, stuurt dit een dagelijks signaal met alleen de appversie, het installatiekanaal, het besturingssysteem, de taal, het land en de status van de engine-installatie — **nooit ID’s, URL’s, videotitels of bestandsnamen**.",
  privacy_3: "**Aanmeldingen blijven gescheiden.** Sessies in Verkennen staan in een geïsoleerd browserprofiel op schijf; wanneer je downloadt van een site waarop je bent aangemeld, worden cookies op deze computer gelezen en gekopieerd, alleen verzonden naar de site die wordt gedownload en nooit naar Creelbox.",
  privacy_4: "**Je bibliotheek bestaat uit gewone bestanden.** Instellingen, wachtrijstatus, aanmeldingen in Verkennen en gedownloade tools staan in je gebruikersgegevensmap (`%APPDATA%\\creelbox` op Windows inclusief draagbaar/Scoop, `~/Library/Application Support/creelbox` op macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` op Linux en `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` op Flatpak); bij verwijderen blijft deze map staan, tenzij je ervoor kiest deze te verwijderen. *Diagnosebestand opslaan* verwijdert je OS-gebruikersnaam/pad voordat logboeken worden gebundeld.",
  privacy_warn_title: "Accountwaarschuwing bij gebruik van Cookies / Aanmelding in Verkennen:",
  privacy_warn_body: "Sites zoals YouTube kunnen accounts waarvan de cookies door downloadtools worden gebruikt markeren — en soms beperken. Als je je in Verkennen aanmeldt voor privévideo’s of video’s met leeftijdsbeperking, gebruik dan indien mogelijk een tweede account.",
  faq_h2: "Vragen",
  faq_q1: "Moet ik yt-dlp of FFmpeg zelf installeren?",
  faq_a1: "Nee. Creelbox haalt beide op bij de eerste start en houdt yt-dlp zelfstandig actueel. FFmpeg wordt eenmalig geïnstalleerd en blijft behouden bij updates.",
  faq_q2: "Waarom een browser in een downloader?",
  faq_a2: "Omdat sommige video’s alleen bestaan voor een account dat ze mag zien, en omdat een video vinden makkelijker is dan het adres kopiëren. Door je aan te melden in Verkennen kan Creelbox je eigen privévideo’s, Later bekijken en Video’s die je leuk vindt ophalen zonder dat je een cookiebestand hoeft te exporteren.",
  faq_q3: "Is een tweede account een goed idee?",
  faq_a3: "Voor YouTube wel. Intensief downloaden vanaf één account kan de aandacht trekken. Creelbox raadt daarom bij het eerste gebruik een tweede account aan, en de keuze is aan jou.",
  faq_q4: "Gaat het stuk als een site verandert?",
  faq_a4: "Soms, heel even. yt-dlp past zich aan en Creelbox houdt het automatisch up-to-date, dus de meeste storingen lossen zichzelf op zonder app-update.",
  faq_q5: "Waarom speelt \"Beste beeld\" (AV1 / VP9) soms niet af in QuickTime of op oudere tv’s?",
  faq_a5: "AV1 en VP9 leveren de scherpste kwaliteit bij de kleinste bestandsgrootte en spelen probleemloos af in VLC, mpv en moderne browsers. Voor gegarandeerde compatibiliteit op oudere tv’s, QuickTime of videobewerkers kies je een **Smart-tv (MP4 · H.264)**-profiel.",
  faq_q6: "Kan ik alleen de audio nemen of snelheidsbeperkingen voorkomen bij grote afspeellijsten?",
  faq_a6: "Ja — haal audio ongewijzigd eruit of converteer naar MP3, M4A, Opus, WAV of FLAC met ingesloten albumhoes en tags. Houd bij grote afspeellijsten **Rustig downloaden** op *Gebalanceerd* of *Voorzichtig* onder *Instellingen → Netwerk* en houd *Downloads tegelijk* laag (1–2).",
  faq_q7: "Hoeveel talen spreekt de app?",
  faq_a7: "De interface is vertaald in {{LANG_COUNT}} talen en volgt standaard je systeemtaal.",
  faq_q8: "Is dit legaal?",
  faq_a8: "Iets downloaden waarop je recht hebt wel. Iets downloaden waarop je geen recht hebt niet, en geen enkele tool verandert dat. Zie de voorwaarden hieronder.",
  trouble_h2: "Als er iets misgaat",
  trouble_intro: "1. **Bekijk het rijlogboek:** Selecteer op het scherm *Downloads* het mislukte item en open het tabblad **Logboeken** in het rechterpaneel om de exacte melding van de downloadengine te zien.\n2. **Sla een diagnosebestand op:** Ga naar *Instellingen → Gedrag → Diagnosebestand opslaan* om versies en recente logboeken te bundelen, waarbij het pad van je gebruikersmap wordt verwijderd.\n3. **Open een issue:** Voeg die bundel toe op [GitHub Issues](https://github.com/MFayizE/creelbox/issues) zodat we het probleem snel kunnen reproduceren en oplossen.",
  trouble_terminal_summary: "Starten vanuit de terminal voor uitgebreide opstartlogboeken (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Voeg het gegenereerde bestand of de terminaluitvoer toe aan je probleemmelding.",
  tech_h2: "Onder de motorkap",
  tech_content: TECH_CONTENT,
  contrib_h2: "Bijdragen",
  contrib_line: "Bugrapporten, vertalingen ({{LANG_COUNT}} talen), UI-verfijning en pull requests zijn welkom. Lees [`CONTRIBUTING.md`](CONTRIBUTING.md) voor conventional commits, changelog-fragmenten, Engelstalige PR-regels en vereiste controles, en [`AGENTS.md`](AGENTS.md) voor de architectuur van de codebase.",
  tos_h2: "Gebruiksvoorwaarden &amp; licentie",
  tos_note: "Creelbox is een algemene desktoptool voor persoonlijk gebruik. Wat je ermee downloadt en of je daar het recht toe hebt, is jouw verantwoordelijkheid — inclusief de voorwaarden van de site en het auteursrecht waar je woont. Gebruik de tool niet om werk te kopiëren of te verspreiden waartoe je geen recht hebt; de auteurs aanvaarden geen aansprakelijkheid voor misbruik.",
  license_h2: "Licentie",
  license_note: "Uitgebracht onder de [**GNU General Public License v3.0 of hoger (GPLv3)**](LICENSE) — gratis, open source en van jou om te houden. Creelbox begon als een fork van [Arroxy](https://github.com/Arroxy/Arroxy) van [Antonio Orionus](https://github.com/antonio-orionus), waarvan de auteursrechtvermeldingen in `LICENSE` en `THIRD_PARTY_NOTICES.txt` blijven staan zoals die licentie vereist; Creelbox is niet dat project, draagt niets van de merknaam ervan en wordt niet door de auteur ervan onderschreven of ondersteund. Bugs hier horen thuis in [deze repository](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Terug naar boven",
  footer_credit: "GPLv3 · Gebouwd door <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

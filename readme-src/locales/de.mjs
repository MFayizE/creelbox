const TECH_CONTENT = `<details>
<summary><strong>Stack</strong></summary>

- **Electron** — plattformübergreifende Desktop-Shell
- **React 19** + **TypeScript** — Oberfläche
- **Tailwind CSS v4** — Styling
- **Zustand** — State-Management
- **yt-dlp** + **ffmpeg** — Download- und Mux-Engine (zur Laufzeit geladen: yt-dlp wird aktuell gehalten, ffmpeg/ffprobe werden einmal installiert und bleiben über Updates hinweg erhalten)
- **Vite** + **electron-vite** — Build-Tooling
- **Vitest** + **Playwright** — Unit- und End-to-End-Tests

</details>

<details>
<summary><strong>Voraussetzungen &amp; Plattform-Einrichtung — Alle Plattformen, Windows, macOS &amp; Linux</strong></summary>

### Alle Plattformen

| Tool | Version | Installation |
| --- | --- | --- |
| Git | beliebig | [git-scm.com](https://git-scm.com) |
| Node.js | 24.21.0 | \`mise install\` oder \`.node-version\` |
| Bun | 1.4.2 | \`mise install\` oder \`package.json\` \`packageManager\` |

Empfohlen: \`mise\` installieren und dann im Checkout \`mise install\` ausführen. Ohne mise Node.js aus \`.node-version\` und Bun aus \`package.json\` manuell aktivieren, bevor \`bun run bootstrap\` läuft.

### Windows

\`\`\`powershell
powershell -c "irm bun.sh/install.ps1 | iex"
\`\`\`

Visual Studio Build Tools (Desktopentwicklung mit C++) und Python können für native Rebuilds erforderlich sein.

### macOS

\`\`\`bash
brew install mise
xcode-select --install
\`\`\`

Führe nach dem Klonen \`mise trust && mise install\` im Checkout aus. Wenn deine Shell bereits \`fnm\`, \`nvm\` oder ein Homebrew-Bun nutzt, aktiviere mise in \`~/.zshrc\`, damit Creelbox Node.js 24.21.0 und Bun 1.4.2 erhält:

\`\`\`bash
printf '\\n# mise\\nif command -v mise >/dev/null 2>&1; then\\n  eval "$(mise activate zsh)"\\nfi\\n' >> ~/.zshrc
exec zsh
\`\`\`

### Linux (Ubuntu / Debian)

\`\`\`bash
curl -fsSL https://bun.sh/install | bash

# Build- + Electron-Runtime-Abhängigkeiten
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Nur für E2E-Tests (Electron benötigt ein Display)
sudo apt install -y xvfb
\`\`\`

</details>

### Klonen &amp; starten

\`\`\`bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
\`\`\`

### Bauen &amp; paketieren

\`\`\`bash
bun run build        # Typprüfung + Kompilierung
bun run dist         # für aktuelles OS paketieren
bun run dist:win     # Windows-Ziele auf unterstütztem Host paketieren
\`\`\`

> \`bun run bootstrap\` installiert Abhängigkeiten, baut native Electron-Module neu, prüft Electron, bereitet eingebettetes ffmpeg/ffprobe für die Entwicklung vor und installiert Playwright Chromium. Release-Builds laden yt-dlp, ffmpeg und ffprobe sauber zur Laufzeit in deinen App-Datenordner — nichts davon wird im Installer mitgeliefert.`;

export const de = {
  icon_alt: "Creelbox-Symbol",
  hero_image_alt: "Creelbox: Der URL-Bildschirm mit einem Link zum Herunterladen, neben dem integrierten Browser.",
  hero_banner_line1: "Link einfügen",
  hero_banner_line2: "oder stöbern.",
  title: "**Der universelle Video-Downloader** für YouTube und über 2.000 weitere Seiten — mit einem echten integrierten Browser.<br />Kostenlos, Open Source und für dich gemacht unter **Windows, macOS, Linux und Android**.",
  tagline: "Keine Werbung. Keine Konten. Kein Upselling. Nichts verlässt deinen Rechner außer dem Download selbst.",
  read_in_label: "Sprache:",
  read_in_summary: "Diese README in {{LANG_COUNT}} Sprachen lesen",
  badge_release_alt: "Release",
  badge_build_alt: "Build",
  badge_website_alt: "Webseite",
  badge_platforms_alt: "Plattformen",
  badge_license_alt: "License",
  badge_i18n_alt: "Languages",
    cta_website: "Webseite",
cta_latest: "↓ Creelbox installieren",
  cta_screens: "Ansichten entdecken",
  cta_source: "Aus dem Quellcode bauen",
  cta_issue: "Problem melden",
  last_updated: "Zuletzt aktualisiert: {{LAST_UPDATED}}.",
  toc_heading: "Inhalt",
  nav_start: "3 Wege zum Laden",
  nav_screens: "Die 4 Ansichten",
  nav_can: "Was es lädt",
  nav_sites: "2.000+ Seiten",
  nav_install: "Installieren",
  nav_privacy: "Datenschutz",
  nav_faq: "FAQ",
  nav_tech: "Build",
  start_h2: "Drei Wege, einen Download zu starten",
  start_paste_h3: "Link einfügen",
  start_paste: "Kopiere irgendwo eine Adresse, und Creelbox hält sie bereit, sobald du zurückwechselst. Ein Klick schickt sie direkt mit deinem aktiven Profil in die Warteschlange; ein weiterer öffnet die schrittweise Formatauswahl.",
  start_browse_h3: "Direkt hinsurfen",
  start_browse: "**Entdecken** ist ein echter Multi-Tab-Browser direkt in der App. Finde ein Video wie gewohnt, klicke auf **Download**, mache einen Rechtsklick auf einen Link oder schnapp dir über die Seitenerkennung gleich mehrere Streams.",
  start_hotkey_h3: "Tastenkürzel nutzen",
  start_hotkey: "Drücke das globale Kürzel (`Ctrl+Shift+D` / `Cmd+Shift+D`) aus jeder App, um den Link in deiner Zwischenablage ohne Fensterwechsel einzureihen — so starten Downloads, während du weiterliest.",
  screens_h2: "Die vier Ansichten",
  screen_url_h3: "URL",
  screen_url_subtitle: "Einzellinks & Stapel",
  screen_url: "Füge einen Link ein, und Creelbox erkennt, was dahintersteckt — ein einzelnes Video, eine Playlist, ein Kanal oder ein Livestream — und bietet passende Optionen an. Fügst du mehrere Links auf einmal ein, werden Duplikate automatisch entfernt.",
  screen_explore_h3: "Entdecken",
  screen_explore_subtitle: "Integrierter Live-Browser",
  screen_explore: "Ein echter Browser mit Live-Tabs: Verlasse einen Tab und finde ihn beim Zurückkehren genau dort gescrollt und laufend vor. Melde dich hier einmal an, um private Videos oder Mitglieder-Videos ohne Cookie-Export zu laden — inklusive Stream-Erkennung für die aktuelle Seite.",
  screen_downloads_h3: "Downloads",
  screen_downloads_subtitle: "Warteschlange & Details",
  screen_downloads: "Alles Laufende und Abgeschlossene als sortier- und durchsuchbare Tabelle oder übersichtliche Karten. Filtere nach Status, Typ oder Seite; führe Sammelaktionen auf markierten Zeilen aus; prüfe erzeugte Dateien, Pfade und Rohprotokolle im Seitenbereich.",
  screen_profiles_h3: "Profile",
  screen_profiles_subtitle: "Gespeicherte Download-Rezepte",
  screen_profiles: "Ein Profil ist eine gespeicherte Antwort auf <em>„Wie soll das heruntergeladen werden?“</em> — Auflösung, Codec, Untertitel, SponsorBlock, Ordner und Dateiname. Hefte bis zu 5 an die URL-Schnellleiste oder weise sie einzelnen Playlist-Einträgen zu.",
  more_screenshots_summary: "Weitere Screenshots — Bulk-URLs, Profileditor, Entdecken-Anmeldung, 8K HDR, Zuschnitt & Farbschemata",
  shot_bulk_cap: "Bulk-URLs-Stapelzeilen",
  shot_editor_cap: "Profileditor & Dateinamen-Platzhalter",
  shot_explore_cap: "Sicherheitshinweis für die Entdecken-Anmeldung",
  shot_8k_cap: "8K HDR & Codec-Auswahl",
  shot_audio_cap: "Mehrsprachige Audiospuren",
  shot_part_cap: "Bereichsregler & Kapitelclips",
  shot_per_item_cap: "Profil-Überschreibungen pro Playlist-Eintrag",
  shot_themes_cap: "Dunkles & helles Farbschema",
  android_h2: "Creelbox für Android",
  android_intro: "Natives Mobil-Erlebnis für **Android 8.0+ (64-Bit: `arm64-v8a`, `x86_64`)** — erstellt mit Capacitor, integriertem `yt-dlp` + QuickJS-ng, verlustfreiem HD-Zusammenführen auf dem Gerät per `MediaMuxer`, Teilen-Menü-Annahme (`Share → Creelbox`), integriertem werbefreiem Entdecken-Browser mit Live-Erkennung von Seitenlinks, SAF-Speicherordnerauswahl und Hintergrund-Downloads per Foreground-Service. 32-Bit-Android-Geräte werden nicht unterstützt.",
  android_shot_pull: "Herunterladen & Schnellprofile",
  android_shot_explore: "Entdecken & Live-Erkennung",
  android_shot_downloads: "Downloads & Live-Fortschritt",
  android_shot_profiles: "Eigene Profile",
  can_h2: "Was es laden kann",
  can_quality_h3: "Bild und Ton",
  can_quality_summary: "• Bis zu **8K (4320p) / 4K HDR10** mit 60 fps oder kompakte 480p–720p<br/>• **Bestes Bild (AV1 · VP9)** oder **Smart-TV (MP4 · H.264)**<br/>• Überspringt **KI-hochskalierte** YouTube-Streams standardmäßig<br/>• Kompatibles Stereo, **Surround / Dolby**-Audio & mehrsprachige Spuren<br/>• **Nur Audio** (unverändert oder als MP3, M4A, Opus, WAV, FLAC) & nur Untertitel",
  can_quality_1: "Bis zu **8K (4320p)**, über 4K UHD, 1440p, 1080p, 720p und darunter",
  can_quality_2: "**60 fps und HDR10** bleiben unverändert erhalten, nichts wird heruntergerechnet",
  can_quality_3: "**AV1, VP9 und H.264** — wähle den Codec selbst oder lass ein Profil einen bevorzugen",
  can_quality_4: "**Surround- und Dolby-Audiospuren**, sofern eine Seite sie anbietet",
  can_quality_5: "**Mehrere Audiosprachen** bei einem Video, pro Download wählbar",
  can_quality_6: "**Nur Audio**, unverändert belassen oder in MP3, M4A, Opus, WAV oder FLAC umgewandelt",
  can_pick_h3: "Auswählen, was geladen wird",
  can_pick_summary: "• Einzelvideos, Mixe, Playlists, Kanäle & Livestreams<br/>• Bereiche wählen (z. B. `1–10`), Kapitel, bildgenaue Schnitte oder einzelne Spuren<br/>• **Verschiedene Profile pro Playlist-Eintrag zuweisen**<br/>• **SponsorBlock** — 7 Segmentkategorien als Kapitel markieren oder herausschneiden<br/>• Kapitel, Metadaten, Cover-Art & `.m3u`-Playlists einbetten",
  can_pick_1: "**Teil eines Videos** — ziehe einen Bereich oder wähle Kapitel, mit exaktem Schnitt, wenn es auf den Frame ankommt",
  can_pick_2: "**Playlists und Kanäle** — komplett, die ersten N oder gezielt angehakt",
  can_pick_3: "**Untertitel** in jeder verfügbaren Sprache, eingebettet oder neben der Datei, mit automatischen Untertiteln als Reserve",
  can_pick_4: "**SponsorBlock**-Segmente als Kapitel markiert oder herausgeschnitten",
  can_pick_5: "**Thumbnails, Kapitel und Metadaten** direkt in die Datei geschrieben",
  can_where_h3: "Wo es landet",
  can_where_summary: "• Globaler Speicherort oder Profil-Überschreibungen für Ordner<br/>• Automatische Profil- & Playlist-Unterordner mit `.m3u`-Listen<br/>• **14 Dateinamen-Platzhalter** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Nutze `/` in Vorlagen für automatische Unterordner<br/>• Sanfte Anfragetaktung & Geschwindigkeitslimits gegen Drosselung",
  can_where_1: "Ein Ordner pro Profil oder ein gemeinsamer für alles",
  can_where_2: "Dateinamen aus einer Vorlage — Titel, Uploader, Datum, Auflösung, Index",
  can_where_3: "Playlists als eigene Ordner, mit einer `.m3u`-Datei direkt daneben",
  can_where_4: "Mehrere Downloads gleichzeitig, auf Wunsch mit Geschwindigkeitslimit",
  sites_h2: "Seiten",
  sites_line: "Creelbox lädt von **YouTube** und **über 2.000 weiteren Video-, Audio- und Broadcast-Seiten** — darunter Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion und PeerTube. Angetrieben von zur Laufzeit verwalteten `yt-dlp`- und `FFmpeg`-Engines, die sich innerhalb der App automatisch und ganz ohne Kommandozeile aktualisieren.",
  dl_h2: "Installieren",
  dl_requirements: "**Voraussetzungen:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak oder tar.gz) · Android 8.0+ (64-Bit-APK) — kein Python, FFmpeg oder CLI-Tools erforderlich.",
  dl_oneline_note: "Das Linux-Installationsskript installiert den `x86_64`-Build nach `~/.local/bin` und warnt, falls `~/.local/bin` noch nicht in deinem PATH liegt.",
  dl_platform_col: "Plattform",
  dl_format_col: "Download",
  dl_notes_col: "Hinweise",
  dl_win_package_note: "Standard-NSIS-Installer (`Setup.exe`), Portable (`.exe`, teilt `%APPDATA%\\creelbox`) oder Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`).",
  dl_mac_package_note: "In `Programme` ziehen (Apple Silicon & Intel) oder per Homebrew-Cask installieren.",
  dl_linux_package_note: "`x86_64`-AppImage (`chmod +x`), Flatpak-Paket oder portables `.tar.gz`-Archiv.",
  dl_android_package_note: "64-Bit-APKs für Android 8.0+ (`arm64-v8a`, `x86_64` oder 64-Bit-`universal`) mit In-App-Updater; 32-Bit-Android wird nicht unterstützt.",
  dl_cli_summary: "Homebrew- & Einzeiler-Installationsbefehle für das Terminal",
  dl_grab: "Neuesten Release holen",
  dl_win_first_h3: "Windows: erster Start",
  dl_win_smartscreen_intro: "Creelbox ist noch nicht code-signiert, daher warnt Windows SmartScreen beim ersten Start. Wähle **Weitere Informationen** und dann **Trotzdem ausführen**. Mit den zu jedem Release veröffentlichten Prüfsummen kannst du die Datei vor dem Start überprüfen.",
  dl_macos_first_h3: "macOS: erster Start",
  dl_macos_first: "Der Homebrew-Cask übernimmt das für dich. Wenn du die `.dmg` direkt heruntergeladen hast, blockiert macOS den ersten Start; öffne **Systemeinstellungen → Datenschutz & Sicherheit** und wähle **Trotzdem öffnen**, oder entferne das Quarantäne-Flag:",
  dl_linux_first_h3: "Linux: erster Start",
  dl_linux_first: "Das AppImage benötigt das Ausführbar-Bit (`chmod +x`). Flatpak- und tar.gz-Builds laufen direkt. Unter Wayland nutzt Creelbox das Portal für Dateidialoge und globale Tastenkürzel (bestätige oder belege das Kürzel bei Bedarf in den Tastenkürzel-Einstellungen deines Desktops); die Entschlüsselung von Browser-Cookies verwendet den Secret Service des Desktops (`org.freedesktop.secrets`). Wenn das Fenster aufgrund eines GPU-Treiberproblems leer bleibt, erstelle `argv.json` in deinem Benutzerdatenordner mit `{\"disable-hardware-acceleration\": true}` und starte neu.",
  shot_smartscreen_more_alt: "Windows SmartScreen mit hervorgehobenem „Weitere Informationen“",
  shot_smartscreen_run_alt: "Windows SmartScreen mit hervorgehobenem „Trotzdem ausführen“",
  privacy_h2: "Datenschutz",
  privacy_tip_title: "Standardmäßig lokal.",
  privacy_tip_body: "Creelbox hat keine Benutzerkonten, keine Werbung und kein Tracking. Deine Downloads, Profile und Entdecken-Browsersitzungen bleiben strikt auf deinem eigenen Rechner.",
  privacy_1: "**Nichts verlässt dein Gerät ungefragt.** Der einzige Datenverkehr, den Creelbox standardmäßig verursacht, geht an die Websites, die du angibst, an GitHub für eigene Updates sowie die Laufzeitwerkzeuge `yt-dlp` / `FFmpeg` und eine Anfrage an YouTube beim Start, um Sitzungstoken vorzubereiten.",
  privacy_2: "**Optionales anonymes Lebenszeichen (standardmäßig aus):** Wenn unter *Einstellungen → Verhalten* aktiviert, wird täglich ein Ping mit ausschließlich App-Version, Installationskanal, Betriebssystem, Sprache, Land und Status der Engine-Einrichtung gesendet — **niemals IDs, URLs, Videotitel oder Dateinamen**.",
  privacy_3: "**Anmeldungen bleiben getrennt.** Sitzungen in Entdecken liegen in einem isolierten Browserprofil auf der Festplatte; wenn du von einer Website herunterlädst, auf der du angemeldet bist, werden Cookies auf diesem Computer gelesen und kopiert, nur an die heruntergeladene Website gesendet und niemals an Creelbox übermittelt.",
  privacy_4: "**Deine Bibliothek besteht aus einfachen Dateien.** Einstellungen, Warteschlangenstatus, Entdecken-Anmeldungen und heruntergeladene Werkzeuge liegen in deinem Benutzerdatenordner (`%APPDATA%\\creelbox` unter Windows inklusive Portable/Scoop, `~/Library/Application Support/creelbox` unter macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` unter Linux und `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` bei Flatpak); eine Deinstallation lässt diesen Ordner unangetastet, sofern du ihn nicht ausdrücklich löschst. *Diagnose speichern* entfernt deinen OS-Benutzernamen/Pfad, bevor Protokolle gebündelt werden.",
  privacy_warn_title: "Kontohinweis bei Cookies / Entdecken-Anmeldung:",
  privacy_warn_body: "Websites wie YouTube können Konten markieren — und manchmal einschränken —, deren Cookies von Download-Tools verwendet werden. Wenn du dich in Entdecken für private oder altersbeschränkte Videos anmeldest, nutze möglichst ein Zweitkonto.",
  faq_h2: "Fragen",
  faq_q1: "Muss ich yt-dlp oder FFmpeg selbst installieren?",
  faq_a1: "Nein. Creelbox lädt beides beim ersten Start herunter und hält yt-dlp selbstständig aktuell. FFmpeg wird einmal installiert und bleibt über Updates hinweg erhalten.",
  faq_q2: "Warum ein Browser in einem Downloader?",
  faq_a2: "Weil manche Videos nur für ein Konto sichtbar sind, das Zugriff darauf hat, und weil es leichter ist, ein Video zu finden, als seine Adresse zu kopieren. Durch die Anmeldung in Entdecken kann Creelbox deine eigenen privaten Videos sowie deine Listen „Später ansehen“ und „Gefällt mir“-Videos laden, ohne dass du eine Cookie-Datei exportieren musst.",
  faq_q3: "Ist ein Zweitkonto sinnvoll?",
  faq_a3: "Bei YouTube ja. Intensives Herunterladen über ein Konto kann Aufmerksamkeit darauf lenken. Creelbox schlägt aus diesem Grund beim ersten Start ein Zweitkonto vor — die Entscheidung liegt bei dir.",
  faq_q4: "Geht etwas kaputt, wenn eine Website sich ändert?",
  faq_a4: "Manchmal kurzzeitig. yt-dlp passt sich an, und Creelbox hält es automatisch aktuell, sodass sich die meisten Ausfälle ohne App-Update von selbst beheben.",
  faq_q5: "Warum spielt „Bestes Bild“ (AV1 / VP9) manchmal nicht in QuickTime oder auf älteren Fernsehern?",
  faq_a5: "AV1 und VP9 liefern die schärfste Qualität bei kleinster Dateigröße und laufen problemlos in VLC, mpv und modernen Browsern. Für garantierte Kompatibilität auf älteren Fernsehern, in QuickTime oder in Videoeditoren wähle ein beliebiges **Smart-TV (MP4 · H.264)**-Profil.",
  faq_q6: "Kann ich nur Audio laden oder Drosselungen bei großen Playlists vermeiden?",
  faq_a6: "Ja — extrahiere Audio unverändert oder konvertiere es in MP3, M4A, Opus, WAV oder FLAC samt eingebettetem Cover und Tags. Lass bei großen Playlists **Sanftes Herunterladen** unter *Einstellungen → Netzwerk* auf *Ausgewogen* oder *Vorsichtig* und halte *Gleichzeitige Downloads* niedrig (1–2).",
  faq_q7: "Wie viele Sprachen spricht die App?",
  faq_a7: "Die Oberfläche ist in {{LANG_COUNT}} Sprachen übersetzt und folgt standardmäßig deinem System.",
  faq_q8: "Ist das legal?",
  faq_a8: "Herunterzuladen, wozu du das Recht hast, ist legal. Herunterzuladen, wozu du kein Recht hast, ist es nicht — daran ändert kein Tool etwas. Siehe die Nutzungsbedingungen unten.",
  trouble_h2: "Wenn etwas schiefgeht",
  trouble_intro: "1. **Zeilenprotokoll prüfen:** Wähle in der Ansicht *Downloads* den fehlgeschlagenen Eintrag aus und öffne rechts den Tab **Protokolle**, um die genaue Meldung der Engine zu sehen.\n2. **Diagnosedatei speichern:** Gehe zu *Einstellungen → Verhalten → Diagnosedatei speichern*, um Versionen und aktuelle Protokolle ohne deinen Benutzerordner-Pfad zu bündeln.\n3. **Issue eröffnen:** Hänge diese Datei auf [GitHub Issues](https://github.com/MFayizE/creelbox/issues) an, damit wir das Problem schnell nachstellen und beheben können.",
  trouble_terminal_summary: "Aus dem Terminal starten für ausführliche Startprotokolle (<code>--enable-logging --v=1</code>)",
  trouble_logs_note: "Hänge die erzeugte Datei oder die Terminalausgabe an deinen Problembericht an.",
  tech_h2: "Unter der Haube",
  tech_content: TECH_CONTENT,
  contrib_h2: "Mitwirken",
  contrib_line: "Fehlerberichte, Übersetzungen ({{LANG_COUNT}} Sprachen), Feinschliff an der Oberfläche und Pull Requests sind willkommen. Lies [`CONTRIBUTING.md`](CONTRIBUTING.md) für Conventional Commits, Changelog-Fragmente, Regeln für englischsprachige PRs und erforderliche Checks sowie [`AGENTS.md`](AGENTS.md) für die Codebase-Architektur.",
  tos_h2: "Nutzungsbedingungen &amp; Lizenz",
  tos_note: "Creelbox ist ein universelles Desktop-Werkzeug für den persönlichen Gebrauch. Was du damit herunterlädst und ob du die Rechte dazu hast, liegt in deiner Verantwortung — einschließlich der Nutzungsbedingungen der jeweiligen Seite und des Urheberrechts deines Landes. Verwende es nicht, um Werke ohne Erlaubnis zu kopieren oder weiterzuverbreiten; die Autoren übernehmen keine Haftung für Missbrauch.",
  license_h2: "Lizenz",
  license_note: "Veröffentlicht unter der [**GNU General Public License v3.0 oder neuer (GPLv3)**](LICENSE) — kostenlos, Open Source und für dich gemacht. Creelbox begann als Fork von [Arroxy](https://github.com/Arroxy/Arroxy) von [Antonio Orionus](https://github.com/antonio-orionus), dessen Urheberrechtshinweise gemäß dieser Lizenz in `LICENSE` und `THIRD_PARTY_NOTICES.txt` erhalten bleiben; Creelbox ist nicht jenes Projekt, trägt keines seiner Markenzeichen und wird von dessen Autor weder unterstützt noch gewartet. Fehlerberichte zu dieser App gehören in [dieses Repository](https://github.com/MFayizE/creelbox/issues).",
  back_to_top: "↑ Nach oben",
  footer_credit: "GPLv3 · Erstellt von <a href=\"https://github.com/MFayizE\">@MFayizE</a>",
};

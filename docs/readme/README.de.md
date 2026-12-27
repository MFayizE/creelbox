<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/wordmark-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/wordmark-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/wordmark-primary.svg" height="58">
</picture>

**Der universelle Video-Downloader** für YouTube und über 2.000 weitere Seiten — mit einem echten integrierten Browser.<br />Kostenlos, Open Source und für dich gemacht unter **Windows, macOS, Linux und Android**.

**Keine Werbung. Keine Konten. Kein Upselling. Nichts verlässt deinen Rechner außer dem Download selbst.**

[![Release](https://img.shields.io/github/v/release/MFayizE/creelbox?label=Release&color=A7FF00&labelColor=071B18)](https://github.com/MFayizE/creelbox/releases/latest) [![Build](https://img.shields.io/github/actions/workflow/status/MFayizE/creelbox/release.yml?label=Build&labelColor=071B18)](https://github.com/MFayizE/creelbox/actions/workflows/release.yml) [![Webseite](https://img.shields.io/badge/Website-creelbox-A7FF00?labelColor=071B18)](https://mfayize.github.io/creelbox/) ![Plattformen](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-A7FF00?labelColor=071B18) [![License](https://img.shields.io/badge/licence-GPLv3-A7FF00?labelColor=071B18)](../../LICENSE) ![Languages](https://img.shields.io/badge/languages-50-A7FF00?labelColor=071B18)

[**Webseite ↗**](https://mfayize.github.io/creelbox/) &nbsp;·&nbsp; [**↓ Creelbox installieren**](#install) &nbsp;·&nbsp; [Ansichten entdecken](#the-four-screens) &nbsp;·&nbsp; [Aus dem Quellcode bauen](#under-the-hood) &nbsp;·&nbsp; [Problem melden](https://github.com/MFayizE/creelbox/issues)

<img src="../../build/banners/de-65c3dad062.jpg" alt="Creelbox: Der URL-Bildschirm mit einem Link zum Herunterladen, neben dem integrierten Browser." width="1200" />

[3 Wege zum Laden](#three-ways-to-start-a-download) · [Die 4 Ansichten](#the-four-screens) · [Was es lädt](#what-it-can-fetch) · [2.000+ Seiten](#sites) · [Installieren](#install) · [Datenschutz](#privacy) · [FAQ](#questions) · [Build](#under-the-hood)

</div>

<details>
<summary>🌐 Diese README in 50 Sprachen lesen</summary>

<br/>

[Afaan Oromoo](README.om.md) · [Bahasa Indonesia](README.id.md) · [Català](README.ca.md) · [Čeština](README.cs.md) · [Dansk](README.da.md) · **Deutsch** · [Eesti](README.et.md) · [English](../../README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Hrvatski](README.hr.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Latviešu](README.lv.md) · [Lietuvių](README.lt.md) · [Magyar](README.hu.md) · [Nederlands](README.nl.md) · [Norsk bokmål](README.nb.md) · [O'zbekcha](README.uz.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Română](README.ro.md) · [Slovenčina](README.sk.md) · [Slovenščina](README.sl.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [አማርኛ](README.am.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [اردو](README.ur.md) · [پښتو](README.ps.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [မြန်မာဘာသာ](README.my.md) · [ខ្មែរ](README.km.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Українська](README.uk.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [繁體中文](README.zh-Hant.md)

</details>

---

## <a id="three-ways-to-start-a-download"></a>Drei Wege, einen Download zu starten

| 📋 Link einfügen | 🧭 Direkt hinsurfen | ⚡ Tastenkürzel nutzen |
| :--- | :--- | :--- |
| Kopiere irgendwo eine Adresse, und Creelbox hält sie bereit, sobald du zurückwechselst. Ein Klick schickt sie direkt mit deinem aktiven Profil in die Warteschlange; ein weiterer öffnet die schrittweise Formatauswahl. | **Entdecken** ist ein echter Multi-Tab-Browser direkt in der App. Finde ein Video wie gewohnt, klicke auf **Download**, mache einen Rechtsklick auf einen Link oder schnapp dir über die Seitenerkennung gleich mehrere Streams. | Drücke das globale Kürzel (`Ctrl+Shift+D` / `Cmd+Shift+D`) aus jeder App, um den Link in deiner Zwischenablage ohne Fensterwechsel einzureihen — so starten Downloads, während du weiterliest. |

## <a id="the-four-screens"></a>Die vier Ansichten

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. URL — Einzellinks & Stapel</h3>
      <p>Füge einen Link ein, und Creelbox erkennt, was dahintersteckt — ein einzelnes Video, eine Playlist, ein Kanal oder ein Livestream — und bietet passende Optionen an. Fügst du mehrere Links auf einmal ein, werden Duplikate automatisch entfernt.</p>
      <img src="../../build/screenshots/de/Main-screenshot.webp" alt="Creelbox — URL stream deck with link ready to download" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Entdecken — Integrierter Live-Browser</h3>
      <p>Ein echter Browser mit Live-Tabs: Verlasse einen Tab und finde ihn beim Zurückkehren genau dort gescrollt und laufend vor. Melde dich hier einmal an, um private Videos oder Mitglieder-Videos ohne Cookie-Export zu laden — inklusive Stream-Erkennung für die aktuelle Seite.</p>
      <img src="../../build/screenshots/de/Explore-browsing-screenshot.webp" alt="Creelbox — Explore built-in browser" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Downloads — Warteschlange & Details</h3>
      <p>Alles Laufende und Abgeschlossene als sortier- und durchsuchbare Tabelle oder übersichtliche Karten. Filtere nach Status, Typ oder Seite; führe Sammelaktionen auf markierten Zeilen aus; prüfe erzeugte Dateien, Pfade und Rohprotokolle im Seitenbereich.</p>
      <img src="../../build/screenshots/de/Downloading-in-parallel-screenshot.webp" alt="Creelbox — Downloads queue and live inspector" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Profile — Gespeicherte Download-Rezepte</h3>
      <p>Ein Profil ist eine gespeicherte Antwort auf <em>„Wie soll das heruntergeladen werden?“</em> — Auflösung, Codec, Untertitel, SponsorBlock, Ordner und Dateiname. Hefte bis zu 5 an die URL-Schnellleiste oder weise sie einzelnen Playlist-Einträgen zu.</p>
      <img src="../../build/screenshots/de/Download-profiles-screenshot.webp" alt="Creelbox — Download Profiles studio" />
    </td>
  </tr>
</table>

<details>
<summary>📸 Weitere Screenshots — Bulk-URLs, Profileditor, Entdecken-Anmeldung, 8K HDR, Zuschnitt & Farbschemata</summary>

<br/>

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/de/Bulk-urls-mode-screenshot.webp" alt="Bulk-URLs-Stapelzeilen" /><br/>
      <sub>Bulk-URLs-Stapelzeilen</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/de/Profile-editor-screenshot.webp" alt="Profileditor & Dateinamen-Platzhalter" /><br/>
      <sub>Profileditor & Dateinamen-Platzhalter</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/de/Explore-screenshot.webp" alt="Sicherheitshinweis für die Entdecken-Anmeldung" /><br/>
      <sub>Sicherheitshinweis für die Entdecken-Anmeldung</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/de/8K-HDR-video-screenshot.webp" alt="8K HDR & Codec-Auswahl" /><br/>
      <sub>8K HDR & Codec-Auswahl</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/de/Multi-lang-audio-support-screenshot.webp" alt="Mehrsprachige Audiospuren" /><br/>
      <sub>Mehrsprachige Audiospuren</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="../../build/screenshots/de/Part-of-video-screenshot.webp" alt="Bereichsregler & Kapitelclips" /><br/>
      <sub>Bereichsregler & Kapitelclips</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/de/Per-item-playlist-profiles-screenshot.webp" alt="Profil-Überschreibungen pro Playlist-Eintrag" /><br/>
      <sub>Profil-Überschreibungen pro Playlist-Eintrag</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="../../build/screenshots/de/Themes-screenshot.webp" alt="Dunkles & helles Farbschema" /><br/>
      <sub>Dunkles & helles Farbschema</sub>
    </td>
  </tr>
</table>

</details>

## <a id="android"></a>Creelbox für Android

Natives Mobil-Erlebnis für **Android 8.0+ (64-Bit: `arm64-v8a`, `x86_64`)** — erstellt mit Capacitor, integriertem `yt-dlp` + QuickJS-ng, verlustfreiem HD-Zusammenführen auf dem Gerät per `MediaMuxer`, Teilen-Menü-Annahme (`Share → Creelbox`), integriertem werbefreiem Entdecken-Browser mit Live-Erkennung von Seitenlinks, SAF-Speicherordnerauswahl und Hintergrund-Downloads per Foreground-Service. 32-Bit-Android-Geräte werden nicht unterstützt.

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-pull.png" alt="Herunterladen & Schnellprofile" /><br/>
      <sub><strong>Herunterladen & Schnellprofile</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-explore.png" alt="Entdecken & Live-Erkennung" /><br/>
      <sub><strong>Entdecken & Live-Erkennung</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-downloads.png" alt="Downloads & Live-Fortschritt" /><br/>
      <sub><strong>Downloads & Live-Fortschritt</strong></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="../../build/screenshots/android/android-profiles.png" alt="Eigene Profile" /><br/>
      <sub><strong>Eigene Profile</strong></sub>
    </td>
  </tr>
</table>

## <a id="what-it-can-fetch"></a>Was es laden kann

| 🎬 Bild und Ton | 🎯 Auswählen, was geladen wird | 📁 Wo es landet |
| :--- | :--- | :--- |
| • Bis zu **8K (4320p) / 4K HDR10** mit 60 fps oder kompakte 480p–720p<br/>• **Bestes Bild (AV1 · VP9)** oder **Smart-TV (MP4 · H.264)**<br/>• Überspringt **KI-hochskalierte** YouTube-Streams standardmäßig<br/>• Kompatibles Stereo, **Surround / Dolby**-Audio & mehrsprachige Spuren<br/>• **Nur Audio** (unverändert oder als MP3, M4A, Opus, WAV, FLAC) & nur Untertitel | • Einzelvideos, Mixe, Playlists, Kanäle & Livestreams<br/>• Bereiche wählen (z. B. `1–10`), Kapitel, bildgenaue Schnitte oder einzelne Spuren<br/>• **Verschiedene Profile pro Playlist-Eintrag zuweisen**<br/>• **SponsorBlock** — 7 Segmentkategorien als Kapitel markieren oder herausschneiden<br/>• Kapitel, Metadaten, Cover-Art & `.m3u`-Playlists einbetten | • Globaler Speicherort oder Profil-Überschreibungen für Ordner<br/>• Automatische Profil- & Playlist-Unterordner mit `.m3u`-Listen<br/>• **14 Dateinamen-Platzhalter** (`{title}`, `{uploader}`, `{id}`, `{date}`, `{resolution}`, `{playlist_index}`…)<br/>• Nutze `/` in Vorlagen für automatische Unterordner<br/>• Sanfte Anfragetaktung & Geschwindigkeitslimits gegen Drosselung |

## <a id="sites"></a>Seiten

Creelbox lädt von **YouTube** und **über 2.000 weiteren Video-, Audio- und Broadcast-Seiten** — darunter Vimeo, Twitch, SoundCloud, Bandcamp, Reddit, Dailymotion und PeerTube. Angetrieben von zur Laufzeit verwalteten `yt-dlp`- und `FFmpeg`-Engines, die sich innerhalb der App automatisch und ganz ohne Kommandozeile aktualisieren.

## <a id="install"></a>📥 Installieren

**Voraussetzungen:** Windows 10/11 (x64) · macOS 13+ (Apple Silicon & Intel) · Linux x86_64 (AppImage, Flatpak oder tar.gz) · Android 8.0+ (64-Bit-APK) — kein Python, FFmpeg oder CLI-Tools erforderlich.

| Plattform | Download | Hinweise |
| :--- | :--- | :--- |
| **Windows** | [![Windows Setup](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Setup.exe) [![Windows Portable](https://img.shields.io/badge/Windows-Portable-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-win-x64-Portable.exe) | Standard-NSIS-Installer (`Setup.exe`), Portable (`.exe`, teilt `%APPDATA%\creelbox`) oder Scoop (`scoop bucket add creelbox https://github.com/MFayizE/scoop-bucket && scoop install creelbox`). |
| **macOS** | [![macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-arm64.dmg) [![macOS Intel](https://img.shields.io/badge/macOS-Intel-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-mac-x64.dmg) | In `Programme` ziehen (Apple Silicon & Intel) oder per Homebrew-Cask installieren. |
| **Linux** | [![Linux AppImage](https://img.shields.io/badge/Linux-AppImage-FCC624?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.AppImage) [![Linux Flatpak](https://img.shields.io/badge/Linux-Flatpak-4A90D9?style=for-the-badge&logo=flathub&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.flatpak) [![Linux tar.gz](https://img.shields.io/badge/Linux-tar.gz-6B7280?style=for-the-badge&logo=linux&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/Creelbox-linux-x64.tar.gz) | `x86_64`-AppImage (`chmod +x`), Flatpak-Paket oder portables `.tar.gz`-Archiv. |
| **Android** | [![Android APK](https://img.shields.io/badge/Android-APK%20(arm64%20%2F%20universal)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](https://github.com/MFayizE/creelbox/releases) | 64-Bit-APKs für Android 8.0+ (`arm64-v8a`, `x86_64` oder 64-Bit-`universal`) mit In-App-Updater; 32-Bit-Android wird nicht unterstützt. |
| **Verify** | [![SHA256 Checksums](https://img.shields.io/badge/SHA256-Checksums-4B5563?style=for-the-badge&logo=github&logoColor=white)](https://github.com/MFayizE/creelbox/releases/latest/download/SHA256SUMS) | [**Neuesten Release holen**](https://github.com/MFayizE/creelbox/releases/latest) |

<details>
<summary><strong>Homebrew- & Einzeiler-Installationsbefehle für das Terminal</strong></summary>

<br/>

```bash
# macOS (Homebrew)
brew install --cask MFayizE/creelbox/creelbox

# Linux — AppImage
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --appimage

# Linux — Flatpak
curl -fsSL https://raw.githubusercontent.com/MFayizE/creelbox/main/scripts/install.sh | sh -s -- --flatpak
```

Das Linux-Installationsskript installiert den `x86_64`-Build nach `~/.local/bin` und warnt, falls `~/.local/bin` noch nicht in deinem PATH liegt.

</details>

<details>
<summary><strong><a id="windows-first-launch"></a>Windows: erster Start</strong></summary>

<br/>

Creelbox ist noch nicht code-signiert, daher warnt Windows SmartScreen beim ersten Start. Wähle **Weitere Informationen** und dann **Trotzdem ausführen**. Mit den zu jedem Release veröffentlichten Prüfsummen kannst du die Datei vor dem Start überprüfen.

<div align="center">
  <img src="../../build/win-smartscreen-more-info.png" width="46%" alt="Windows SmartScreen mit hervorgehobenem „Weitere Informationen“" />
  <img src="../../build/win-smartscreen-run-anyway.png" width="46%" alt="Windows SmartScreen mit hervorgehobenem „Trotzdem ausführen“" />
</div>

</details>

<details>
<summary><strong><a id="macos-first-launch"></a>macOS: erster Start</strong></summary>

<br/>

Der Homebrew-Cask übernimmt das für dich. Wenn du die `.dmg` direkt heruntergeladen hast, blockiert macOS den ersten Start; öffne **Systemeinstellungen → Datenschutz & Sicherheit** und wähle **Trotzdem öffnen**, oder entferne das Quarantäne-Flag:

```bash
xattr -dr com.apple.quarantine /Applications/Creelbox.app
```

</details>

<details>
<summary><strong><a id="linux-first-launch"></a>Linux: erster Start</strong></summary>

<br/>

Das AppImage benötigt das Ausführbar-Bit (`chmod +x`). Flatpak- und tar.gz-Builds laufen direkt. Unter Wayland nutzt Creelbox das Portal für Dateidialoge und globale Tastenkürzel (bestätige oder belege das Kürzel bei Bedarf in den Tastenkürzel-Einstellungen deines Desktops); die Entschlüsselung von Browser-Cookies verwendet den Secret Service des Desktops (`org.freedesktop.secrets`). Wenn das Fenster aufgrund eines GPU-Treiberproblems leer bleibt, erstelle `argv.json` in deinem Benutzerdatenordner mit `{"disable-hardware-acceleration": true}` und starte neu.

```bash
chmod +x Creelbox-linux-x64.AppImage
./Creelbox-linux-x64.AppImage
```

</details>

## <a id="privacy"></a>Datenschutz

> [!TIP]
> **Standardmäßig lokal.** Creelbox hat keine Benutzerkonten, keine Werbung und kein Tracking. Deine Downloads, Profile und Entdecken-Browsersitzungen bleiben strikt auf deinem eigenen Rechner.

- **Nichts verlässt dein Gerät ungefragt.** Der einzige Datenverkehr, den Creelbox standardmäßig verursacht, geht an die Websites, die du angibst, an GitHub für eigene Updates sowie die Laufzeitwerkzeuge `yt-dlp` / `FFmpeg` und eine Anfrage an YouTube beim Start, um Sitzungstoken vorzubereiten.
- **Optionales anonymes Lebenszeichen (standardmäßig aus):** Wenn unter *Einstellungen → Verhalten* aktiviert, wird täglich ein Ping mit ausschließlich App-Version, Installationskanal, Betriebssystem, Sprache, Land und Status der Engine-Einrichtung gesendet — **niemals IDs, URLs, Videotitel oder Dateinamen**.
- **Anmeldungen bleiben getrennt.** Sitzungen in Entdecken liegen in einem isolierten Browserprofil auf der Festplatte; wenn du von einer Website herunterlädst, auf der du angemeldet bist, werden Cookies auf diesem Computer gelesen und kopiert, nur an die heruntergeladene Website gesendet und niemals an Creelbox übermittelt.
- **Deine Bibliothek besteht aus einfachen Dateien.** Einstellungen, Warteschlangenstatus, Entdecken-Anmeldungen und heruntergeladene Werkzeuge liegen in deinem Benutzerdatenordner (`%APPDATA%\creelbox` unter Windows inklusive Portable/Scoop, `~/Library/Application Support/creelbox` unter macOS, `${XDG_CONFIG_HOME:-~/.config}/creelbox` unter Linux und `~/.var/app/io.github.MFayizE.Creelbox/config/creelbox` bei Flatpak); eine Deinstallation lässt diesen Ordner unangetastet, sofern du ihn nicht ausdrücklich löschst. *Diagnose speichern* entfernt deinen OS-Benutzernamen/Pfad, bevor Protokolle gebündelt werden.

> [!WARNING]
> **Kontohinweis bei Cookies / Entdecken-Anmeldung:** Websites wie YouTube können Konten markieren — und manchmal einschränken —, deren Cookies von Download-Tools verwendet werden. Wenn du dich in Entdecken für private oder altersbeschränkte Videos anmeldest, nutze möglichst ein Zweitkonto.

## <a id="questions"></a>Fragen

<details><summary><strong>Warum spielt „Bestes Bild“ (AV1 / VP9) manchmal nicht in QuickTime oder auf älteren Fernsehern?</strong></summary>

<br/>AV1 und VP9 liefern die schärfste Qualität bei kleinster Dateigröße und laufen problemlos in VLC, mpv und modernen Browsern. Für garantierte Kompatibilität auf älteren Fernsehern, in QuickTime oder in Videoeditoren wähle ein beliebiges **Smart-TV (MP4 · H.264)**-Profil.

</details>

<details><summary><strong>Kann ich nur Audio laden oder Drosselungen bei großen Playlists vermeiden?</strong></summary>

<br/>Ja — extrahiere Audio unverändert oder konvertiere es in MP3, M4A, Opus, WAV oder FLAC samt eingebettetem Cover und Tags. Lass bei großen Playlists **Sanftes Herunterladen** unter *Einstellungen → Netzwerk* auf *Ausgewogen* oder *Vorsichtig* und halte *Gleichzeitige Downloads* niedrig (1–2).

</details>

<details><summary><strong>Warum ein Browser in einem Downloader?</strong></summary>

<br/>Weil manche Videos nur für ein Konto sichtbar sind, das Zugriff darauf hat, und weil es leichter ist, ein Video zu finden, als seine Adresse zu kopieren. Durch die Anmeldung in Entdecken kann Creelbox deine eigenen privaten Videos sowie deine Listen „Später ansehen“ und „Gefällt mir“-Videos laden, ohne dass du eine Cookie-Datei exportieren musst.

</details>

<details><summary><strong>Muss ich yt-dlp oder FFmpeg selbst installieren?</strong></summary>

<br/>Nein. Creelbox lädt beides beim ersten Start herunter und hält yt-dlp selbstständig aktuell. FFmpeg wird einmal installiert und bleibt über Updates hinweg erhalten.

</details>

<details><summary><strong>Ist ein Zweitkonto sinnvoll?</strong></summary>

<br/>Bei YouTube ja. Intensives Herunterladen über ein Konto kann Aufmerksamkeit darauf lenken. Creelbox schlägt aus diesem Grund beim ersten Start ein Zweitkonto vor — die Entscheidung liegt bei dir.

</details>

<details><summary><strong>Geht etwas kaputt, wenn eine Website sich ändert?</strong></summary>

<br/>Manchmal kurzzeitig. yt-dlp passt sich an, und Creelbox hält es automatisch aktuell, sodass sich die meisten Ausfälle ohne App-Update von selbst beheben.

</details>

<details><summary><strong>Wie viele Sprachen spricht die App?</strong></summary>

<br/>Die Oberfläche ist in 50 Sprachen übersetzt und folgt standardmäßig deinem System.

</details>

<details><summary><strong>Ist das legal?</strong></summary>

<br/>Herunterzuladen, wozu du das Recht hast, ist legal. Herunterzuladen, wozu du kein Recht hast, ist es nicht — daran ändert kein Tool etwas. Siehe die Nutzungsbedingungen unten.

</details>

## <a id="when-something-goes-wrong"></a>Wenn etwas schiefgeht

1. **Zeilenprotokoll prüfen:** Wähle in der Ansicht *Downloads* den fehlgeschlagenen Eintrag aus und öffne rechts den Tab **Protokolle**, um die genaue Meldung der Engine zu sehen.
2. **Diagnosedatei speichern:** Gehe zu *Einstellungen → Verhalten → Diagnosedatei speichern*, um Versionen und aktuelle Protokolle ohne deinen Benutzerordner-Pfad zu bündeln.
3. **Issue eröffnen:** Hänge diese Datei auf [GitHub Issues](https://github.com/MFayizE/creelbox/issues) an, damit wir das Problem schnell nachstellen und beheben können.

<details>
<summary><strong>Aus dem Terminal starten für ausführliche Startprotokolle (<code>--enable-logging --v=1</code>)</strong></summary>

<br/>

```powershell
# Windows (portable) — PowerShell, from the folder holding the exe
.\Creelbox-win-x64-Portable.exe --enable-logging --v=1
```

```bash
# macOS
/Applications/Creelbox.app/Contents/MacOS/Creelbox --enable-logging --v=1

# Linux (AppImage)
./Creelbox-linux-x64.AppImage --enable-logging --v=1
```

Hänge die erzeugte Datei oder die Terminalausgabe an deinen Problembericht an.

</details>

## <a id="under-the-hood"></a>Unter der Haube

<details>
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
| Node.js | 24.21.0 | `mise install` oder `.node-version` |
| Bun | 1.4.2 | `mise install` oder `package.json` `packageManager` |

Empfohlen: `mise` installieren und dann im Checkout `mise install` ausführen. Ohne mise Node.js aus `.node-version` und Bun aus `package.json` manuell aktivieren, bevor `bun run bootstrap` läuft.

### Windows

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Visual Studio Build Tools (Desktopentwicklung mit C++) und Python können für native Rebuilds erforderlich sein.

### macOS

```bash
brew install mise
xcode-select --install
```

Führe nach dem Klonen `mise trust && mise install` im Checkout aus. Wenn deine Shell bereits `fnm`, `nvm` oder ein Homebrew-Bun nutzt, aktiviere mise in `~/.zshrc`, damit Creelbox Node.js 24.21.0 und Bun 1.4.2 erhält:

```bash
printf '\n# mise\nif command -v mise >/dev/null 2>&1; then\n  eval "$(mise activate zsh)"\nfi\n' >> ~/.zshrc
exec zsh
```

### Linux (Ubuntu / Debian)

```bash
curl -fsSL https://bun.sh/install | bash

# Build- + Electron-Runtime-Abhängigkeiten
sudo apt install -y build-essential python3 tar libgtk-3-0 libnss3 libasound2t64

# Nur für E2E-Tests (Electron benötigt ein Display)
sudo apt install -y xvfb
```

</details>

### Klonen &amp; starten

```bash
git clone https://github.com/MFayizE/creelbox
cd Creelbox
mise trust
mise install
bun run bootstrap
bun run doctor
bun run dev
```

### Bauen &amp; paketieren

```bash
bun run build        # Typprüfung + Kompilierung
bun run dist         # für aktuelles OS paketieren
bun run dist:win     # Windows-Ziele auf unterstütztem Host paketieren
```

> `bun run bootstrap` installiert Abhängigkeiten, baut native Electron-Module neu, prüft Electron, bereitet eingebettetes ffmpeg/ffprobe für die Entwicklung vor und installiert Playwright Chromium. Release-Builds laden yt-dlp, ffmpeg und ffprobe sauber zur Laufzeit in deinen App-Datenordner — nichts davon wird im Installer mitgeliefert.

## <a id="contributing"></a>Mitwirken

Fehlerberichte, Übersetzungen (50 Sprachen), Feinschliff an der Oberfläche und Pull Requests sind willkommen. Lies [`CONTRIBUTING.md`](../../CONTRIBUTING.md) für Conventional Commits, Changelog-Fragmente, Regeln für englischsprachige PRs und erforderliche Checks sowie [`AGENTS.md`](../../AGENTS.md) für die Codebase-Architektur.

## <a id="terms-of-use"></a><a id="licence"></a>Nutzungsbedingungen &amp; Lizenz

Creelbox ist ein universelles Desktop-Werkzeug für den persönlichen Gebrauch. Was du damit herunterlädst und ob du die Rechte dazu hast, liegt in deiner Verantwortung — einschließlich der Nutzungsbedingungen der jeweiligen Seite und des Urheberrechts deines Landes. Verwende es nicht, um Werke ohne Erlaubnis zu kopieren oder weiterzuverbreiten; die Autoren übernehmen keine Haftung für Missbrauch.

Veröffentlicht unter der [**GNU General Public License v3.0 oder neuer (GPLv3)**](../../LICENSE) — kostenlos, Open Source und für dich gemacht. Creelbox begann als Fork von [Arroxy](https://github.com/Arroxy/Arroxy) von [Antonio Orionus](https://github.com/antonio-orionus), dessen Urheberrechtshinweise gemäß dieser Lizenz in `LICENSE` und `THIRD_PARTY_NOTICES.txt` erhalten bleiben; Creelbox ist nicht jenes Projekt, trägt keines seiner Markenzeichen und wird von dessen Autor weder unterstützt noch gewartet. Fehlerberichte zu dieser App gehören in [dieses Repository](https://github.com/MFayizE/creelbox/issues).

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../brand/logo/monogram-reversed.svg">
  <source media="(prefers-color-scheme: light)" srcset="../../brand/logo/monogram-primary.svg">
  <img alt="Creelbox" src="../../brand/logo/monogram-primary.svg" width="38" height="25">
</picture>

GPLv3 · Erstellt von <a href="https://github.com/MFayizE">@MFayizE</a> · <a href="#top">↑ Nach oben</a>

<sub>Zuletzt aktualisiert: 2026-12-26.</sub>

</div>
